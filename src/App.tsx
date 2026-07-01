/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LayoutDashboard, MessageSquare } from 'lucide-react';
import { DashboardView } from './components/DashboardView';
import { TransactionsListView } from './components/TransactionsListView';
import { TransactionDetailView } from './components/TransactionDetailView';
import { AddExpenseView } from './components/AddExpenseView';
import { AddIncomeView } from './components/AddIncomeView';
import { AssistantDrawer } from './components/AssistantDrawer';
import { MOCK_BUDGET, MOCK_DAILY_EXPENSES, RECENT_TRANSACTIONS } from './data';
import { View, Transaction, BudgetSummary, DailyExpense } from './types';

export default function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [monthlyBudget, setMonthlyBudget] = useState<number>(MOCK_BUDGET.monthlyBudget);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);

  const budgetSummary = useMemo((): BudgetSummary => {
    const totalSpent = transactions
      .filter(t => t.type !== 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const totalIncome = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const adjustedBudget = monthlyBudget + totalIncome;
    const availableBalance = adjustedBudget - totalSpent;
    const percentageSpent = adjustedBudget > 0 ? Math.round((totalSpent / adjustedBudget) * 100) : 0;
    
    return {
      monthlyBudget,
      totalSpent,
      availableBalance,
      percentageSpent,
    };
  }, [transactions, monthlyBudget]);

  const dailyExpenses = useMemo((): DailyExpense[] => {
    return MOCK_DAILY_EXPENSES;
  }, []);

  const handleAddExpense = (data: { amount: number; category: string; description: string; date?: string }) => {
    const newTransaction: Transaction = {
      id: Math.random().toString(36).substr(2, 9),
      amount: data.amount,
      category: data.category,
      description: data.description,
      date: data.date 
        ? new Date(data.date).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })
        : new Date().toLocaleDateString('es-CO', { day: 'numeric', month: 'short' }),
      icon: data.category === 'Alimentación' ? 'Utensils' : 
            data.category === 'Transporte' ? 'Bus' : 
            data.category === 'Servicios públicos' ? 'Zap' : 
            data.category === 'Entretenimiento' ? 'Film' : 'ShoppingBag',
      location: 'Ubicación actual',
      type: 'expense'
    };

    setTransactions([newTransaction, ...transactions]);
    setCurrentView('dashboard');
  };

  const handleAddIncome = (data: { amount: number; category: string; description: string; date: string }) => {
    const newTransaction: Transaction = {
      id: Math.random().toString(36).substr(2, 9),
      amount: data.amount,
      category: data.category,
      description: data.description,
      date: new Date(data.date).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' }),
      icon: 'DollarSign',
      type: 'income'
    };

    setTransactions([newTransaction, ...transactions]);
    setCurrentView('dashboard');
  };

  const handleSelectTransaction = (t: Transaction) => {
    setSelectedTransaction(t);
    setCurrentView('detail');
  };

  const isBalanceNegative = budgetSummary.availableBalance < 0;

  return (
    <div className="min-h-screen pb-12 font-sans" id="app-root">
      {/* Header - Stays fixed or shared */}
      <header className="py-12" id="main-header">
        <div className="container mx-auto px-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2">
            <h1 
              className="text-3xl font-bold text-white tracking-tight cursor-pointer hover:text-indigo-400 transition-colors" 
              id="app-name"
              onClick={() => setCurrentView('dashboard')}
            >
              Mi Presupuesto Mensual
            </h1>
            <p className="text-slate-500 text-sm font-medium tracking-wide">
              Resumen de Junio 2026
            </p>
          </div>
          
          <div className="flex items-center gap-3 bg-[#161b22] px-5 py-2.5 rounded-2xl border border-white/5 shadow-xl" id="status-badge">
            <span className={`w-2.5 h-2.5 rounded-full shadow-[0_0_8px_rgba(52,211,153,0.5)] ${isBalanceNegative ? 'bg-rose-500 shadow-rose-500/50' : 'bg-emerald-400'}`}></span>
            <span className="text-[10px] font-bold text-slate-200 tracking-[0.1em] uppercase">
              ESTADO: {isBalanceNegative ? 'BALANCE NEGATIVO' : 'BALANCE POSITIVO'}
            </span>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-8" id="main-content">
        <AnimatePresence mode="wait">
          {currentView === 'dashboard' && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
            >
              <DashboardView 
                summary={budgetSummary}
                expenses={dailyExpenses}
                recentTransactions={transactions.slice(0, 5)}
                onAddExpense={() => setCurrentView('add')}
                onAddIncome={() => setCurrentView('income')}
                onViewAll={() => setCurrentView('transactions')}
                onSelectTransaction={handleSelectTransaction}
                onUpdateBudget={setMonthlyBudget}
              />
            </motion.div>
          )}

          {currentView === 'transactions' && (
            <TransactionsListView 
              key="transactions"
              transactions={transactions}
              onBack={() => setCurrentView('dashboard')}
              onSelect={handleSelectTransaction}
              onAddExpense={() => setCurrentView('add')}
            />
          )}

          {currentView === 'detail' && selectedTransaction && (
            <TransactionDetailView 
              key="detail"
              transaction={selectedTransaction}
              onBack={() => setCurrentView('transactions')}
            />
          )}

          {currentView === 'add' && (
            <AddExpenseView 
              key="add"
              onBack={() => setCurrentView('dashboard')}
              onSave={handleAddExpense}
            />
          )}

          {currentView === 'income' && (
            <AddIncomeView 
              key="income"
              onBack={() => setCurrentView('dashboard')}
              onSave={handleAddIncome}
            />
          )}
        </AnimatePresence>
      </main>

      <footer className="mt-20 text-center" id="main-footer">
        <p className="text-[9px] font-bold text-slate-700 uppercase tracking-[0.2em]">
          Visualización de datos simulada para fines ilustrativos
        </p>
      </footer>

      {/* AI Assistant Trigger */}
      <button
        onClick={() => setIsAssistantOpen(true)}
        className="fixed bottom-8 right-8 w-16 h-16 bg-[#5B3DF5] text-white rounded-full shadow-2xl shadow-[#5B3DF5]/40 flex items-center justify-center hover:scale-110 transition-transform active:scale-95 z-50 group"
        id="btn-assistant-trigger"
      >
        <MessageSquare size={28} />
        <span className="absolute right-20 bg-[#161b22] text-white text-[10px] font-bold uppercase tracking-widest px-4 py-2 rounded-xl border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none whitespace-nowrap shadow-xl">
          ¿Necesitas ayuda?
        </span>
      </button>

      <AssistantDrawer 
        isOpen={isAssistantOpen} 
        onClose={() => setIsAssistantOpen(false)} 
        onRegisterExpense={handleAddExpense}
        availableBalance={budgetSummary.availableBalance}
        userName="Nelly"
      />
    </div>
  );
}
