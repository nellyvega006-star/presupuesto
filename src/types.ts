/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type View = 'dashboard' | 'transactions' | 'detail' | 'add' | 'income';

export interface Transaction {
  id: string;
  amount: number;
  category: string;
  date: string;
  icon: string;
  description?: string;
  location?: string;
  type?: 'expense' | 'income';
}

export interface DailyExpense {
  day: number;
  amount: number;
}

export interface BudgetSummary {
  monthlyBudget: number;
  totalSpent: number;
  availableBalance: number;
  percentageSpent: number;
}
