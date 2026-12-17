import assert from 'node:assert/strict';
import test from 'node:test';
import { escapeCSVCell } from '../utils/currency';
import {
  calculateBudgetStatus,
  calculateCategoryBreakdown,
  calculateGoalProgress,
  calculateMilestones,
  calculateNoSpendStreak,
  calculateSummary,
  calculateWeeklyReport,
  filterTransactions,
  generateCoachInsights,
  generateSmartAlerts,
  getAnalyticsSeries,
  validateGoalInput,
  validateTransactionInput,
} from '../utils/finance';
import {
  exportAllDataToJSON,
  exportTransactionsToCSV,
  loadAppData,
  saveGoals,
  saveSettings,
  saveTransactions,
  STORAGE_KEYS,
  validateImportedJSON,
} from '../utils/storage';
import { SavingsGoal, Transaction } from '../types/finance';

// Mock browser window.localStorage for persistence testing
function setupMockWindowStorage() {
  const store = new Map<string, string>();
  const mockLocalStorage = {
    getItem: (key: string) => (store.has(key) ? store.get(key)! : null),
    setItem: (key: string, value: string) => {
      store.set(key, String(value));
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
    key: (index: number) => Array.from(store.keys())[index] ?? null,
    get length() {
      return store.size;
    },
  };

  (globalThis as unknown as { window: { localStorage: Storage } }).window = {
    localStorage: mockLocalStorage as unknown as Storage,
  };

  return store;
}

const TODAY = '2026-12-06';

test('1 & 2. Validate valid income and expense transactions', () => {
  const incomeRes = validateTransactionInput(
    { date: '2026-12-06', type: 'income', category: 'Pocket Money', amount: '1500', note: 'Monthly allowance' },
    TODAY
  );
  assert.equal(incomeRes.valid, true);
  assert.equal(incomeRes.parsedAmount, 1500);

  const expenseRes = validateTransactionInput(
    { date: '2026-12-05', type: 'expense', category: 'Food & Snacks', amount: 250, note: 'Lunch' },
    TODAY
  );
  assert.equal(expenseRes.valid, true);
  assert.equal(expenseRes.parsedAmount, 250);
});

test('3, 4, 5, 6. Reject blank fields, negative amounts, zero amounts, impossible dates, and future dates', () => {
  // Blank fields
  const blankRes = validateTransactionInput(
    { date: '', type: 'expense', category: '', amount: '', note: '' },
    TODAY
  );
  assert.equal(blankRes.valid, false);
  assert.ok(blankRes.errors.date);
  assert.ok(blankRes.errors.category);
  assert.ok(blankRes.errors.amount);

  // Negative amount
  const negRes = validateTransactionInput(
    { date: '2026-12-06', type: 'expense', category: 'Travel', amount: -100, note: '' },
    TODAY
  );
  assert.equal(negRes.valid, false);
  assert.ok(negRes.errors.amount);

  // Zero amount
  const zeroRes = validateTransactionInput(
    { date: '2026-12-06', type: 'income', category: 'Gifts', amount: 0, note: '' },
    TODAY
  );
  assert.equal(zeroRes.valid, false);
  assert.ok(zeroRes.errors.amount);

  // Impossible calendar date (Feb 30)
  const impossibleRes = validateTransactionInput(
    { date: '2026-02-30', type: 'expense', category: 'Travel', amount: 50, note: '' },
    TODAY
  );
  assert.equal(impossibleRes.valid, false);
  assert.ok(impossibleRes.errors.date);

  // Future date
  const futureRes = validateTransactionInput(
    { date: '2026-12-07', type: 'expense', category: 'Travel', amount: 50, note: '' },
    TODAY
  );
  assert.equal(futureRes.valid, false);
  assert.ok(futureRes.errors.date);
});

test('7, 8, 9, 10. Edit and delete transactions recalculate totals immediately', () => {
  let list: Transaction[] = [
    {
      id: 'tx-1',
      date: '2026-12-01',
      type: 'income',
      category: 'Pocket Money',
      amount: 2000,
      note: 'Allowance',
      createdAt: '2026-12-01T10:00:00Z',
      updatedAt: '2026-12-01T10:00:00Z',
    },
    {
      id: 'tx-2',
      date: '2026-12-02',
      type: 'expense',
      category: 'Food & Snacks',
      amount: 400,
      note: 'Snacks',
      createdAt: '2026-12-02T10:00:00Z',
      updatedAt: '2026-12-02T10:00:00Z',
    },
  ];

  let summary = calculateSummary(list);
  assert.equal(summary.totalIncome, 2000);
  assert.equal(summary.totalExpenses, 400);
  assert.equal(summary.balance, 1600);

  // Edit tx-2 amount from 400 to 650
  list = list.map((t) => (t.id === 'tx-2' ? { ...t, amount: 650 } : t));
  summary = calculateSummary(list);
  assert.equal(summary.totalExpenses, 650);
  assert.equal(summary.balance, 1350);

  // Delete tx-2
  list = list.filter((t) => t.id !== 'tx-2');
  summary = calculateSummary(list);
  assert.equal(summary.totalExpenses, 0);
  assert.equal(summary.balance, 2000);
  assert.equal(summary.transactionCount, 1);
});

test('11, 12, 13. Search, category filter, and date range filter work together', () => {
  const list: Transaction[] = [
    {
      id: '1',
      date: '2026-12-01',
      type: 'expense',
      category: 'Food & Snacks',
      amount: 120,
      note: 'Campus canteen samosa',
      createdAt: '2026-12-01T10:00:00Z',
      updatedAt: '2026-12-01T10:00:00Z',
    },
    {
      id: '2',
      date: '2026-12-04',
      type: 'expense',
      category: 'Travel',
      amount: 80,
      note: 'Metro card',
      createdAt: '2026-12-04T10:00:00Z',
      updatedAt: '2026-12-04T10:00:00Z',
    },
    {
      id: '3',
      date: '2026-12-06',
      type: 'expense',
      category: 'Food & Snacks',
      amount: 200,
      note: 'Pizza with friends',
      createdAt: '2026-12-06T10:00:00Z',
      updatedAt: '2026-12-06T10:00:00Z',
    },
  ];

  // Search by note
  const searchRes = filterTransactions(list, {
    search: 'samosa',
    type: 'all',
    category: 'all',
    startDate: '',
    endDate: '',
  });
  assert.equal(searchRes.length, 1);
  assert.equal(searchRes[0].id, '1');

  // Filter by category + date range
  const combinedRes = filterTransactions(list, {
    search: '',
    type: 'expense',
    category: 'Food & Snacks',
    startDate: '2026-12-03',
    endDate: '2026-12-06',
  });
  assert.equal(combinedRes.length, 1);
  assert.equal(combinedRes[0].id, '3');
});

test('14 & 15. Persist transactions, goals, and settings across reload and corrupted JSON recovery', () => {
  const store = setupMockWindowStorage();

  // First launch initializes demo data
  const initialLoad = loadAppData();
  assert.ok(initialLoad.transactions.length > 0);
  assert.ok(initialLoad.goals.length > 0);
  assert.equal(initialLoad.settings.isDemoData, true);

  // Save custom user transaction & reload
  const customTx: Transaction = {
    id: 'user-tx-1',
    date: TODAY,
    type: 'income',
    category: 'Pocket Money',
    amount: 3200,
    note: 'Persisted allowance',
    createdAt: '2026-12-06T12:00:00Z',
    updatedAt: '2026-12-06T12:00:00Z',
  };
  saveTransactions([customTx]);
  saveSettings({ ...initialLoad.settings, isDemoData: false, monthlyBudget: 1800 });

  // Simulate refresh / browser reopen by calling loadAppData again
  const reloaded = loadAppData();
  assert.equal(reloaded.transactions.length, 1);
  assert.equal(reloaded.transactions[0].note, 'Persisted allowance');
  assert.equal(reloaded.settings.isDemoData, false);
  assert.equal(reloaded.settings.monthlyBudget, 1800);

  // Corrupt JSON recovery
  store.set(STORAGE_KEYS.TRANSACTIONS, '{bad-json');
  const recovered = loadAppData();
  assert.deepEqual(recovered.transactions, []);
  assert.ok(recovered.storageWarning);
});

test('16, 17, 18, 19. Goal validation, daily savings math, completion, and overdue alert', () => {
  const validGoal = validateGoalInput({
    name: 'Graphing Calculator',
    targetAmount: 2000,
    targetDate: '2026-12-25',
  });
  assert.equal(validGoal.valid, true);

  const goal: SavingsGoal = {
    id: 'g-1',
    name: 'Graphing Calculator',
    targetAmount: 2000,
    targetDate: '2026-12-25', // 19 days after 2026-12-06 => 20 inclusive days
    createdAt: '2026-12-01T00:00:00Z',
    updatedAt: '2026-12-01T00:00:00Z',
  };

  // Prompt exact example: Target 2000, Balance 900 => Remaining 1100, 20 days => ₹55/day
  const progress = calculateGoalProgress(goal, 900, TODAY);
  assert.equal(progress.remainingAmount, 1100);
  assert.equal(progress.daysRemaining, 20);
  assert.equal(progress.dailySavingNeeded, 55);
  assert.equal(progress.percentageCompleted, 45);
  assert.equal(progress.isCompleted, false);
  assert.equal(progress.isOverdue, false);

  // Goal due today => minimum 1 inclusive day
  const dueTodayGoal: SavingsGoal = { ...goal, targetDate: TODAY };
  const dueTodayProgress = calculateGoalProgress(dueTodayGoal, 1500, TODAY);
  assert.equal(dueTodayProgress.daysRemaining, 1);
  assert.equal(dueTodayProgress.dailySavingNeeded, 500);

  // Goal completion (clamped at 100%)
  const completedProgress = calculateGoalProgress(goal, 2600, TODAY);
  assert.equal(completedProgress.isCompleted, true);
  assert.equal(completedProgress.percentageCompleted, 100);
  assert.equal(completedProgress.remainingAmount, 0);

  // Overdue goal
  const overdueGoal: SavingsGoal = { ...goal, targetDate: '2026-12-04' };
  const overdueProgress = calculateGoalProgress(overdueGoal, 900, TODAY);
  assert.equal(overdueProgress.isOverdue, true);
  assert.equal(overdueProgress.overdueDays, 2);

  const alerts = generateSmartAlerts(
    [
      {
        id: 't1',
        date: TODAY,
        type: 'income',
        category: 'Pocket Money',
        amount: 900,
        note: '',
        createdAt: TODAY,
        updatedAt: TODAY,
      },
    ],
    [overdueGoal],
    0,
    TODAY
  );
  assert.ok(alerts.some((a) => a.severity === 'danger' && a.title.includes('Overdue')));
});

test('20 & 21. Category percentage & Analytics series update cleanly', () => {
  const txs: Transaction[] = [
    {
      id: 'i0',
      date: '2026-11-28', // 8 days before Dec 6 -> outside 7-day "this_week" window
      type: 'income',
      category: 'Allowance',
      amount: 500,
      note: 'Prior week',
      createdAt: '2026-11-28T10:00:00Z',
      updatedAt: '2026-11-28T10:00:00Z',
    },
    {
      id: 'i1',
      date: '2026-12-01',
      type: 'income',
      category: 'Pocket Money',
      amount: 2000,
      note: '',
      createdAt: '2026-12-01T10:00:00Z',
      updatedAt: '2026-12-01T10:00:00Z',
    },
    {
      id: 'e1',
      date: '2026-12-05',
      type: 'expense',
      category: 'Food & Snacks',
      amount: 450,
      note: 'Snacks',
      createdAt: '2026-12-05T10:00:00Z',
      updatedAt: '2026-12-05T10:00:00Z',
    },
    {
      id: 'e2',
      date: '2026-12-06',
      type: 'expense',
      category: 'Travel',
      amount: 550,
      note: 'Bus pass',
      createdAt: '2026-12-06T10:00:00Z',
      updatedAt: '2026-12-06T10:00:00Z',
    },
  ];

  const breakdown = calculateCategoryBreakdown(txs, 'expense');
  const snacks = breakdown.find((b) => b.category === 'Food & Snacks');
  assert.equal(snacks?.percentage, 45);

  const weekAnalytics = getAnalyticsSeries(txs, 'this_week', TODAY);
  assert.equal(weekAnalytics.scopedCount, 3); // Dec 1, Dec 5, Dec 6 are within [Nov 30..Dec 6]; Nov 28 is excluded
  assert.equal(weekAnalytics.summary.totalExpenses, 1000);
  assert.equal(weekAnalytics.summary.totalIncome, 2000);

  const thirtyDayAnalytics = getAnalyticsSeries(txs, 'last_30_days', TODAY);
  assert.equal(thirtyDayAnalytics.scopedCount, 4);
  assert.equal(thirtyDayAnalytics.summary.totalIncome, 2500);
});

test('22. Monthly budget 70%, 90%, and exceeded warnings trigger accurately', () => {
  const makeExpense = (amount: number): Transaction[] => [
    {
      id: 'e1',
      date: '2026-12-03',
      type: 'expense',
      category: 'Shopping',
      amount,
      note: '',
      createdAt: '2026-12-03T10:00:00Z',
      updatedAt: '2026-12-03T10:00:00Z',
    },
  ];

  assert.equal(calculateBudgetStatus(makeExpense(600), 1000, TODAY).warningLevel, 'nominal');
  assert.equal(calculateBudgetStatus(makeExpense(750), 1000, TODAY).warningLevel, 'warning_70');
  assert.equal(calculateBudgetStatus(makeExpense(920), 1000, TODAY).warningLevel, 'critical_90');
  assert.equal(calculateBudgetStatus(makeExpense(1100), 1000, TODAY).warningLevel, 'exceeded');
});

test('23. No-spend streak counts consecutive days without expenses and ignores income', () => {
  const txs: Transaction[] = [
    {
      id: '1',
      date: '2026-12-01',
      type: 'income',
      category: 'Pocket Money',
      amount: 1000,
      note: '',
      createdAt: '2026-12-01T10:00:00Z',
      updatedAt: '2026-12-01T10:00:00Z',
    },
    {
      id: '2',
      date: '2026-12-04',
      type: 'expense',
      category: 'Travel',
      amount: 50,
      note: '',
      createdAt: '2026-12-04T10:00:00Z',
      updatedAt: '2026-12-04T10:00:00Z',
    },
    {
      id: '3',
      date: '2026-12-06',
      type: 'income',
      category: 'Gifts',
      amount: 200,
      note: 'Income today does not break streak',
      createdAt: '2026-12-06T10:00:00Z',
      updatedAt: '2026-12-06T10:00:00Z',
    },
  ];

  // Dec 1, 2, 3 = 3 days; Dec 4 expense = 0; Dec 5, 6 = 2 days
  const streak = calculateNoSpendStreak(txs, TODAY);
  assert.equal(streak.spentToday, false);
  assert.equal(streak.currentStreak, 2);
  assert.equal(streak.bestStreak, 3);

  // Adding an expense today resets currentStreak to 0
  const streakWithSpendToday = calculateNoSpendStreak(
    [
      ...txs,
      {
        id: '4',
        date: TODAY,
        type: 'expense',
        category: 'Food & Snacks',
        amount: 30,
        note: '',
        createdAt: TODAY,
        updatedAt: TODAY,
      },
    ],
    TODAY
  );
  assert.equal(streakWithSpendToday.spentToday, true);
  assert.equal(streakWithSpendToday.currentStreak, 0);
  assert.equal(streakWithSpendToday.bestStreak, 3);
});

test('24. Savings milestones unlock strictly at 25%, 50%, 75%, 100%', () => {
  const m20 = calculateMilestones(20);
  assert.equal(m20.filter((m) => m.achieved).length, 0);

  const m60 = calculateMilestones(60);
  assert.deepEqual(
    m60.map((m) => m.achieved),
    [true, true, false, false]
  );

  const m100 = calculateMilestones(100);
  assert.equal(m100.filter((m) => m.achieved).length, 4);
});

test('25. CSV export, JSON export, JSON import validation, Weekly Report, and Money Coach', () => {
  const txs: Transaction[] = [
    {
      id: 'tx-a',
      date: TODAY,
      type: 'expense',
      category: 'Food & Snacks',
      amount: 150,
      note: 'Coffee, sandwich',
      createdAt: '2026-12-06T10:00:00Z',
      updatedAt: '2026-12-06T10:00:00Z',
    },
  ];
  const goals: SavingsGoal[] = [
    {
      id: 'g-a',
      name: 'Headphones',
      targetAmount: 1500,
      targetDate: '2026-12-20',
      createdAt: '2026-12-01T10:00:00Z',
      updatedAt: '2026-12-01T10:00:00Z',
    },
  ];
  const settings = { theme: 'dark' as const, monthlyBudget: 1000, isDemoData: false, initialized: true };

  const csv = exportTransactionsToCSV(txs);
  assert.ok(csv.includes('Food & Snacks'));
  assert.ok(csv.includes('"Coffee, sandwich"'));

  const json = exportAllDataToJSON(txs, goals, settings);
  const validImport = validateImportedJSON(json);
  assert.equal(validImport.valid, true);
  assert.equal(validImport.data?.transactions.length, 1);
  assert.equal(validImport.data?.goals.length, 1);

  const invalidImport = validateImportedJSON('{"transactions":[{"id":""}],"goals":[]}');
  assert.equal(invalidImport.valid, false);

  const report = calculateWeeklyReport(txs, TODAY);
  assert.equal(report.totalExpenses, 150);
  assert.equal(report.topCategory, 'Food & Snacks');

  const coach = generateCoachInsights(txs, goals, 1000, TODAY);
  assert.ok(coach.length > 0);
  assert.ok(coach[0].actionTip.includes('in 30 days'));
});

test('26. Duplicate ID deduplication, negative balance clamping, zero expenses, and Coach category comparison', () => {
  const store = setupMockWindowStorage();
  const dupTx: Transaction = {
    id: 'dup-1',
    date: TODAY,
    type: 'expense',
    category: 'Food & Snacks',
    amount: 300,
    note: 'Snacks',
    createdAt: '2026-12-06T10:00:00Z',
    updatedAt: '2026-12-06T10:00:00Z',
  };
  const travelTx: Transaction = {
    id: 'tx-travel',
    date: TODAY,
    type: 'expense',
    category: 'Travel',
    amount: 100,
    note: 'Metro',
    createdAt: '2026-12-06T09:00:00Z',
    updatedAt: '2026-12-06T09:00:00Z',
  };

  saveSettings({ theme: 'light', monthlyBudget: 1000, isDemoData: false, initialized: true });
  store.set(STORAGE_KEYS.TRANSACTIONS, JSON.stringify([dupTx, dupTx, travelTx]));
  saveGoals([]);

  const loaded = loadAppData();
  assert.equal(loaded.transactions.length, 2);

  // Zero-expense category breakdown safety
  assert.deepEqual(calculateCategoryBreakdown([], 'expense'), []);

  // Negative balance clamps goal progress to 0%
  const goal: SavingsGoal = {
    id: 'g-neg',
    name: 'Tablet',
    targetAmount: 5000,
    targetDate: '2026-12-20',
    createdAt: TODAY,
    updatedAt: TODAY,
  };
  const negProgress = calculateGoalProgress(goal, -400, TODAY);
  assert.equal(negProgress.percentageCompleted, 0);
  assert.equal(negProgress.remainingAmount, 5400);

  // Coach compares top category against second category
  const coach = generateCoachInsights(loaded.transactions, [goal], 1000, TODAY);
  assert.ok(coach[0].summary.includes('higher than your Travel spending'));
});

test('27. QA regressions: coach active goal & steady week, singular overdue day, whitespace amounts, import dedup, CSV escaping', () => {
  // Whitespace-only amounts return "required" rather than "greater than zero"
  const wsTx = validateTransactionInput(
    { date: TODAY, type: 'expense', category: 'Travel', amount: '   ', note: '' },
    TODAY
  );
  assert.equal(wsTx.valid, false);
  assert.ok(wsTx.errors.amount?.toLowerCase().includes('required'));

  const wsGoal = validateGoalInput({
    name: 'Desk',
    targetAmount: '   ',
    targetDate: '2026-12-20',
  });
  assert.equal(wsGoal.valid, false);
  assert.ok(wsGoal.errors.targetAmount?.toLowerCase().includes('required'));

  // Coach picks first incomplete goal (skipping completed goal 1), singular "1 day" overdue, and steady 0% week
  const txs: Transaction[] = [
    {
      id: 'inc-1',
      date: '2026-11-25',
      type: 'income',
      category: 'Pocket Money',
      amount: 2000,
      note: '',
      createdAt: '2026-11-25T10:00:00Z',
      updatedAt: '2026-11-25T10:00:00Z',
    },
    {
      id: 'exp-prev',
      date: '2026-11-28', // previous 7-day window (Nov 23..Nov 29)
      type: 'expense',
      category: 'Food & Snacks',
      amount: 300,
      note: '',
      createdAt: '2026-11-28T10:00:00Z',
      updatedAt: '2026-11-28T10:00:00Z',
    },
    {
      id: 'exp-curr',
      date: '2026-12-05', // current 7-day window (Nov 30..Dec 6)
      type: 'expense',
      category: 'Food & Snacks',
      amount: 300,
      note: '',
      createdAt: '2026-12-05T10:00:00Z',
      updatedAt: '2026-12-05T10:00:00Z',
    },
  ];
  // Balance = 1400; goal 1 (1000) is completed; goal 2 (2000) is overdue by 1 day (2026-12-05 vs 2026-12-06)
  const completedGoal: SavingsGoal = {
    id: 'g-done',
    name: 'Mouse',
    targetAmount: 1000,
    targetDate: '2026-12-10',
    createdAt: '2026-11-20T00:00:00Z',
    updatedAt: '2026-11-20T00:00:00Z',
  };
  const overdueOneDayGoal: SavingsGoal = {
    id: 'g-next',
    name: 'Keyboard',
    targetAmount: 2000,
    targetDate: '2026-12-05',
    createdAt: '2026-11-20T00:00:00Z',
    updatedAt: '2026-11-20T00:00:00Z',
  };

  const insights = generateCoachInsights(txs, [completedGoal, overdueOneDayGoal], 1000, TODAY);
  const goalCard = insights.find((i) => i.id === 'coach-goal-pace');
  assert.ok(goalCard);
  assert.ok(goalCard.summary.includes('"Keyboard"'));
  assert.ok(goalCard.summary.includes('1 day past'));
  assert.ok(!goalCard.summary.includes('1 days'));

  const trendCard = insights.find((i) => i.id === 'coach-weekly-trend');
  assert.ok(trendCard);
  assert.equal(trendCard.metricLabel, '0% change');
  assert.equal(trendCard.tone, 'info');
  assert.ok(!trendCard.summary.includes('lower'));

  // Duplicate IDs deduplicated on loadAppData (goals) and validateImportedJSON (transactions & goals)
  const store = setupMockWindowStorage();
  saveSettings({ theme: 'light', monthlyBudget: 1000, isDemoData: false, initialized: true });
  store.set(STORAGE_KEYS.TRANSACTIONS, JSON.stringify([txs[0], txs[0]]));
  store.set(STORAGE_KEYS.GOALS, JSON.stringify([completedGoal, completedGoal, overdueOneDayGoal]));
  const loaded = loadAppData();
  assert.equal(loaded.transactions.length, 1);
  assert.equal(loaded.goals.length, 2);

  const imported = validateImportedJSON(
    JSON.stringify({
      transactions: [txs[0], txs[0], txs[1]],
      goals: [completedGoal, completedGoal],
      settings: { theme: 'light', monthlyBudget: 1000 },
    })
  );
  assert.equal(imported.valid, true);
  assert.equal(imported.data?.transactions.length, 2);
  assert.equal(imported.data?.goals.length, 1);

  // CSV formula neutralization on strings while preserving numeric values and regular quoting
  assert.equal(escapeCSVCell('=SUM(A1)'), "'=SUM(A1)");
  assert.equal(escapeCSVCell('+1+2'), "'+1+2");
  assert.equal(escapeCSVCell('-cmd'), "'-cmd");
  assert.equal(escapeCSVCell('@host'), "'@host");
  assert.equal(escapeCSVCell('=1+1,"hi"'), `"'=1+1,""hi"""`);
  assert.equal(escapeCSVCell(-50), '-50');
  assert.equal(escapeCSVCell(150), '150');
  assert.equal(escapeCSVCell('Coffee, sandwich'), '"Coffee, sandwich"');
});


