export type TransactionType = 'income' | 'expense';

export const INCOME_CATEGORIES = [
  'Pocket Money',
  'Allowance',
  'Gifts',
  'Other',
] as const;

export const EXPENSE_CATEGORIES = [
  'Food & Snacks',
  'Travel',
  'Books & Education',
  'Entertainment',
  'Shopping',
  'Other',
] as const;

export type IncomeCategory = (typeof INCOME_CATEGORIES)[number];
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];
export type TransactionCategory = IncomeCategory | ExpenseCategory | string;

export interface Transaction {
  id: string;
  date: string; // YYYY-MM-DD
  type: TransactionType;
  category: string;
  amount: number;
  note: string;
  createdAt: string;
  updatedAt: string;
}

export interface TransactionInput {
  date: string;
  type: TransactionType;
  category: string;
  amount: number | string;
  note: string;
}

export interface SavingsGoal {
  id: string;
  name: string;
  targetAmount: number;
  targetDate: string; // YYYY-MM-DD
  createdAt: string;
  updatedAt: string;
}

export interface SavingsGoalInput {
  name: string;
  targetAmount: number | string;
  targetDate: string;
}

export type ThemeMode = 'light' | 'dark' | 'system';

export interface AppSettings {
  theme: ThemeMode;
  monthlyBudget: number;
  isDemoData: boolean;
  initialized: boolean;
}

export type PageId =
  | 'overview'
  | 'transactions'
  | 'analytics'
  | 'goals'
  | 'budget'
  | 'achievements'
  | 'coach'
  | 'settings';

export type AnalyticsPeriod = 'this_week' | 'this_month' | 'last_30_days' | 'all_time';

export interface TransactionFilters {
  search: string;
  type: 'all' | TransactionType;
  category: string; // 'all' or specific category name
  startDate: string;
  endDate: string;
}

export interface FinancialSummary {
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  transactionCount: number;
}

export interface CategoryBreakdownItem {
  category: string;
  amount: number;
  percentage: number;
  count: number;
}

export interface GoalProgressInfo {
  goal: SavingsGoal;
  targetAmount: number;
  currentBalance: number;
  remainingAmount: number;
  percentageCompleted: number; // clamped 0-100
  daysRemaining: number; // inclusive calendar days, min 1 if due today
  dailySavingNeeded: number;
  isCompleted: boolean;
  isOverdue: boolean;
  overdueDays: number;
}

export type BudgetWarningLevel = 'unset' | 'nominal' | 'warning_70' | 'critical_90' | 'exceeded';

export interface BudgetStatus {
  monthlyBudget: number;
  currentMonthlyExpenses: number;
  remainingBudget: number;
  percentageConsumed: number;
  warningLevel: BudgetWarningLevel;
}

export interface NoSpendStreak {
  currentStreak: number;
  bestStreak: number;
  spentToday: boolean;
}

export interface SavingsMilestone {
  threshold: 25 | 50 | 75 | 100;
  title: string;
  description: string;
  achieved: boolean;
}

export interface WeeklyReport {
  startDate: string;
  endDate: string;
  totalIncome: number;
  totalExpenses: number;
  netChange: number;
  topCategory: string | null;
  topCategoryAmount: number;
  transactionCount: number;
}

export type AlertSeverity = 'info' | 'success' | 'warning' | 'danger';

export interface SmartAlert {
  id: string;
  title: string;
  message: string;
  severity: AlertSeverity;
  category: 'goal' | 'spending' | 'budget' | 'activity' | 'trend';
}

export interface CoachSuggestion {
  id: string;
  title: string;
  summary: string;
  actionTip: string;
  metricLabel?: string;
  tone: AlertSeverity;
}

export interface MoneyWiseExportBundle {
  app: string;
  version: number;
  exportedAt: string;
  transactions: Transaction[];
  goals: SavingsGoal[];
  settings: AppSettings;
}
