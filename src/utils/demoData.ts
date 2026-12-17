import { AppSettings, SavingsGoal, Transaction } from '../types/finance';
import { getDaysAgoISO, getTodayISO, parseISODateSafe } from './dateUtils';
import { addDays, format } from 'date-fns';

export function createDemoTransactions(todayISO: string = getTodayISO()): Transaction[] {
  const now = new Date().toISOString();

  const items: Array<Omit<Transaction, 'id' | 'createdAt' | 'updatedAt'>> = [
    {
      date: getDaysAgoISO(1, todayISO),
      type: 'expense',
      category: 'Food & Snacks',
      amount: 140,
      note: 'Demo: Canteen samosa & cold coffee with study group',
    },
    {
      date: getDaysAgoISO(2, todayISO),
      type: 'expense',
      category: 'Travel',
      amount: 120,
      note: 'Demo: Metro card recharge for college commute',
    },
    {
      date: getDaysAgoISO(3, todayISO),
      type: 'income',
      category: 'Allowance',
      amount: 600,
      note: 'Demo: Weekly lab & stationery allowance',
    },
    {
      date: getDaysAgoISO(4, todayISO),
      type: 'expense',
      category: 'Books & Education',
      amount: 420,
      note: 'Demo: Python & Economics reference workbook',
    },
    {
      date: getDaysAgoISO(5, todayISO),
      type: 'expense',
      category: 'Entertainment',
      amount: 260,
      note: 'Demo: Weekend movie ticket with friends',
    },
    {
      date: getDaysAgoISO(6, todayISO),
      type: 'expense',
      category: 'Food & Snacks',
      amount: 180,
      note: 'Demo: Evening snacks after coding club',
    },
    {
      date: getDaysAgoISO(8, todayISO),
      type: 'expense',
      category: 'Shopping',
      amount: 490,
      note: 'Demo: Wireless mouse & notebook organizer',
    },
    {
      date: getDaysAgoISO(10, todayISO),
      type: 'income',
      category: 'Gifts',
      amount: 500,
      note: 'Demo: Quiz competition prize & aunt gift',
    },
    {
      date: getDaysAgoISO(12, todayISO),
      type: 'expense',
      category: 'Travel',
      amount: 95,
      note: 'Demo: Auto fare to library',
    },
    {
      date: getDaysAgoISO(14, todayISO),
      type: 'income',
      category: 'Pocket Money',
      amount: 2500,
      note: 'Demo: Monthly student pocket money',
    },
  ];

  return items.map((item, idx) => ({
    ...item,
    id: `demo-tx-${idx + 1}`,
    createdAt: now,
    updatedAt: now,
  }));
}

export function createDemoGoals(todayISO: string = getTodayISO()): SavingsGoal[] {
  const now = new Date().toISOString();
  const baseDate = parseISODateSafe(todayISO) ?? new Date();

  return [
    {
      id: 'demo-goal-1',
      name: 'Demo: Scientific Calculator & Study Desk Lamp',
      targetAmount: 3000,
      targetDate: format(addDays(baseDate, 19), 'yyyy-MM-dd'),
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'demo-goal-2',
      name: 'Demo: Coding Bootcamp & Olympiad Kit',
      targetAmount: 5000,
      targetDate: format(addDays(baseDate, 45), 'yyyy-MM-dd'),
      createdAt: now,
      updatedAt: now,
    },
  ];
}

export function createDefaultSettings(isDemoData = true): AppSettings {
  return {
    theme: 'light',
    monthlyBudget: 2400,
    isDemoData,
    initialized: true,
  };
}
