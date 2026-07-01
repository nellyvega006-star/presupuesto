/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Transaction, DailyExpense, BudgetSummary } from './types';

export const MOCK_BUDGET: BudgetSummary = {
  monthlyBudget: 3500000,
  totalSpent: 2145000,
  availableBalance: 1355000,
  percentageSpent: 61.2,
};

export const MOCK_DAILY_EXPENSES: DailyExpense[] = [
  { day: 1, amount: 45000 },
  { day: 2, amount: 82000 },
  { day: 3, amount: 15000 },
  { day: 4, amount: 35000 },
  { day: 5, amount: 120000 },
  { day: 6, amount: 55000 },
  { day: 7, amount: 28000 },
  { day: 8, amount: 42000 },
  { day: 9, amount: 95000 },
  { day: 10, amount: 31000 },
  { day: 11, amount: 18000 },
  { day: 12, amount: 200000 },
  { day: 13, amount: 48000 },
  { day: 14, amount: 62000 },
  { day: 15, amount: 150000 },
  { day: 16, amount: 35000 },
  { day: 17, amount: 22000 },
  { day: 18, amount: 88000 },
  { day: 19, amount: 45000 },
  { day: 20, amount: 75000 },
  { day: 21, amount: 110000 },
  { day: 22, amount: 34000 },
  { day: 23, amount: 56000 },
  { day: 24, amount: 92000 },
  { day: 25, amount: 125000 },
  { day: 26, amount: 40000 },
  { day: 27, amount: 25000 },
  { day: 28, amount: 68000 },
  { day: 29, amount: 115000 },
  { day: 30, amount: 50000 },
];

export const RECENT_TRANSACTIONS: Transaction[] = [
  {
    id: '1',
    amount: 125000,
    category: 'Alimentación',
    date: '30 Jun, 2026',
    icon: 'Utensils',
    description: 'Cena McDonald\'s',
    location: 'Centro Comercial Andino',
  },
  {
    id: '2',
    amount: 38500,
    category: 'Transporte',
    date: '29 Jun, 2026',
    icon: 'Bus',
    description: 'Pasaje Transmilenio',
    location: 'Estación Calle 100',
  },
  {
    id: '3',
    amount: 240000,
    category: 'Servicios públicos',
    date: '28 Jun, 2026',
    icon: 'Zap',
    description: 'Pago Energía Codensa',
    location: 'Portal de Pagos',
  },
  {
    id: '4',
    amount: 85000,
    category: 'Ropa y compras',
    date: '28 Jun, 2026',
    icon: 'ShoppingBag',
    description: 'Camiseta Zara',
    location: 'Unicentro',
  },
  {
    id: '5',
    amount: 62000,
    category: 'Entretenimiento',
    date: '27 Jun, 2026',
    icon: 'Film',
    description: 'Suscripción Netflix',
    location: 'Online',
  },
];
