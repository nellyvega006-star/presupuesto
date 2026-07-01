/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { ArrowLeft, ChevronRight, Utensils, Bus, Zap, ShoppingBag, Film, LucideIcon, Search, List } from 'lucide-react';
import { Transaction } from '../types';
import { formatCurrency, cn } from '../lib/utils';

const iconMap: Record<string, LucideIcon> = {
  Utensils,
  Bus,
  Zap,
  ShoppingBag,
  Film,
};

interface TransactionsListViewProps {
  key?: string;
  transactions: Transaction[];
  onBack: () => void;
  onSelect: (t: Transaction) => void;
  onAddExpense?: () => void;
}

export function TransactionsListView({ transactions, onBack, onSelect, onAddExpense }: TransactionsListViewProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-8"
      id="transactions-list-view"
    >
      <div className="flex items-center gap-4" id="list-header">
        <button 
          onClick={onBack}
          className="p-3 glass rounded-2xl text-slate-300 hover:text-white transition-colors"
          id="btn-back"
        >
          <ArrowLeft size={24} />
        </button>
        <h2 className="text-2xl font-bold text-white" id="list-title">Movimientos del Mes</h2>
      </div>

      <div className="relative" id="search-bar">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={20} />
        <input 
          type="text" 
          placeholder="Buscar gastos..."
          className="w-full glass bg-white/5 py-4 pl-12 pr-6 rounded-2xl outline-none focus:border-indigo-500/50 transition-all text-white"
          id="input-search"
        />
      </div>

      <div className="space-y-4" id="list-container">
        {transactions.length === 0 ? (
          <div className="glass p-12 rounded-[2rem] text-center space-y-6 flex flex-col items-center" id="list-empty-state">
            <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center text-slate-500 border border-white/5">
              <List size={32} />
            </div>
            <div>
              <h3 className="text-xl font-bold text-white mb-2">Tus gastos van a vivir aquí</h3>
              <p className="text-slate-400 text-sm">cada vez que pagues algo, lo registras y aparece en esta lista</p>
            </div>
            <button
              onClick={onAddExpense}
              className="glass bg-[#5B3DF5] hover:bg-[#4a32c7] text-white font-bold py-3 px-8 rounded-xl transition-all active:scale-95"
              id="btn-list-add-expense"
            >
              Registrar gasto
            </button>
          </div>
        ) : (
          transactions.map((t, index) => {
            const Icon = iconMap[t.icon] || ShoppingBag;
            const isIncome = t.type === 'income';
            return (
              <motion.div
                key={t.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => onSelect(t)}
                className="glass p-5 rounded-[1.5rem] flex items-center gap-5 cursor-pointer hover:bg-white/5 transition-all group"
                id={`transaction-item-${t.id}`}
              >
                <div className={cn(
                  "w-12 h-12 rounded-2xl flex items-center justify-center border shadow-inner",
                  isIncome ? "bg-emerald-500/20 border-emerald-500/20" : "bg-white/5 border-white/5"
                )} id={`transaction-icon-${t.id}`}>
                  {isIncome ? (
                    <span className="text-emerald-400 text-lg">💵</span>
                  ) : (
                    <Icon size={20} className="text-slate-300 group-hover:text-indigo-400 transition-colors" />
                  )}
                </div>
                <div className="flex-grow">
                  <p className="text-base font-bold text-slate-100" id={`transaction-desc-${t.id}`}>
                    {t.description || t.category}
                  </p>
                  <p className="text-xs font-medium text-slate-500 mt-0.5" id={`transaction-meta-${t.id}`}>
                    {t.date} &bull; {isIncome ? 'Ingreso' : t.category}
                  </p>
                </div>
                <div className="text-right flex items-center gap-4" id={`transaction-amount-container-${t.id}`}>
                  <p className={cn(
                    "text-base font-bold",
                    isIncome ? "text-emerald-400" : "text-white"
                  )} id={`transaction-amount-${t.id}`}>
                    {isIncome ? '+' : '-'} {formatCurrency(t.amount)}
                  </p>
                  <ChevronRight size={20} className="text-slate-600 group-hover:text-slate-300 transition-colors" />
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </motion.div>
  );
}
