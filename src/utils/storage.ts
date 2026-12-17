import {
  AppSettings,
  MoneyWiseExportBundle,
  SavingsGoal,
  Transaction,
} from '../types/finance';
import { escapeCSVCell } from './currency';
import { isValidISODate } from './dateUtils';
import {
  createDefaultSettings,
  createDemoGoals,
  createDemoTransactions,
} from './demoData';
import { sortTransactionsNewestFirst } from './finance';

export const STORAGE_KEYS = {
  TRANSACTIONS: 'moneywise_transactions_v1',
  GOALS: 'moneywise_goals_v1',
  SETTINGS: 'moneywise_settings_v1',
} as const;

export interface StoragePayload {
  transactions: Transaction[];
  goals: SavingsGoal[];
  settings: AppSettings;
  storageWarning: string | null;
}

export function generateUniqueId(prefix = 'mw'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function getSafeLocalStorage(): Storage | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const testKey = '__mw_probe__';
    window.localStorage.setItem(testKey, '1');
    window.localStorage.removeItem(testKey);
    return window.localStorage;
  } catch {
    return null;
  }
}

function isValidTransactionRecord(item: unknown): item is Transaction {
  if (!item || typeof item !== 'object') return false;
  const r = item as Record<string, unknown>;
  return (
    typeof r.id === 'string' &&
    r.id.trim().length > 0 &&
    typeof r.date === 'string' &&
    isValidISODate(r.date) &&
    (r.type === 'income' || r.type === 'expense') &&
    typeof r.category === 'string' &&
    r.category.trim().length > 0 &&
    typeof r.amount === 'number' &&
    Number.isFinite(r.amount) &&
    r.amount > 0 &&
    typeof r.note === 'string' &&
    typeof r.createdAt === 'string' &&
    typeof r.updatedAt === 'string'
  );
}

function isValidGoalRecord(item: unknown): item is SavingsGoal {
  if (!item || typeof item !== 'object') return false;
  const r = item as Record<string, unknown>;
  return (
    typeof r.id === 'string' &&
    r.id.trim().length > 0 &&
    typeof r.name === 'string' &&
    r.name.trim().length > 0 &&
    typeof r.targetAmount === 'number' &&
    Number.isFinite(r.targetAmount) &&
    r.targetAmount > 0 &&
    typeof r.targetDate === 'string' &&
    isValidISODate(r.targetDate) &&
    typeof r.createdAt === 'string' &&
    typeof r.updatedAt === 'string'
  );
}

function parseSettings(raw: string | null): AppSettings | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    if (!parsed || typeof parsed !== 'object') return null;
    const theme =
      parsed.theme === 'light' || parsed.theme === 'dark' || parsed.theme === 'system'
        ? parsed.theme
        : 'light';
    const monthlyBudget =
      typeof parsed.monthlyBudget === 'number' &&
      Number.isFinite(parsed.monthlyBudget) &&
      parsed.monthlyBudget >= 0
        ? parsed.monthlyBudget
        : 2400;
    return {
      theme,
      monthlyBudget,
      isDemoData: Boolean(parsed.isDemoData),
      initialized: Boolean(parsed.initialized),
    };
  } catch {
    return null;
  }
}

function deduplicateById<T extends { id: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  const unique: T[] = [];
  for (const item of items) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    unique.push(item);
  }
  return unique;
}

/**
 * Loads persisted state from localStorage or seeds demo data cleanly on first launch.
 */
export function loadAppData(): StoragePayload {
  const storage = getSafeLocalStorage();
  if (!storage) {
    return {
      transactions: sortTransactionsNewestFirst(createDemoTransactions()),
      goals: createDemoGoals(),
      settings: createDefaultSettings(true),
      storageWarning: 'Browser localStorage is unavailable; changes cannot be persisted.',
    };
  }

  let storageWarning: string | null = null;
  const rawSettings = storage.getItem(STORAGE_KEYS.SETTINGS);
  const rawTransactions = storage.getItem(STORAGE_KEYS.TRANSACTIONS);
  const rawGoals = storage.getItem(STORAGE_KEYS.GOALS);

  const parsedSettings = parseSettings(rawSettings);

  // First launch: nothing initialized yet
  if (!parsedSettings && rawTransactions === null && rawGoals === null) {
    const demoTx = sortTransactionsNewestFirst(createDemoTransactions());
    const demoGoals = createDemoGoals();
    const defaultSettings = createDefaultSettings(true);

    saveTransactions(demoTx);
    saveGoals(demoGoals);
    saveSettings(defaultSettings);

    return {
      transactions: demoTx,
      goals: demoGoals,
      settings: defaultSettings,
      storageWarning: null,
    };
  }

  // Parse existing transactions safely
  let transactions: Transaction[] = [];
  if (rawTransactions !== null) {
    try {
      const parsed = JSON.parse(rawTransactions);
      if (Array.isArray(parsed)) {
        const validOnly = parsed.filter(isValidTransactionRecord);
        transactions = sortTransactionsNewestFirst(deduplicateById(validOnly));
        if (validOnly.length !== parsed.length) {
          storageWarning = 'Some corrupted transaction entries were skipped during recovery.';
        }
      } else {
        storageWarning = 'Stored transaction data was malformed and reset safely.';
      }
    } catch {
      storageWarning = 'Stored transaction JSON was invalid and recovered safely.';
    }
  }

  // Parse existing goals safely
  let goals: SavingsGoal[] = [];
  if (rawGoals !== null) {
    try {
      const parsed = JSON.parse(rawGoals);
      if (Array.isArray(parsed)) {
        goals = deduplicateById(parsed.filter(isValidGoalRecord));
      } else {
        storageWarning = storageWarning ?? 'Stored goals data was malformed and recovered safely.';
      }
    } catch {
      storageWarning = storageWarning ?? 'Stored goals JSON was invalid and recovered safely.';
    }
  }

  const settings = parsedSettings ?? createDefaultSettings(false);
  if (!settings.initialized) {
    settings.initialized = true;
    saveSettings(settings);
  }

  return {
    transactions,
    goals,
    settings,
    storageWarning,
  };
}

export function saveTransactions(transactions: Transaction[]): boolean {
  const storage = getSafeLocalStorage();
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_KEYS.TRANSACTIONS, JSON.stringify(transactions));
    return true;
  } catch {
    return false;
  }
}

export function saveGoals(goals: SavingsGoal[]): boolean {
  const storage = getSafeLocalStorage();
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_KEYS.GOALS, JSON.stringify(goals));
    return true;
  } catch {
    return false;
  }
}

export function saveSettings(settings: AppSettings): boolean {
  const storage = getSafeLocalStorage();
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    return true;
  } catch {
    return false;
  }
}

/**
 * Generates CSV string from transactions.
 */
export function exportTransactionsToCSV(transactions: Transaction[]): string {
  const headers = ['ID', 'Date', 'Type', 'Category', 'Amount (INR)', 'Note', 'Created At', 'Updated At'];
  const rows = sortTransactionsNewestFirst(transactions).map((tx) =>
    [
      escapeCSVCell(tx.id),
      escapeCSVCell(tx.date),
      escapeCSVCell(tx.type === 'income' ? 'Money In' : 'Money Out'),
      escapeCSVCell(tx.category),
      escapeCSVCell(tx.amount),
      escapeCSVCell(tx.note),
      escapeCSVCell(tx.createdAt),
      escapeCSVCell(tx.updatedAt),
    ].join(',')
  );

  return [headers.join(','), ...rows].join('\n');
}

/**
 * Creates a full JSON export bundle.
 */
export function exportAllDataToJSON(
  transactions: Transaction[],
  goals: SavingsGoal[],
  settings: AppSettings
): string {
  const bundle: MoneyWiseExportBundle = {
    app: 'MoneyWise by Shyam',
    version: 1,
    exportedAt: new Date().toISOString(),
    transactions: sortTransactionsNewestFirst(transactions),
    goals,
    settings,
  };
  return JSON.stringify(bundle, null, 2);
}

/**
 * Validates and parses an imported JSON export file before overwriting app state.
 */
export function validateImportedJSON(rawText: string): {
  valid: boolean;
  error?: string;
  data?: {
    transactions: Transaction[];
    goals: SavingsGoal[];
    settings: AppSettings;
  };
} {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    return { valid: false, error: 'Invalid JSON syntax. Please choose a valid MoneyWise export file.' };
  }

  if (!parsed || typeof parsed !== 'object') {
    return { valid: false, error: 'Import file must contain a JSON object.' };
  }

  const obj = parsed as Record<string, unknown>;
  if (!Array.isArray(obj.transactions)) {
    return { valid: false, error: 'Missing or invalid "transactions" array in import file.' };
  }
  if (!Array.isArray(obj.goals)) {
    return { valid: false, error: 'Missing or invalid "goals" array in import file.' };
  }

  const validTransactions = obj.transactions.filter(isValidTransactionRecord);
  if (validTransactions.length !== obj.transactions.length) {
    return {
      valid: false,
      error: `Found ${obj.transactions.length - validTransactions.length} invalid transaction record(s). Import aborted to protect your data.`,
    };
  }

  const validGoals = obj.goals.filter(isValidGoalRecord);
  if (validGoals.length !== obj.goals.length) {
    return {
      valid: false,
      error: `Found ${obj.goals.length - validGoals.length} invalid goal record(s). Import aborted to protect your data.`,
    };
  }

  const rawSettings = (obj.settings ?? {}) as Partial<AppSettings>;
  const importedSettings: AppSettings = {
    theme:
      rawSettings.theme === 'light' ||
      rawSettings.theme === 'dark' ||
      rawSettings.theme === 'system'
        ? rawSettings.theme
        : 'light',
    monthlyBudget:
      typeof rawSettings.monthlyBudget === 'number' &&
      Number.isFinite(rawSettings.monthlyBudget) &&
      rawSettings.monthlyBudget >= 0
        ? rawSettings.monthlyBudget
        : 2400,
    isDemoData: Boolean(rawSettings.isDemoData),
    initialized: true,
  };

  return {
    valid: true,
    data: {
      transactions: sortTransactionsNewestFirst(deduplicateById(validTransactions)),
      goals: deduplicateById(validGoals),
      settings: importedSettings,
    },
  };
}
