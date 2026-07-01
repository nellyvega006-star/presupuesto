/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { ArrowLeft, Edit2, Calendar, Tag, MapPin, DollarSign, Utensils, Bus, Zap, ShoppingBag, Film, LucideIcon } from 'lucide-react';
import { Transaction } from '../types';
import { formatCurrency } from '../lib/utils';

const iconMap: Record<string, LucideIcon> = {
  Utensils,
  Bus,
  Zap,
  ShoppingBag,
  Film,
};

interface TransactionDetailViewProps {
  key?: string;
  transaction: Transaction | null;
  onBack: () => void;
}

export function TransactionDetailView({ transaction, onBack }: TransactionDetailViewProps) {
  if (!transaction) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="max-w-2xl mx-auto py-20 text-center"
        id="detail-empty-state"
      >
        <div className="flex flex-col items-center gap-4">
          <button 
            onClick={onBack}
            className="p-3 glass rounded-2xl text-slate-300 hover:text-white transition-colors flex items-center gap-2 pr-5 mb-8"
            id="btn-back-empty"
          >
            <ArrowLeft size={24} />
            <span className="text-sm font-bold uppercase tracking-widest">Volver</span>
          </button>
          <p className="text-slate-500 font-medium italic">Selecciona un gasto en Movimientos para ver el detalle</p>
        </div>
      </motion.div>
    );
  }

  const Icon = iconMap[transaction.icon] || ShoppingBag;

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="max-w-2xl mx-auto space-y-8"
      id="transaction-detail-view"
    >
      <div className="flex items-center justify-between" id="detail-header">
        <button 
          onClick={onBack}
          className="p-3 glass rounded-2xl text-slate-300 hover:text-white transition-colors flex items-center gap-2 pr-5"
          id="btn-back"
        >
          <ArrowLeft size={24} />
          <span className="text-sm font-bold uppercase tracking-widest">Volver</span>
        </button>
        <button 
          className="p-3 glass rounded-2xl text-slate-300 hover:text-white transition-colors opacity-50 cursor-not-allowed"
          id="btn-edit"
        >
          <Edit2 size={24} />
        </button>
      </div>

      <div className="glass p-10 rounded-[3rem] text-center space-y-6" id="detail-card">
        <div className="inline-flex w-20 h-20 rounded-[2rem] bg-indigo-500/10 items-center justify-center text-indigo-400 border border-indigo-500/20 mb-4" id="detail-icon">
          <Icon size={40} />
        </div>
        
        <div>
          <h2 className="text-3xl font-bold text-white mb-2" id="detail-title">{transaction.description || transaction.category}</h2>
          <p className="text-indigo-400 font-bold tracking-widest uppercase text-xs" id="detail-category">{transaction.category}</p>
        </div>

        <div className="py-8 border-y border-white/5" id="detail-amount">
          <p className="text-5xl font-black text-white" id="detail-amount-value">{formatCurrency(transaction.amount)}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-left" id="detail-grid">
          <div className="glass-card p-5 rounded-2xl flex items-center gap-4" id="detail-date">
            <div className="p-3 bg-white/5 rounded-xl text-slate-400">
              <Calendar size={20} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">FECHA</p>
              <p className="text-sm font-bold text-slate-100">{transaction.date}</p>
            </div>
          </div>
          
          <div className="glass-card p-5 rounded-2xl flex items-center gap-4" id="detail-location">
            <div className="p-3 bg-white/5 rounded-xl text-slate-400">
              <MapPin size={20} />
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">UBICACIÓN</p>
              <p className="text-sm font-bold text-slate-100">{transaction.location || 'No especificada'}</p>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
