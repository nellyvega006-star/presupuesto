/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { Utensils, Bus, Zap, ShoppingBag, Film, LucideIcon } from 'lucide-react';
import { Transaction } from '../types';
import { formatCurrency, cn } from '../lib/utils';

const iconMap: Record<string, LucideIcon> = {
  Utensils,
  Bus,
  Zap,
  ShoppingBag,
  Film,
};

interface RecentTransactionsProps {
  transactions: Transaction[];
  onSelect?: (t: Transaction) => void;
  onViewAll?: () => void;
}

export function RecentTransactions({ transactions, onSelect, onViewAll }: RecentTransactionsProps) {
  return (
    <div className="glass p-8 rounded-[2rem] flex flex-col h-full" id="transactions-container">
      <div className="flex justify-between items-center mb-8" id="transactions-header">
        <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-400" id="transactions-title">ÚLTIMOS MOVIMIENTOS</h3>
        {onViewAll && (
          <button 
            onClick={onViewAll}
            className="text-[10px] font-bold uppercase tracking-widest text-indigo-400 hover:text-indigo-300 transition-colors"
            id="btn-view-all-link"
          >
            Ver todos
          </button>
        )}
      </div>

      <div className="space-y-6 flex-1" id="transactions-list">
        {transactions.map((transaction, index) => {
          const Icon = iconMap[transaction.icon] || ShoppingBag;
          const isIncome = transaction.type === 'income';
          
          return (
            <motion.div
              key={transaction.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => onSelect?.(transaction)}
              className="flex items-center gap-4 group cursor-pointer"
              id={`transaction-${transaction.id}`}
            >
              <div className={cn(
                "w-11 h-11 rounded-full flex items-center justify-center text-lg border shadow-inner transition-transform group-hover:scale-110",
                isIncome ? "bg-emerald-500/20 border-emerald-500/20" : "bg-white/5 border-white/5"
              )} id={`transaction-${transaction.id}-icon`}>
                {isIncome ? (
                  <span className="text-emerald-400 text-base">💵</span>
                ) : (
                  <Icon size={18} className="text-slate-300" />
                )}
              </div>
              <div className="flex-grow">
                <p className="text-sm font-bold text-slate-100 group-hover:text-indigo-400 transition-colors" id={`transaction-${transaction.id}-category`}>
                  {transaction.description || transaction.category}
                </p>
                <p className="text-[10px] font-medium text-slate-500 mt-0.5" id={`transaction-${transaction.id}-date`}>
                  {transaction.date.split(',')[0]} &bull; {isIncome ? 'Ingreso' : transaction.category}
                </p>
              </div>
              <p className={cn(
                "text-sm font-bold",
                isIncome ? "text-emerald-400" : "text-slate-100"
              )} id={`transaction-${transaction.id}-amount`}>
                {isIncome ? '+' : '-'} {formatCurrency(transaction.amount)}
              </p>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
