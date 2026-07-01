import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ limit: '20mb', extended: true }));

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

const MODELS_FALLBACK = [
  "gemini-1.5-flash",
  "gemini-1.5-flash-8b",
  "gemini-1.5-flash-latest",
  "gemini-1.5-pro",
  "gemini-1.5-pro-latest",
  "gemini-2.0-flash",
  "gemini-2.0-flash-lite-preview"
];

app.post("/api/assistant/chat", async (req, res) => {
  const { messages, userName, availableBalance } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: "Messages array is required" });
  }

  const currentDate = new Date().toISOString().split('T')[0];
  const systemInstruction = `Eres un asistente financiero inteligente para la app 'Mi Presupuesto Mensual'. Eres breve, amable y experto en finanzas personales. 
Tu nombre es el asistente de Mi Presupuesto.
Usuario: ${userName || 'Usuario'}
Saldo Disponible: ${availableBalance || 0} COP
Fecha Actual: ${currentDate}

Instrucciones:
1. Ayuda al usuario a registrar gastos y responder dudas.
2. Si recibes una IMAGEN (ticket, recibo, captura): Extrae monto, fecha y descripción. Si un dato no se ve o es dudoso, PREGUNTA antes de guardar. NO inventes datos.
3. Si recibes un AUDIO (nota de voz): Transcríbelo y extrae monto, fecha y descripción. Si falta información, solicita aclaración. NO inventes datos.
4. Validación: Si el archivo no tiene que ver con gastos o finanzas, indica que no puedes procesarlo.
5. Usa siempre la herramienta 'registerExpense' para guardar datos CONFIRMADOS.
6. Al finalizar un registro, dirígete al usuario por su nombre (ej: '¡Listo, ${userName || 'Nelly'}! He guardado tu gasto').
7. Para consultas de compras, compara el gasto solicitado con el saldo disponible (${availableBalance}).
8. Confirma siempre los datos antes o después de usar la función.`;

  let lastError = null;

  for (const modelName of MODELS_FALLBACK) {
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: messages.map((m: any) => ({
          role: m.role === 'model' ? 'model' : 'user',
          parts: m.parts.map((p: any) => {
            if (p.inlineData) {
              return {
                inlineData: {
                  data: p.inlineData.data,
                  mimeType: p.inlineData.mimeType
                }
              };
            }
            return { text: p.text };
          })
        })),
        config: {
          systemInstruction,
          tools: [{
            functionDeclarations: [{
              name: "registerExpense",
              description: "Registra un nuevo gasto en la aplicación de presupuesto.",
              parameters: {
                type: Type.OBJECT,
                properties: {
                  amount: {
                    type: Type.NUMBER,
                    description: "El monto del gasto en pesos colombianos (COP)."
                  },
                  date: {
                    type: Type.STRING,
                    description: "La fecha del gasto en formato YYYY-MM-DD."
                  },
                  description: {
                    type: Type.STRING,
                    description: "Una breve descripción del gasto."
                  },
                  category: {
                    type: Type.STRING,
                    description: "La categoría del gasto (ej: Alimentación, Transporte, Entretenimiento, etc.)."
                  }
                },
                required: ["amount", "date", "description", "category"]
              }
            }]
          }]
        }
      });

      // Extract parts manually as requested
      const candidate = response.candidates?.[0];
      const content = candidate?.content;
      const parts = content?.parts || [];
      
      const text = parts.find(p => p.text)?.text || "";
      const functionCalls = response.functionCalls;

      return res.json({
        text,
        functionCalls,
        modelUsed: modelName
      });

    } catch (error: any) {
      console.error(`Error with model ${modelName}:`, error);
      lastError = error;
      
      // Extract status code from various possible locations in the error object
      const statusCode = error.status || 
                         error.statusCode || 
                         (error.response && error.response.status) || 
                         (error.error && error.error.code);
      
      const errorMessage = error.message?.toLowerCase() || "";
      const isRetryable = [429, 503, 404, 400].includes(statusCode) || 
                          errorMessage.includes('not found') || 
                          errorMessage.includes('not supported') ||
                          errorMessage.includes('model') ||
                          errorMessage.includes('quota') ||
                          errorMessage.includes('demand');

      if (isRetryable) {
        console.log(`Model ${modelName} failed with retryable error, jumping to next...`);
        // Small delay if it's a rate limit or high demand
        if (statusCode === 429 || statusCode === 503) {
          await new Promise(resolve => setTimeout(resolve, 500));
        }
        continue;
      } else {
        break;
      }
    }
  }

  // If we reach here, all models failed or a non-retriable error occurred
  const status = lastError?.status || lastError?.error?.code || 500;
  const message = lastError?.message || "Ocurrió un error inesperado en el asistente.";
  
  return res.status(status).json({ 
    error: message,
    code: status
  });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
