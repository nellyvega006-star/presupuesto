import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Wallet, CreditCard, PiggyBank, Edit3, Check } from 'lucide-react';
import { BudgetSummary } from '../types';
import { formatCurrency, cn } from '../lib/utils';

interface SummaryCardsProps {
  summary: BudgetSummary;
  onUpdateBudget: (budget: number) => void;
}

export function SummaryCards({ summary, onUpdateBudget }: SummaryCardsProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(summary.monthlyBudget.toString());

  const handleSave = () => {
    const newVal = parseFloat(editValue);
    if (!isNaN(newVal)) {
      onUpdateBudget(newVal);
    }
    setIsEditing(false);
  };

  const cards = [
    {
      title: 'PRESUPUESTO MENSUAL',
      value: summary.monthlyBudget,
      icon: Wallet,
      color: 'text-indigo-400 bg-indigo-400/10',
      className: 'glass',
      isEditable: true,
      id: 'budget-card'
    },
    {
      title: 'TOTAL GASTADO',
      value: summary.totalSpent,
      icon: CreditCard,
      color: 'text-rose-400 bg-rose-400/10',
      className: 'glass border-rose-500/20',
      isEditable: false,
      id: 'spent-card'
    },
    {
      title: 'SALDO DISPONIBLE',
      value: summary.availableBalance,
      icon: PiggyBank,
      color: 'text-white/80 bg-white/10',
      className: summary.availableBalance < 0 ? 'bg-rose-700 shadow-rose-500/20' : 'bg-indigo-700 shadow-indigo-500/20',
      isEditable: false,
      id: 'available-card'
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="summary-grid">
      {cards.map((card, index) => (
        <motion.div
          key={card.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className={cn(
            "p-6 rounded-[2rem] flex items-center gap-4 transition-all hover:translate-y-[-4px]",
            card.className
          )}
          id={card.id}
        >
          <div className={cn("p-3 rounded-2xl", card.color)} id={`${card.id}-icon`}>
            <card.icon size={24} />
          </div>
          <div className="flex-1">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1" id={`${card.id}-title`}>
                {card.title}
              </p>
              {card.isEditable && !isEditing && (
                <button 
                  onClick={() => setIsEditing(true)}
                  className="text-slate-500 hover:text-white transition-colors"
                >
                  <Edit3 size={14} />
                </button>
              )}
            </div>

            {card.isEditable && isEditing ? (
              <div className="flex items-center gap-2 mt-1">
                <input
                  type="number"
                  value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  className="bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-lg font-bold text-white w-full outline-none focus:border-indigo-500"
                  autoFocus
                  onBlur={handleSave}
                  onKeyDown={(e) => e.key === 'Enter' && handleSave()}
                />
                <button 
                  onClick={handleSave}
                  className="p-1.5 bg-indigo-500 rounded-lg text-white"
                >
                  <Check size={16} />
                </button>
              </div>
            ) : (
              <p className="text-2xl font-bold text-white mt-1" id={`${card.id}-value`}>
                {formatCurrency(card.value)}
              </p>
            )}
          </div>
        </motion.div>
      ))}
    </div>
  );
}
