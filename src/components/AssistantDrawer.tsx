/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Bot, Send, X, User, CheckCircle2, AlertCircle, Loader2, Image as ImageIcon, Mic, MicOff, Paperclip } from 'lucide-react';
import { cn } from '../lib/utils';

interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  isFunctionCall?: boolean;
}

interface AssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onRegisterExpense: (data: { amount: number; date: string; description: string; category: string }) => void;
  availableBalance: number;
  userName: string;
}

export function AssistantDrawer({ isOpen, onClose, onRegisterExpense, availableBalance, userName }: AssistantDrawerProps) {
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'model', text: `¡Hola ${userName}! Soy tu asistente financiero. ¿En qué puedo ayudarte hoy? Puedes decirme cosas como "Gasté 50.000 en almuerzo hoy", o subir una foto de un recibo o una nota de voz.` }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attachments, setAttachments] = useState<{ type: string; data: string; mimeType: string }[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const reader = new FileReader();
        reader.readAsDataURL(audioBlob);
        reader.onloadend = () => {
          const base64Audio = (reader.result as string).split(',')[1];
          setAttachments(prev => [...prev, { type: 'audio', data: base64Audio, mimeType: 'audio/webm' }]);
        };
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error('Error accessing microphone:', err);
      setError('No se pudo acceder al micrófono.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = (reader.result as string).split(',')[1];
      const type = file.type.startsWith('image/') ? 'image' : 'audio';
      setAttachments(prev => [...prev, { type, data: base64, mimeType: file.type }]);
    };
    reader.readAsDataURL(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSend = async () => {
    if (!input.trim() && attachments.length === 0 || isLoading) return;

    const userMessage: Message = { id: Date.now().toString(), role: 'user', text: input || (attachments.length > 0 ? "Enviando archivo..." : "") };
    setMessages(prev => [...prev, userMessage]);
    
    const currentInput = input;
    const currentAttachments = [...attachments];
    
    setInput('');
    setAttachments([]);
    setIsLoading(true);
    setError(null);

    try {
      // Prepare history for API
      const history = messages.map(m => ({
        role: m.role,
        parts: [{ text: m.text }]
      }));
      
      const userParts: any[] = [];
      if (currentInput) userParts.push({ text: currentInput });
      currentAttachments.forEach(att => {
        userParts.push({
          inlineData: {
            data: att.data,
            mimeType: att.mimeType
          }
        });
      });

      history.push({ role: 'user', parts: userParts });

      const response = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          messages: history,
          userName,
          availableBalance
        })
      });

      const contentType = response.headers.get('content-type');
      let data: any = {};
      
      if (contentType && contentType.includes('application/json')) {
        data = await response.json();
      } else {
        const text = await response.text();
        console.error('Non-JSON response:', text);
        throw new Error('El servidor respondió con un formato inesperado.');
      }

      if (!response.ok) {
        let errorMsg = 'Ocurrió un error inesperado.';
        if (data.code === 429 || response.status === 429) {
          errorMsg = 'He alcanzado mi límite de mensajes por ahora. Intenta de nuevo más tarde.';
        } else if (data.code === 503 || response.status === 503) {
          errorMsg = 'El asistente está muy solicitado en este momento. Por favor, intenta de nuevo en un minuto.';
        } else if (data.code === 413 || response.status === 413) {
          errorMsg = 'El archivo es demasiado grande para procesarlo.';
        } else if (data.error) {
          errorMsg = data.error;
        }
        setError(errorMsg);
        setIsLoading(false);
        return;
      }

      const modelMessage: Message = { 
        id: (Date.now() + 1).toString(), 
        role: 'model', 
        text: data.text || 'Entendido.' 
      };

      if (data.functionCalls && data.functionCalls.length > 0) {
        for (const call of data.functionCalls) {
          if (call.name === 'registerExpense') {
            onRegisterExpense(call.args as any);
            modelMessage.isFunctionCall = true;
          }
        }
      }

      setMessages(prev => [...prev, modelMessage]);
    } catch (err) {
      console.error('Chat error:', err);
      setError('No se pudo conectar con el servidor.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60]"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-[#0d1117] border-l border-white/10 z-[70] shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="p-6 border-b border-white/10 flex items-center justify-between bg-[#161b22]">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-[#5B3DF5]/20 rounded-xl text-[#5B3DF5]">
                  <Bot size={24} />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Asistente Inteligente</h3>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">En línea</span>
                  </div>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-2 hover:bg-white/5 rounded-lg text-slate-400 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-hide">
              {messages.map((m) => (
                <div 
                  key={m.id} 
                  className={cn(
                    "flex gap-3",
                    m.role === 'user' ? "flex-row-reverse" : "flex-row"
                  )}
                >
                  <div className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
                    m.role === 'user' ? "bg-white/5 text-slate-300" : "bg-[#5B3DF5]/20 text-[#5B3DF5]"
                  )}>
                    {m.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                  </div>
                  <div className="space-y-2 max-w-[80%]">
                    <div className={cn(
                      "p-4 rounded-2xl text-sm leading-relaxed",
                      m.role === 'user' 
                        ? "bg-white/5 text-white rounded-tr-none" 
                        : "bg-[#161b22] text-slate-200 border border-white/5 rounded-tl-none shadow-lg"
                    )}>
                      {m.text}
                    </div>
                    {m.isFunctionCall && (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex items-center gap-2 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-full border border-emerald-500/20 w-fit"
                      >
                        <CheckCircle2 size={12} />
                        GASTO REGISTRADO
                      </motion.div>
                    )}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#5B3DF5]/20 text-[#5B3DF5] flex items-center justify-center">
                    <Bot size={16} />
                  </div>
                  <div className="bg-[#161b22] p-4 rounded-2xl rounded-tl-none border border-white/5 shadow-lg flex gap-1 items-center">
                    <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce [animation-delay:-0.3s]" />
                    <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce [animation-delay:-0.15s]" />
                    <span className="w-1.5 h-1.5 bg-slate-500 rounded-full animate-bounce" />
                  </div>
                </div>
              )}
              {error && (
                <div className="flex justify-center">
                  <div className="flex items-center gap-2 text-rose-400 bg-rose-500/10 px-4 py-3 rounded-xl border border-rose-500/20 text-xs font-medium">
                    <AlertCircle size={14} />
                    {error}
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-6 border-t border-white/10 bg-[#161b22]/50 space-y-4">
              {attachments.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {attachments.map((att, i) => (
                    <div key={i} className="relative group">
                      <div className="bg-white/5 p-2 rounded-xl border border-white/10 flex items-center gap-2">
                        {att.type === 'image' ? <ImageIcon size={14} className="text-indigo-400" /> : <Mic size={14} className="text-emerald-400" />}
                        <span className="text-[10px] text-slate-400 font-bold uppercase truncate max-w-[100px]">Archivo {i + 1}</span>
                        <button 
                          onClick={() => setAttachments(prev => prev.filter((_, idx) => idx !== i))}
                          className="hover:text-rose-400 transition-colors"
                        >
                          <X size={12} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="relative flex items-center gap-2">
                <div className="flex gap-1">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="p-3 glass rounded-xl text-slate-400 hover:text-white transition-all hover:bg-white/5"
                    title="Subir archivo"
                  >
                    <Paperclip size={20} />
                  </button>
                  <button
                    onClick={isRecording ? stopRecording : startRecording}
                    className={cn(
                      "p-3 glass rounded-xl transition-all",
                      isRecording ? "bg-rose-500/20 text-rose-500 animate-pulse" : "text-slate-400 hover:text-white hover:bg-white/5"
                    )}
                    title={isRecording ? "Detener grabación" : "Grabar audio"}
                  >
                    {isRecording ? <MicOff size={20} /> : <Mic size={20} />}
                  </button>
                </div>
                
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept="image/*,audio/*"
                  onChange={handleFileUpload}
                />

                <div className="relative flex-1">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    placeholder={isRecording ? "Grabando..." : "Pregúntame algo..."}
                    className="w-full bg-[#161b22] border border-white/10 rounded-2xl py-4 pl-4 pr-12 text-white placeholder:text-slate-500 outline-none focus:border-[#5B3DF5] transition-all"
                  />
                  <button
                    onClick={handleSend}
                    disabled={(!input.trim() && attachments.length === 0) || isLoading}
                    className={cn(
                      "absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-xl transition-all",
                      (input.trim() || attachments.length > 0) && !isLoading 
                        ? "bg-[#5B3DF5] text-white shadow-lg shadow-[#5B3DF5]/20 hover:scale-105" 
                        : "text-slate-600"
                    )}
                  >
                    {isLoading ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
                  </button>
                </div>
              </div>
              <p className="text-[10px] text-center text-slate-600 font-medium">
                Gemini puede cometer errores. Verifica la información importante.
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
