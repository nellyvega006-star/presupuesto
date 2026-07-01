/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Save, DollarSign, Tag, Calendar, FileText, CheckCircle2, CreditCard } from 'lucide-react';
import { formatCurrency, cn } from '../lib/utils';

interface AddIncomeViewProps {
  key?: string;
  onBack: () => void;
  onSave: (data: { amount: number; category: string; description: string; paymentMethod: string; notes: string; date: string }) => void;
}

const CATEGORIES = [
  { id: 'Salario', label: '💰 Salario' },
  { id: 'Trabajo independiente', label: '💻 Trabajo independiente' },
  { id: 'Negocio', label: '🏢 Negocio' },
  { id: 'Inversiones', label: '📈 Inversiones' },
  { id: 'Regalo', label: '🎁 Regalo' },
  { id: 'Bonificación', label: '🏆 Bonificación' },
  { id: 'Reembolso', label: '🔄 Reembolso' },
  { id: 'Otro', label: '❓ Otro' },
];

const PAYMENT_METHODS = [
  'Efectivo',
  'Cuenta bancaria',
  'Nequi',
  'Daviplata',
  'Tarjeta',
  'Otro',
];

export function AddIncomeView({ onBack, onSave }: AddIncomeViewProps) {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('Efectivo');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0) {
      setError('Por favor ingresa un monto válido mayor a cero.');
      return;
    }
    if (!description) {
      setError('Por favor ingresa una descripción.');
      return;
    }
    if (!category) {
      setError('Por favor selecciona una categoría.');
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
        paymentMethod,
        notes,
        date
      });
    }, 1500);
  };

  if (success) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md mx-auto py-20 text-center space-y-6"
        id="success-screen-income"
      >
        <div className="inline-flex w-24 h-24 bg-emerald-500/20 text-emerald-400 rounded-full items-center justify-center border border-emerald-500/30" id="success-icon-income">
          <CheckCircle2 size={64} />
        </div>
        <h2 className="text-3xl font-bold text-white">✅ Ingreso registrado correctamente.</h2>
        <p className="text-slate-400">Tu presupuesto disponible ha sido actualizado.</p>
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
      id="add-income-view"
    >
      <div className="flex items-center gap-4" id="form-header-income">
        <button 
          onClick={onBack}
          className="p-3 glass rounded-2xl text-slate-300 hover:text-white transition-colors"
          id="btn-back-income"
        >
          <ArrowLeft size={24} />
        </button>
        <h2 className="text-2xl font-bold text-white" id="form-title-income">Registrar Nuevo Ingreso</h2>
      </div>

      <form onSubmit={handleSubmit} className="glass p-10 rounded-[3rem] space-y-8" id="income-form">
        <div className="space-y-2" id="field-amount-income">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <DollarSign size={14} /> VALOR DEL INGRESO (COP)
          </label>
          <div className="relative">
             <input 
              type="number" 
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0"
              className="w-full bg-transparent border-b-2 border-white/10 py-4 text-4xl font-bold text-white outline-none focus:border-[#5B3DF5] transition-all"
              id="input-amount-income"
            />
            {amount && (
              <div className="absolute right-0 bottom-4 text-slate-400 font-bold">
                {formatCurrency(parseFloat(amount))}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-2" id="field-description-income">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <FileText size={14} /> DESCRIPCIÓN
          </label>
          <input 
            type="text" 
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Ej: Salario, Freelance..."
            className="w-full glass bg-white/5 p-4 rounded-2xl outline-none focus:border-[#5B3DF5]/50 transition-all text-white font-bold"
            id="input-description-income"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2" id="field-category-income">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
              <Tag size={14} /> CATEGORÍA
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full glass bg-white/5 p-4 rounded-2xl outline-none focus:border-[#5B3DF5]/50 transition-all text-white font-bold appearance-none cursor-pointer"
              id="select-category-income"
            >
              <option value="" disabled className="bg-[#161b22]">Selecciona una categoría</option>
              {CATEGORIES.map(cat => (
                <option key={cat.id} value={cat.id} className="bg-[#161b22]">{cat.label}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2" id="field-date-income">
            <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
              <Calendar size={14} /> FECHA
            </label>
            <input 
              type="date" 
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full glass bg-white/5 p-4 rounded-2xl outline-none focus:border-[#5B3DF5]/50 transition-all text-white font-bold"
              id="input-date-income"
            />
          </div>
        </div>

        <div className="space-y-2" id="field-payment-income">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <CreditCard size={14} /> MEDIO DE PAGO
          </label>
          <select
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
            className="w-full glass bg-white/5 p-4 rounded-2xl outline-none focus:border-[#5B3DF5]/50 transition-all text-white font-bold appearance-none cursor-pointer"
            id="select-payment-income"
          >
            {PAYMENT_METHODS.map(method => (
              <option key={method} value={method} className="bg-[#161b22]">{method}</option>
            ))}
          </select>
        </div>

        <div className="space-y-2" id="field-notes-income">
          <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
            <FileText size={14} /> OBSERVACIONES (OPCIONAL)
          </label>
          <textarea 
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Detalles adicionales..."
            className="w-full glass bg-white/5 p-4 rounded-2xl outline-none focus:border-[#5B3DF5]/50 transition-all text-white font-bold h-24 resize-none"
            id="input-notes-income"
          />
        </div>

        {error && (
          <p className="text-rose-400 text-sm font-bold" id="form-error-income">{error}</p>
        )}

        <div className="flex flex-col sm:flex-row gap-4">
          <button
            type="submit"
            className="flex-1 glass bg-[#5B3DF5] hover:bg-[#4a32c7] text-white font-bold py-5 rounded-[2rem] flex items-center justify-center gap-3 transition-all active:scale-95 shadow-xl shadow-indigo-500/20"
            id="btn-save-income"
          >
            <Save size={24} />
            <span>GUARDAR INGRESO</span>
          </button>
          <button
            type="button"
            onClick={onBack}
            className="glass hover:bg-white/10 text-slate-400 hover:text-white font-bold py-5 px-8 rounded-[2rem] transition-all active:scale-95"
            id="btn-cancel-income"
          >
            <span>CANCELAR</span>
          </button>
        </div>
      </form>
    </motion.div>
  );
}
