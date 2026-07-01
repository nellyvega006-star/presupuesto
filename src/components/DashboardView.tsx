/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { SummaryCards } from './SummaryCards';
import { ProgresoMes } from './ProgresoMes';
import { ExpensesChart } from './ExpensesChart';
import { RecentTransactions } from './RecentTransactions';
import { BudgetSummary, Transaction, DailyExpense } from '../types';
import { PlusCircle, List } from 'lucide-react';

interface DashboardViewProps {
  summary: BudgetSummary;
  expenses: DailyExpense[];
  recentTransactions: Transaction[];
  onAddExpense: () => void;
  onAddIncome: () => void;
  onViewAll: () => void;
  onSelectTransaction: (t: Transaction) => void;
  onUpdateBudget: (budget: number) => void;
}

export function DashboardView({ 
  summary, 
  expenses, 
  recentTransactions, 
  onAddExpense, 
  onAddIncome,
  onViewAll,
  onSelectTransaction,
  onUpdateBudget
}: DashboardViewProps) {
  return (
    <div className="space-y-8 md:space-y-10" id="dashboard-view">
      <SummaryCards summary={summary} onUpdateBudget={onUpdateBudget} />

      {/* Quick Actions Section */}
      <div className="flex flex-col items-center" id="quick-actions-container">
        <div className="w-full max-w-2xl">
          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] mb-4 text-center">Acciones Rápidas</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center" id="quick-actions">
            <button
              onClick={onAddIncome}
              className="flex-1 glass bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-5 px-8 rounded-[2rem] flex items-center justify-center gap-3 transition-all active:scale-95 shadow-xl shadow-emerald-500/20"
              id="btn-add-income"
            >
              <PlusCircle size={24} />
              <span>REGISTRAR INGRESO</span>
            </button>
            <button
              onClick={onAddExpense}
              className="flex-1 glass bg-[#5B3DF5] hover:bg-[#4a32c7] text-white font-bold py-5 px-8 rounded-[2rem] flex items-center justify-center gap-3 transition-all active:scale-95 shadow-xl shadow-indigo-500/20"
              id="btn-add-expense"
            >
              <PlusCircle size={24} />
              <span>REGISTRAR GASTO</span>
            </button>
          </div>
        </div>
      </div>

      {recentTransactions.length === 0 ? (
        <div className="glass p-12 rounded-[3rem] text-center space-y-6 flex flex-col items-center justify-center min-h-[400px]" id="dashboard-empty-state">
          <div className="w-20 h-20 bg-indigo-500/10 rounded-[2rem] flex items-center justify-center text-indigo-400 border border-indigo-500/20 mb-2">
            <PlusCircle size={40} />
          </div>
          <div className="max-w-xs">
            <h2 className="text-2xl font-bold text-white mb-2">Aún no hay gastos este mes</h2>
            <p className="text-slate-400 text-sm">Registra el primero y empieza a ver en qué se va la plata</p>
          </div>
          <button
            onClick={onAddExpense}
            className="glass bg-[#5B3DF5] hover:bg-[#4a32c7] text-white font-bold py-4 px-10 rounded-2xl transition-all active:scale-95 shadow-xl shadow-indigo-500/20"
            id="btn-add-first-expense"
          >
            Registrar tu primer gasto
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10" id="dashboard-content">
          <div className="lg:col-span-2" id="chart-section">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <ExpensesChart data={expenses} />
            </motion.div>
          </div>

          <div className="lg:col-span-1 space-y-10" id="sidebar-section">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 }}
              className="h-[240px]"
            >
              <ProgresoMes 
                percentage={summary.percentageSpent} 
                totalSpent={summary.totalSpent}
                monthlyBudget={summary.monthlyBudget}
              />
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.5 }}
              className="h-[calc(500px-240px-40px)]"
            >
              <RecentTransactions 
                transactions={recentTransactions} 
                onSelect={onSelectTransaction}
                onViewAll={onViewAll}
              />
            </motion.div>
          </div>
        </div>
      )}
    </div>
  );
}
