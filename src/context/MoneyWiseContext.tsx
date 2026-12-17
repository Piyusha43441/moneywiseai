import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  AppSettings,
  BudgetStatus,
  CategoryBreakdownItem,
  CoachSuggestion,
  FinancialSummary,
  GoalProgressInfo,
  NoSpendStreak,
  SavingsGoal,
  SavingsGoalInput,
  SavingsMilestone,
  SmartAlert,
  ThemeMode,
  Transaction,
  TransactionInput,
  WeeklyReport,
} from '../types/finance';
import { getTodayISO } from '../utils/dateUtils';
import { createDefaultSettings, createDemoGoals, createDemoTransactions } from '../utils/demoData';
import {
  calculateBudgetStatus,
  calculateCategoryBreakdown,
  calculateGoalProgress,
  calculateMilestones,
  calculateNoSpendStreak,
  calculateSummary,
  calculateWeeklyReport,
  generateCoachInsights,
  generateSmartAlerts,
  sortTransactionsNewestFirst,
  validateGoalInput,
  validateTransactionInput,
} from '../utils/finance';
import {
  generateUniqueId,
  loadAppData,
  saveGoals,
  saveSettings,
  saveTransactions,
  validateImportedJSON,
} from '../utils/storage';

export interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface MoneyWiseContextValue {
  transactions: Transaction[];
  goals: SavingsGoal[];
  settings: AppSettings;
  resolvedTheme: 'light' | 'dark';
  summary: FinancialSummary;
  expenseBreakdown: CategoryBreakdownItem[];
  incomeBreakdown: CategoryBreakdownItem[];
  goalProgressList: GoalProgressInfo[];
  primaryGoalProgress: GoalProgressInfo | null;
  budgetStatus: BudgetStatus;
  noSpendStreak: NoSpendStreak;
  milestones: SavingsMilestone[];
  weeklyReport: WeeklyReport;
  smartAlerts: SmartAlert[];
  coachInsights: CoachSuggestion[];
  storageWarning: string | null;
  toast: ToastMessage | null;
  todayISO: string;
  addTransaction: (input: TransactionInput) => { ok: boolean; error?: string };
  updateTransaction: (id: string, input: TransactionInput) => { ok: boolean; error?: string };
  deleteTransaction: (id: string) => void;
  addGoal: (input: SavingsGoalInput) => { ok: boolean; error?: string };
  updateGoal: (id: string, input: SavingsGoalInput) => { ok: boolean; error?: string };
  deleteGoal: (id: string) => void;
  setMonthlyBudget: (amount: number) => void;
  setTheme: (theme: ThemeMode) => void;
  toggleThemeQuick: () => void;
  clearDemoData: () => void;
  resetDemoData: () => void;
  clearAllLocalData: () => void;
  importAllData: (rawJson: string) => { ok: boolean; message: string };
  dismissToast: () => void;
  dismissStorageWarning: () => void;
  notify: (message: string, type?: ToastMessage['type']) => void;
}

const MoneyWiseContext = createContext<MoneyWiseContextValue | null>(null);

export const MoneyWiseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initial = useMemo(() => loadAppData(), []);
  const [transactions, setTransactions] = useState<Transaction[]>(initial.transactions);
  const [goals, setGoals] = useState<SavingsGoal[]>(initial.goals);
  const [settings, setSettings] = useState<AppSettings>(initial.settings);
  const [storageWarning, setStorageWarning] = useState<string | null>(initial.storageWarning);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const todayISO = getTodayISO();

  // Listen to OS color scheme changes when theme === 'system'
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const resolvedTheme: 'light' | 'dark' =
    settings.theme === 'system' ? (systemPrefersDark ? 'dark' : 'light') : settings.theme;

  // Apply dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (resolvedTheme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [resolvedTheme]);

  // Auto-dismiss toast after 3.8s
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const notify = useCallback((message: string, type: ToastMessage['type'] = 'success') => {
    setToast({ id: generateUniqueId('toast'), message, type });
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);
  const dismissStorageWarning = useCallback(() => setStorageWarning(null), []);

  const persistTransactions = useCallback((next: Transaction[]) => {
    const sorted = sortTransactionsNewestFirst(next);
    setTransactions(sorted);
    const ok = saveTransactions(sorted);
    if (!ok) {
      setStorageWarning('Could not write transactions to browser localStorage.');
    } else {
      setStorageWarning(null);
    }
  }, []);

  const persistGoals = useCallback((next: SavingsGoal[]) => {
    setGoals(next);
    const ok = saveGoals(next);
    if (!ok) {
      setStorageWarning('Could not write savings goals to browser localStorage.');
    } else {
      setStorageWarning(null);
    }
  }, []);

  const persistSettings = useCallback((next: AppSettings) => {
    setSettings(next);
    const ok = saveSettings(next);
    if (!ok) {
      setStorageWarning('Could not write settings to browser localStorage.');
    } else {
      setStorageWarning(null);
    }
  }, []);

  const addTransaction = useCallback(
    (input: TransactionInput) => {
      const currentToday = getTodayISO();
      const validation = validateTransactionInput(input, currentToday);
      if (!validation.valid || validation.parsedAmount === undefined) {
        const firstErr = Object.values(validation.errors)[0] ?? 'Invalid transaction data.';
        return { ok: false, error: firstErr };
      }

      const trimmedDate = input.date.trim();
      const trimmedCategory = input.category.trim();
      const trimmedNote = (input.note ?? '').trim();
      const nowMs = Date.now();

      const isRapidDuplicate = transactions.some((tx) => {
        const createdMs = Date.parse(tx.createdAt);
        return (
          Number.isFinite(createdMs) &&
          nowMs - createdMs < 4000 &&
          tx.date === trimmedDate &&
          tx.type === input.type &&
          tx.category === trimmedCategory &&
          tx.amount === validation.parsedAmount &&
          tx.note === trimmedNote
        );
      });

      if (isRapidDuplicate) {
        return {
          ok: false,
          error: 'Duplicate transaction prevented: an identical entry was just saved.',
        };
      }

      const now = new Date(nowMs).toISOString();
      const newTx: Transaction = {
        id: generateUniqueId('tx'),
        date: trimmedDate,
        type: input.type,
        category: trimmedCategory,
        amount: validation.parsedAmount,
        note: trimmedNote,
        createdAt: now,
        updatedAt: now,
      };

      persistTransactions([newTx, ...transactions]);
      notify(
        `${newTx.type === 'income' ? 'Money In' : 'Money Out'} saved (${newTx.category}).`,
        'success'
      );
      return { ok: true };
    },
    [transactions, persistTransactions, notify]
  );

  const updateTransaction = useCallback(
    (id: string, input: TransactionInput) => {
      const currentToday = getTodayISO();
      const validation = validateTransactionInput(input, currentToday);
      if (!validation.valid || validation.parsedAmount === undefined) {
        const firstErr = Object.values(validation.errors)[0] ?? 'Invalid transaction data.';
        return { ok: false, error: firstErr };
      }

      const existing = transactions.find((t) => t.id === id);
      if (!existing) {
        return { ok: false, error: 'Transaction not found.' };
      }

      const updated: Transaction = {
        ...existing,
        date: input.date.trim(),
        type: input.type,
        category: input.category.trim(),
        amount: validation.parsedAmount,
        note: (input.note ?? '').trim(),
        updatedAt: new Date().toISOString(),
      };

      persistTransactions(transactions.map((t) => (t.id === id ? updated : t)));
      notify('Transaction updated and totals recalculated.', 'success');
      return { ok: true };
    },
    [transactions, persistTransactions, notify]
  );

  const deleteTransaction = useCallback(
    (id: string) => {
      persistTransactions(transactions.filter((t) => t.id !== id));
      notify('Transaction deleted.', 'info');
    },
    [transactions, persistTransactions, notify]
  );

  const addGoal = useCallback(
    (input: SavingsGoalInput) => {
      const validation = validateGoalInput(input);
      if (!validation.valid || validation.parsedTargetAmount === undefined) {
        const firstErr = Object.values(validation.errors)[0] ?? 'Invalid goal details.';
        return { ok: false, error: firstErr };
      }

      const now = new Date().toISOString();
      const newGoal: SavingsGoal = {
        id: generateUniqueId('goal'),
        name: input.name.trim(),
        targetAmount: validation.parsedTargetAmount,
        targetDate: input.targetDate.trim(),
        createdAt: now,
        updatedAt: now,
      };

      persistGoals([newGoal, ...goals]);
      notify(`Savings goal "${newGoal.name}" created.`, 'success');
      return { ok: true };
    },
    [goals, persistGoals, notify]
  );

  const updateGoal = useCallback(
    (id: string, input: SavingsGoalInput) => {
      const validation = validateGoalInput(input);
      if (!validation.valid || validation.parsedTargetAmount === undefined) {
        const firstErr = Object.values(validation.errors)[0] ?? 'Invalid goal details.';
        return { ok: false, error: firstErr };
      }

      const existing = goals.find((g) => g.id === id);
      if (!existing) {
        return { ok: false, error: 'Savings goal not found.' };
      }

      const updated: SavingsGoal = {
        ...existing,
        name: input.name.trim(),
        targetAmount: validation.parsedTargetAmount,
        targetDate: input.targetDate.trim(),
        updatedAt: new Date().toISOString(),
      };

      persistGoals(goals.map((g) => (g.id === id ? updated : g)));
      notify(`Savings goal "${updated.name}" updated.`, 'success');
      return { ok: true };
    },
    [goals, persistGoals, notify]
  );

  const deleteGoal = useCallback(
    (id: string) => {
      persistGoals(goals.filter((g) => g.id !== id));
      notify('Savings goal deleted.', 'info');
    },
    [goals, persistGoals, notify]
  );

  const setMonthlyBudget = useCallback(
    (amount: number) => {
      const clean = Number.isFinite(amount) && amount >= 0 ? Math.round(amount * 100) / 100 : 0;
      persistSettings({ ...settings, monthlyBudget: clean });
      notify(clean > 0 ? 'Monthly budget updated.' : 'Monthly budget cleared.', 'success');
    },
    [settings, persistSettings, notify]
  );

  const setTheme = useCallback(
    (theme: ThemeMode) => {
      persistSettings({ ...settings, theme });
    },
    [settings, persistSettings]
  );

  const toggleThemeQuick = useCallback(() => {
    const next: ThemeMode = resolvedTheme === 'dark' ? 'light' : 'dark';
    persistSettings({ ...settings, theme: next });
  }, [resolvedTheme, settings, persistSettings]);

  const clearDemoData = useCallback(() => {
    const remainingTx = transactions.filter((t) => !t.id.startsWith('demo-tx-'));
    const remainingGoals = goals.filter((g) => !g.id.startsWith('demo-goal-'));
    persistTransactions(remainingTx);
    persistGoals(remainingGoals);
    persistSettings({ ...settings, isDemoData: false });
    notify('Demo data cleared. Your workspace is ready for your own records.', 'info');
  }, [transactions, goals, settings, persistTransactions, persistGoals, persistSettings, notify]);

  const resetDemoData = useCallback(() => {
    const currentToday = getTodayISO();
    const demoTx = createDemoTransactions(currentToday);
    const demoGoals = createDemoGoals(currentToday);
    persistTransactions(demoTx);
    persistGoals(demoGoals);
    persistSettings({
      ...createDefaultSettings(true),
      theme: settings.theme,
    });
    notify('Demo dataset restored.', 'success');
  }, [settings.theme, persistTransactions, persistGoals, persistSettings, notify]);

  const clearAllLocalData = useCallback(() => {
    persistTransactions([]);
    persistGoals([]);
    persistSettings({
      theme: settings.theme,
      monthlyBudget: 0,
      isDemoData: false,
      initialized: true,
    });
    notify('All local data has been cleared.', 'info');
  }, [settings.theme, persistTransactions, persistGoals, persistSettings, notify]);

  const importAllData = useCallback(
    (rawJson: string) => {
      const result = validateImportedJSON(rawJson);
      if (!result.valid || !result.data) {
        notify(result.error ?? 'Import failed.', 'error');
        return { ok: false, message: result.error ?? 'Import failed.' };
      }

      persistTransactions(result.data.transactions);
      persistGoals(result.data.goals);
      persistSettings(result.data.settings);
      notify(
        `Imported ${result.data.transactions.length} transactions and ${result.data.goals.length} goals.`,
        'success'
      );
      return {
        ok: true,
        message: `Imported ${result.data.transactions.length} transactions and ${result.data.goals.length} goals.`,
      };
    },
    [persistTransactions, persistGoals, persistSettings, notify]
  );

  // Derived financial calculations (always live and reactive)
  const summary = useMemo(() => calculateSummary(transactions), [transactions]);
  const expenseBreakdown = useMemo(
    () => calculateCategoryBreakdown(transactions, 'expense'),
    [transactions]
  );
  const incomeBreakdown = useMemo(
    () => calculateCategoryBreakdown(transactions, 'income'),
    [transactions]
  );
  const goalProgressList = useMemo(
    () => goals.map((g) => calculateGoalProgress(g, summary.balance, todayISO)),
    [goals, summary.balance, todayISO]
  );
  const primaryGoalProgress = useMemo(() => {
    if (goalProgressList.length === 0) return null;
    return goalProgressList.find((g) => !g.isCompleted) ?? goalProgressList[0];
  }, [goalProgressList]);

  const budgetStatus = useMemo(
    () => calculateBudgetStatus(transactions, settings.monthlyBudget, todayISO),
    [transactions, settings.monthlyBudget, todayISO]
  );

  const noSpendStreak = useMemo(
    () => calculateNoSpendStreak(transactions, todayISO),
    [transactions, todayISO]
  );

  const milestones = useMemo(
    () => calculateMilestones(primaryGoalProgress ? primaryGoalProgress.percentageCompleted : 0),
    [primaryGoalProgress]
  );

  const weeklyReport = useMemo(
    () => calculateWeeklyReport(transactions, todayISO),
    [transactions, todayISO]
  );

  const smartAlerts = useMemo(
    () => generateSmartAlerts(transactions, goals, settings.monthlyBudget, todayISO),
    [transactions, goals, settings.monthlyBudget, todayISO]
  );

  const coachInsights = useMemo(
    () => generateCoachInsights(transactions, goals, settings.monthlyBudget, todayISO),
    [transactions, goals, settings.monthlyBudget, todayISO]
  );

  const value: MoneyWiseContextValue = {
    transactions,
    goals,
    settings,
    resolvedTheme,
    summary,
    expenseBreakdown,
    incomeBreakdown,
    goalProgressList,
    primaryGoalProgress,
    budgetStatus,
    noSpendStreak,
    milestones,
    weeklyReport,
    smartAlerts,
    coachInsights,
    storageWarning,
    toast,
    todayISO,
    addTransaction,
    updateTransaction,
    deleteTransaction,
    addGoal,
    updateGoal,
    deleteGoal,
    setMonthlyBudget,
    setTheme,
    toggleThemeQuick,
    clearDemoData,
    resetDemoData,
    clearAllLocalData,
    importAllData,
    dismissToast,
    dismissStorageWarning,
    notify,
  };

  return <MoneyWiseContext.Provider value={value}>{children}</MoneyWiseContext.Provider>;
};

export function useMoneyWise(): MoneyWiseContextValue {
  const ctx = useContext(MoneyWiseContext);
  if (!ctx) {
    throw new Error('useMoneyWise must be used inside MoneyWiseProvider');
  }
  return ctx;
}
