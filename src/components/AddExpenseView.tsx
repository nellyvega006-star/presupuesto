/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Save, DollarSign, Tag, Calendar, FileText, CheckCircle2 } from 'lucide-react';
import { formatCurrency } from '../lib/utils';

interface AddExpenseViewProps {
  key?: string;
  onBack: () => void;
  onSave: (data: { amount: number; category: string; description: string }) => void;
}

const CATEGORIES = [
  { id: 'Alimentación', label: '🍔 Alimentación', icon: 'Utensils' },
  { id: 'Transporte', label: '🚌 Transporte', icon: 'Bus' },
  { id: 'Servicios públicos', label: '💡 Servicios públicos', icon: 'Zap' },
  { id: 'Ropa y compras', label: '👕 Ropa y compras', icon: 'ShoppingBag' },
  { id: 'Entretenimiento', label: '🎬 Entretenimiento', icon: 'Film' },
];

export function AddExpenseView({ onBack, onSave }: AddExpenseViewProps) {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) {
      setError('Por favor ingresa un monto válido.');
      return;
    }
    if (!category) {
      setError('Por favor selecciona una categoría.');
      return;
    }
    if (!description) {
      setError('Por favor ingresa una descripción.');
      return;
    }

    setError('');
    setSuccess(true);
    
    // Simulate save delay
    setTimeout(() => {
      onSave({
        amount: parseFloat(amount),
        category,
        description,
      });
    }, 1500);
  };

  if (success) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md mx-auto py-20 text-center space-y-6"
        id="success-screen"
      >
        <div className="inline-flex w-24 h-24 bg-emerald-500/20 text-emerald-400 rounded-full items-center justify-center border border-emerald-500/30" id="success-icon">
          <CheckCircle2 size={64} />
        </div>
        <h2 className="text-3xl font-bold text-white">¡Gasto Guardado!</h2>
        <p className="text-slate-400">Tu presupuesto se ha actualizado correctamente.</p>
        <div className="pt-4 animate-pulse text-indigo-400 font-bold uppercase tracking-widest text-xs">
          Regresando al dashboard...
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="max-w-xl mx-auto space-y-8"
      id="add-expense-view"
    >
      <div className="flex items-center gap-4" id="form-header">
        <button 
          onClick={onBack}
          className="p-3 glass rounded-2xl text-slate-300 hover:text-white transition-colors"
          id="btn-back"
        >
          <ArrowLeft size={24} />
        </button>
        <h2 className="text-2xl font-bold text-white" id="form-title">Registrar Gasto</h2>
      </div>

      <form onSubmit={handleSubmit} className="glass p-10 rounded-[3rem] space-y-8" id="expense-form">
        <div className="space-y-2" id="field-amount">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <DollarSign size={14} /> MONTO (COP)
          </label>
          <input 
            type="number" 
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0"
            className="w-full bg-transparent border-b-2 border-white/10 py-4 text-4xl font-bold text-white outline-none focus:border-indigo-500 transition-all"
            id="input-amount"
          />
        </div>

        <div className="space-y-4" id="field-category">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <Tag size={14} /> CATEGORÍA
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" id="category-grid">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={cn(
                  "p-4 rounded-2xl border text-left text-sm font-bold transition-all",
                  category === cat.id 
                    ? "bg-indigo-600 border-indigo-500 text-white shadow-lg shadow-indigo-500/20" 
                    : "bg-white/5 border-white/5 text-slate-400 hover:bg-white/10"
                )}
                id={`cat-btn-${cat.id}`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2" id="field-description">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <FileText size={14} /> DESCRIPCIÓN
          </label>
          <input 
            type="text" 
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="¿En qué gastaste?"
            className="w-full glass bg-white/5 p-4 rounded-2xl outline-none focus:border-indigo-500/50 transition-all text-white font-bold"
            id="input-description"
          />
        </div>

        {error && (
          <p className="text-rose-400 text-sm font-bold" id="form-error">{error}</p>
        )}

        <button
          type="submit"
          className="w-full glass bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-5 rounded-[2rem] flex items-center justify-center gap-3 transition-all active:scale-95 shadow-xl shadow-indigo-500/20"
          id="btn-save"
        >
          <Save size={24} />
          <span>GUARDAR GASTO</span>
        </button>
      </form>
    </motion.div>
  );
}

import { cn } from '../lib/utils';
