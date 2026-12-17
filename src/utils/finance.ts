import { differenceInCalendarDays, eachDayOfInterval, format, startOfMonth } from 'date-fns';
import {
  AnalyticsPeriod,
  BudgetStatus,
  CategoryBreakdownItem,
  CoachSuggestion,
  EXPENSE_CATEGORIES,
  FinancialSummary,
  GoalProgressInfo,
  INCOME_CATEGORIES,
  NoSpendStreak,
  SavingsGoal,
  SavingsGoalInput,
  SavingsMilestone,
  SmartAlert,
  Transaction,
  TransactionFilters,
  TransactionInput,
  WeeklyReport,
} from '../types/finance';
import { formatINR } from './currency';
import {
  getDaysAgoISO,
  getGoalDayMetrics,
  getTodayISO,
  isFutureISODate,
  isValidISODate,
  parseISODateSafe,
} from './dateUtils';

export interface TransactionValidationResult {
  valid: boolean;
  errors: Partial<Record<'date' | 'type' | 'category' | 'amount' | 'note', string>>;
  parsedAmount?: number;
}

export interface GoalValidationResult {
  valid: boolean;
  errors: Partial<Record<'name' | 'targetAmount' | 'targetDate', string>>;
  parsedTargetAmount?: number;
}

/**
 * Validates F1 transaction inputs strictly.
 */
export function validateTransactionInput(
  input: TransactionInput,
  todayISO: string = getTodayISO()
): TransactionValidationResult {
  const errors: TransactionValidationResult['errors'] = {};

  if (!input.date || !input.date.trim()) {
    errors.date = 'Date is required.';
  } else if (!isValidISODate(input.date)) {
    errors.date = 'Please enter a valid calendar date (YYYY-MM-DD).';
  } else if (isFutureISODate(input.date, todayISO)) {
    errors.date = 'Future dates are not allowed.';
  }

  if (input.type !== 'income' && input.type !== 'expense') {
    errors.type = 'Transaction type must be Money In or Money Out.';
  }

  const trimmedCategory = (input.category ?? '').trim();
  if (!trimmedCategory) {
    errors.category = 'Please select a category.';
  } else {
    const allowed: readonly string[] =
      input.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    if (!allowed.includes(trimmedCategory)) {
      errors.category = 'Please choose a valid category for this transaction type.';
    }
  }

  const amountText =
    input.amount === null || input.amount === undefined ? '' : String(input.amount).trim();
  const rawAmount = typeof input.amount === 'number' ? input.amount : Number(amountText);

  if (amountText === '') {
    errors.amount = 'Amount is required.';
  } else if (!Number.isFinite(rawAmount) || Number.isNaN(rawAmount)) {
    errors.amount = 'Amount must be a valid number.';
  } else if (rawAmount <= 0) {
    errors.amount = 'Amount must be greater than zero.';
  } else if (rawAmount > 10_000_000) {
    errors.amount = 'Amount exceeds the ₹1,00,00,000 pocket money limit.';
  }

  if (input.note && input.note.length > 160) {
    errors.note = 'Note must be 160 characters or fewer.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    parsedAmount:
      Object.keys(errors).length === 0 ? Math.round(rawAmount * 100) / 100 : undefined,
  };
}

/**
 * Validates F5 savings goal inputs.
 */
export function validateGoalInput(input: SavingsGoalInput): GoalValidationResult {
  const errors: GoalValidationResult['errors'] = {};

  const trimmedName = (input.name ?? '').trim();
  if (!trimmedName) {
    errors.name = 'Goal name is required.';
  } else if (trimmedName.length > 60) {
    errors.name = 'Goal name must be 60 characters or fewer.';
  }

  const targetText =
    input.targetAmount === null || input.targetAmount === undefined
      ? ''
      : String(input.targetAmount).trim();
  const rawTarget =
    typeof input.targetAmount === 'number' ? input.targetAmount : Number(targetText);

  if (targetText === '') {
    errors.targetAmount = 'Target amount is required.';
  } else if (!Number.isFinite(rawTarget) || Number.isNaN(rawTarget)) {
    errors.targetAmount = 'Target amount must be a valid number.';
  } else if (rawTarget <= 0) {
    errors.targetAmount = 'Target amount must be greater than zero.';
  } else if (rawTarget > 50_000_000) {
    errors.targetAmount = 'Target amount is too large.';
  }

  if (!input.targetDate || !input.targetDate.trim()) {
    errors.targetDate = 'Target date is required.';
  } else if (!isValidISODate(input.targetDate)) {
    errors.targetDate = 'Please enter a valid target date (YYYY-MM-DD).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    parsedTargetAmount:
      Object.keys(errors).length === 0 ? Math.round(rawTarget * 100) / 100 : undefined,
  };
}

/**
 * Sorts transactions newest-first by date, then createdAt timestamp.
 */
export function sortTransactionsNewestFirst(transactions: Transaction[]): Transaction[] {
  return [...transactions].sort((a, b) => {
    if (a.date !== b.date) {
      return b.date.localeCompare(a.date);
    }
    return b.createdAt.localeCompare(a.createdAt);
  });
}

/**
 * Calculates total income, total expenses, balance, and transaction count.
 */
export function calculateSummary(transactions: Transaction[]): FinancialSummary {
  let totalIncome = 0;
  let totalExpenses = 0;

  for (const tx of transactions) {
    if (!Number.isFinite(tx.amount) || tx.amount <= 0) continue;
    if (tx.type === 'income') {
      totalIncome += tx.amount;
    } else if (tx.type === 'expense') {
      totalExpenses += tx.amount;
    }
  }

  const roundedIncome = Math.round(totalIncome * 100) / 100;
  const roundedExpenses = Math.round(totalExpenses * 100) / 100;

  return {
    totalIncome: roundedIncome,
    totalExpenses: roundedExpenses,
    balance: Math.round((roundedIncome - roundedExpenses) * 100) / 100,
    transactionCount: transactions.length,
  };
}

/**
 * Calculates spending (or income) breakdown by category with percentages.
 */
export function calculateCategoryBreakdown(
  transactions: Transaction[],
  type: 'expense' | 'income' = 'expense'
): CategoryBreakdownItem[] {
  const filtered = transactions.filter((t) => t.type === type);
  const total = filtered.reduce((acc, t) => acc + t.amount, 0);
  const map = new Map<string, { amount: number; count: number }>();

  for (const tx of filtered) {
    const existing = map.get(tx.category) ?? { amount: 0, count: 0 };
    map.set(tx.category, {
      amount: existing.amount + tx.amount,
      count: existing.count + 1,
    });
  }

  return Array.from(map.entries())
    .map(([category, data]) => ({
      category,
      amount: Math.round(data.amount * 100) / 100,
      percentage: total > 0 ? Math.round((data.amount / total) * 1000) / 10 : 0,
      count: data.count,
    }))
    .sort((a, b) => b.amount - a.amount);
}

/**
 * Filters transactions using combined search, type, category, and date range.
 */
export function filterTransactions(
  transactions: Transaction[],
  filters: TransactionFilters
): Transaction[] {
  const searchLower = filters.search.trim().toLowerCase();

  const filtered = transactions.filter((tx) => {
    if (filters.type !== 'all' && tx.type !== filters.type) {
      return false;
    }
    if (filters.category !== 'all' && tx.category !== filters.category) {
      return false;
    }
    if (filters.startDate && isValidISODate(filters.startDate) && tx.date < filters.startDate) {
      return false;
    }
    if (filters.endDate && isValidISODate(filters.endDate) && tx.date > filters.endDate) {
      return false;
    }
    if (searchLower) {
      const noteMatch = tx.note.toLowerCase().includes(searchLower);
      const categoryMatch = tx.category.toLowerCase().includes(searchLower);
      if (!noteMatch && !categoryMatch) return false;
    }
    return true;
  });

  return sortTransactionsNewestFirst(filtered);
}

/**
 * Calculates savings goal progress, remaining amount, clamped 0-100%, and daily saving requirement.
 */
export function calculateGoalProgress(
  goal: SavingsGoal,
  currentBalance: number,
  todayISO: string = getTodayISO()
): GoalProgressInfo {
  const targetAmount = Math.max(0, goal.targetAmount);
  const remainingAmount = Math.max(0, Math.round((targetAmount - currentBalance) * 100) / 100);
  const rawPct = targetAmount > 0 ? (currentBalance / targetAmount) * 100 : 0;
  const percentageCompleted = Math.min(100, Math.max(0, Math.round(rawPct * 10) / 10));
  const isCompleted = targetAmount > 0 && currentBalance >= targetAmount;

  const { isOverdue, daysRemaining, overdueDays } = getGoalDayMetrics(goal.targetDate, todayISO);

  const dailySavingNeeded =
    !isCompleted && !isOverdue && remainingAmount > 0
      ? Math.ceil(remainingAmount / daysRemaining)
      : 0;

  return {
    goal,
    targetAmount,
    currentBalance,
    remainingAmount,
    percentageCompleted,
    daysRemaining,
    dailySavingNeeded,
    isCompleted,
    isOverdue: !isCompleted && isOverdue,
    overdueDays: !isCompleted ? overdueDays : 0,
  };
}

/**
 * Calculates monthly budget consumption for the current calendar month.
 */
export function calculateBudgetStatus(
  transactions: Transaction[],
  monthlyBudget: number,
  todayISO: string = getTodayISO()
): BudgetStatus {
  const refDate = parseISODateSafe(todayISO) ?? new Date();
  const monthPrefix = format(startOfMonth(refDate), 'yyyy-MM');

  const currentMonthlyExpenses = transactions
    .filter((tx) => tx.type === 'expense' && tx.date.startsWith(monthPrefix))
    .reduce((sum, tx) => sum + tx.amount, 0);

  const roundedExpenses = Math.round(currentMonthlyExpenses * 100) / 100;

  if (!Number.isFinite(monthlyBudget) || monthlyBudget <= 0) {
    return {
      monthlyBudget: 0,
      currentMonthlyExpenses: roundedExpenses,
      remainingBudget: 0,
      percentageConsumed: 0,
      warningLevel: 'unset',
    };
  }

  const remainingBudget = Math.round((monthlyBudget - roundedExpenses) * 100) / 100;
  const percentageConsumed = Math.round((roundedExpenses / monthlyBudget) * 1000) / 10;

  let warningLevel: BudgetStatus['warningLevel'] = 'nominal';
  if (percentageConsumed > 100) {
    warningLevel = 'exceeded';
  } else if (percentageConsumed >= 90) {
    warningLevel = 'critical_90';
  } else if (percentageConsumed >= 70) {
    warningLevel = 'warning_70';
  }

  return {
    monthlyBudget,
    currentMonthlyExpenses: roundedExpenses,
    remainingBudget,
    percentageConsumed,
    warningLevel,
  };
}

/**
 * Calculates consecutive calendar days without expense transactions ending today,
 * plus the best historical streak across the recorded activity window.
 */
export function calculateNoSpendStreak(
  transactions: Transaction[],
  todayISO: string = getTodayISO()
): NoSpendStreak {
  if (transactions.length === 0) {
    return { currentStreak: 0, bestStreak: 0, spentToday: false };
  }

  const todayDate = parseISODateSafe(todayISO) ?? new Date();
  const expenseDates = new Set<string>();
  let earliestISO = todayISO;

  for (const tx of transactions) {
    if (!isValidISODate(tx.date) || tx.date > todayISO) continue;
    if (tx.date < earliestISO) {
      earliestISO = tx.date;
    }
    if (tx.type === 'expense') {
      expenseDates.add(tx.date);
    }
  }

  const spentToday = expenseDates.has(todayISO);
  const startDate = parseISODateSafe(earliestISO) ?? todayDate;
  const allDays = eachDayOfInterval({ start: startDate, end: todayDate });

  let running = 0;
  let bestStreak = 0;

  for (const day of allDays) {
    const dayISO = format(day, 'yyyy-MM-dd');
    if (expenseDates.has(dayISO)) {
      running = 0;
    } else {
      running += 1;
      if (running > bestStreak) {
        bestStreak = running;
      }
    }
  }

  const currentStreak = spentToday ? 0 : running;

  return {
    currentStreak,
    bestStreak,
    spentToday,
  };
}

/**
 * Computes savings milestone badges (25%, 50%, 75%, 100%) from actual goal progress.
 */
export function calculateMilestones(percentageCompleted: number): SavingsMilestone[] {
  const clamped = Math.min(100, Math.max(0, percentageCompleted));

  return [
    {
      threshold: 25,
      title: 'Quarter Climber',
      description: 'Reached 25% of your active savings goal.',
      achieved: clamped >= 25,
    },
    {
      threshold: 50,
      title: 'Halfway Hero',
      description: 'Crossed the 50% milestone toward your target.',
      achieved: clamped >= 50,
    },
    {
      threshold: 75,
      title: 'Momentum Builder',
      description: 'Saved 75% of your goal — the finish line is near.',
      achieved: clamped >= 75,
    },
    {
      threshold: 100,
      title: 'Goal Achiever',
      description: '100% funded! You hit your savings target.',
      achieved: clamped >= 100,
    },
  ];
}

/**
 * Calculates the 7-calendar-day report (today + 6 previous days).
 */
export function calculateWeeklyReport(
  transactions: Transaction[],
  todayISO: string = getTodayISO()
): WeeklyReport {
  const startDate = getDaysAgoISO(6, todayISO);
  const endDate = todayISO;

  const weekTx = transactions.filter((tx) => tx.date >= startDate && tx.date <= endDate);
  const summary = calculateSummary(weekTx);
  const breakdown = calculateCategoryBreakdown(weekTx, 'expense');
  const top = breakdown[0];

  return {
    startDate,
    endDate,
    totalIncome: summary.totalIncome,
    totalExpenses: summary.totalExpenses,
    netChange: Math.round((summary.totalIncome - summary.totalExpenses) * 100) / 100,
    topCategory: top ? top.category : null,
    topCategoryAmount: top ? top.amount : 0,
    transactionCount: weekTx.length,
  };
}

/**
 * Filters transactions for Analytics period options.
 * "this_week" = today and 6 previous calendar days (7 days total).
 */
export function filterTransactionsByPeriod(
  transactions: Transaction[],
  period: AnalyticsPeriod,
  todayISO: string = getTodayISO()
): Transaction[] {
  if (period === 'all_time') return transactions;

  let startISO = todayISO;
  if (period === 'this_week') {
    startISO = getDaysAgoISO(6, todayISO);
  } else if (period === 'this_month') {
    const ref = parseISODateSafe(todayISO) ?? new Date();
    startISO = format(startOfMonth(ref), 'yyyy-MM-dd');
  } else if (period === 'last_30_days') {
    startISO = getDaysAgoISO(29, todayISO);
  }

  return transactions.filter((tx) => tx.date >= startISO && tx.date <= todayISO);
}

/**
 * Builds Recharts series for Donut (category), Bar (income vs expense), and Line (balance trend).
 */
export function getAnalyticsSeries(
  transactions: Transaction[],
  period: AnalyticsPeriod,
  todayISO: string = getTodayISO()
) {
  const scoped = filterTransactionsByPeriod(transactions, period, todayISO);
  const categoryBreakdown = calculateCategoryBreakdown(scoped, 'expense');
  const summary = calculateSummary(scoped);

  // Build daily or chronological cashflow points
  const chronological = [...scoped].sort((a, b) => a.date.localeCompare(b.date));
  const dateMap = new Map<string, { income: number; expense: number }>();

  for (const tx of chronological) {
    const entry = dateMap.get(tx.date) ?? { income: 0, expense: 0 };
    if (tx.type === 'income') entry.income += tx.amount;
    else entry.expense += tx.amount;
    dateMap.set(tx.date, entry);
  }

  // Compute running balance across the scoped period (anchored to prior balance for accuracy)
  const priorBalance =
    period === 'all_time'
      ? 0
      : calculateSummary(
          transactions.filter((tx) => {
            const start =
              period === 'this_week'
                ? getDaysAgoISO(6, todayISO)
                : period === 'last_30_days'
                  ? getDaysAgoISO(29, todayISO)
                  : format(startOfMonth(parseISODateSafe(todayISO) ?? new Date()), 'yyyy-MM-dd');
            return tx.date < start;
          })
        ).balance;

  let runningBalance = priorBalance;
  const sortedDates = Array.from(dateMap.keys()).sort();

  const barAndTrendData = sortedDates.map((dateISO) => {
    const day = dateMap.get(dateISO)!;
    runningBalance = Math.round((runningBalance + day.income - day.expense) * 100) / 100;
    const parsed = parseISODateSafe(dateISO);
    return {
      date: dateISO,
      label: parsed ? format(parsed, 'dd MMM') : dateISO,
      income: Math.round(day.income * 100) / 100,
      expense: Math.round(day.expense * 100) / 100,
      balance: runningBalance,
    };
  });

  return {
    scopedCount: scoped.length,
    summary,
    categoryBreakdown,
    barAndTrendData,
  };
}

/**
 * Generates F6 Smart Alerts dynamically from live transactions, goals, and monthly budget.
 */
export function generateSmartAlerts(
  transactions: Transaction[],
  goals: SavingsGoal[],
  monthlyBudget: number,
  todayISO: string = getTodayISO()
): SmartAlert[] {
  const alerts: SmartAlert[] = [];
  const summary = calculateSummary(transactions);

  // Alert 1: Daily savings requirement (for primary active goal)
  if (goals.length > 0) {
    const progressList = goals.map((g) => calculateGoalProgress(g, summary.balance, todayISO));
    const primaryGoal =
      progressList.find((p) => !p.isCompleted) ?? progressList[0];

    if (primaryGoal.isCompleted) {
      alerts.push({
        id: 'alert-goal-status',
        title: `Goal Completed: ${primaryGoal.goal.name}`,
        message: `Your current balance of ${formatINR(summary.balance)} has reached your ${formatINR(primaryGoal.targetAmount)} target!`,
        severity: 'success',
        category: 'goal',
      });
    } else if (primaryGoal.isOverdue) {
      alerts.push({
        id: 'alert-goal-status',
        title: `Goal Overdue: ${primaryGoal.goal.name}`,
        message: `Your target date passed ${primaryGoal.overdueDays} ${primaryGoal.overdueDays === 1 ? 'day' : 'days'} ago. ${formatINR(primaryGoal.remainingAmount)} is still needed.`,
        severity: 'danger',
        category: 'goal',
      });
    } else {
      alerts.push({
        id: 'alert-goal-status',
        title: `Daily Savings Target — ${primaryGoal.goal.name}`,
        message: `Save ${formatINR(primaryGoal.dailySavingNeeded)} a day to reach your goal in ${primaryGoal.daysRemaining} ${primaryGoal.daysRemaining === 1 ? 'day' : 'days'}.`,
        severity: 'info',
        category: 'goal',
      });
    }

    // Optional progress insight
    if (!primaryGoal.isCompleted && primaryGoal.percentageCompleted >= 25) {
      alerts.push({
        id: 'alert-goal-progress',
        title: 'Goal Momentum',
        message: `You have made strong progress and reached ${Math.round(primaryGoal.percentageCompleted)}% toward "${primaryGoal.goal.name}".`,
        severity: 'success',
        category: 'goal',
      });
    }
  } else {
    alerts.push({
      id: 'alert-goal-empty',
      title: 'Set a Savings Goal',
      message: 'Create a savings goal to unlock daily saving targets and milestone badges.',
      severity: 'info',
      category: 'goal',
    });
  }

  // Alert 2: Spending category percentage
  const expenseBreakdown = calculateCategoryBreakdown(transactions, 'expense');
  if (expenseBreakdown.length > 0) {
    const top = expenseBreakdown[0];
    const pctRounded = Math.round(top.percentage);
    const verb =
      top.category === 'Food & Snacks' || top.category === 'Books & Education' ? 'are' : 'is';
    alerts.push({
      id: 'alert-top-spending',
      title: 'Top Spending Category',
      message: `${top.category} ${verb} ${pctRounded}% of your spending (${formatINR(top.amount)}).`,
      severity: pctRounded >= 45 ? 'warning' : 'info',
      category: 'spending',
    });
  }

  // Alert 3a: Monthly Budget Warning (70%, 90%, Exceeded)
  const budgetStatus = calculateBudgetStatus(transactions, monthlyBudget, todayISO);
  if (budgetStatus.warningLevel === 'exceeded') {
    alerts.push({
      id: 'alert-budget',
      title: 'Monthly Budget Exceeded',
      message: `You have spent ${formatINR(budgetStatus.currentMonthlyExpenses)} against your ${formatINR(budgetStatus.monthlyBudget)} budget (${Math.round(budgetStatus.percentageConsumed)}%).`,
      severity: 'danger',
      category: 'budget',
    });
  } else if (budgetStatus.warningLevel === 'critical_90') {
    alerts.push({
      id: 'alert-budget',
      title: 'Budget Nearly Exhausted',
      message: `You have used ${Math.round(budgetStatus.percentageConsumed)}% of your monthly budget. Only ${formatINR(budgetStatus.remainingBudget)} remains.`,
      severity: 'danger',
      category: 'budget',
    });
  } else if (budgetStatus.warningLevel === 'warning_70') {
    alerts.push({
      id: 'alert-budget',
      title: 'Approaching Monthly Budget',
      message: `You have consumed ${Math.round(budgetStatus.percentageConsumed)}% of your ${formatINR(budgetStatus.monthlyBudget)} monthly budget.`,
      severity: 'warning',
      category: 'budget',
    });
  }

  // Alert 3b: Weekly spending increase check
  const currentWeekStart = getDaysAgoISO(6, todayISO);
  const prevWeekStart = getDaysAgoISO(13, todayISO);
  const prevWeekEnd = getDaysAgoISO(7, todayISO);

  const thisWeekSpent = transactions
    .filter((t) => t.type === 'expense' && t.date >= currentWeekStart && t.date <= todayISO)
    .reduce((s, t) => s + t.amount, 0);

  const prevWeekSpent = transactions
    .filter((t) => t.type === 'expense' && t.date >= prevWeekStart && t.date <= prevWeekEnd)
    .reduce((s, t) => s + t.amount, 0);

  if (prevWeekSpent > 0 && thisWeekSpent > prevWeekSpent * 1.1) {
    const increasePct = Math.round(((thisWeekSpent - prevWeekSpent) / prevWeekSpent) * 100);
    alerts.push({
      id: 'alert-weekly-trend',
      title: 'Weekly Spending Increased',
      message: `Your spending this week (${formatINR(thisWeekSpent)}) is up ${increasePct}% compared to last week (${formatINR(prevWeekSpent)}).`,
      severity: 'warning',
      category: 'trend',
    });
  }

  // Alert 3c: Inactivity alert
  if (transactions.length > 0) {
    const newest = sortTransactionsNewestFirst(transactions)[0];
    const newestDate = parseISODateSafe(newest.date);
    const todayDate = parseISODateSafe(todayISO);
    if (newestDate && todayDate) {
      const gap = differenceInCalendarDays(todayDate, newestDate);
      if (gap >= 3) {
        alerts.push({
          id: 'alert-inactivity',
          title: 'Inactivity Reminder',
          message: `No transaction activity recorded for the past ${gap} days. Log pocket money or expenses to keep insights accurate.`,
          severity: 'info',
          category: 'activity',
        });
      }
    }
  }

  return alerts;
}

/**
 * Generates deterministic, rule-based Money Coach suggestions from real saved records.
 * Never calls an external AI API and never fabricates transaction figures.
 */
export function generateCoachInsights(
  transactions: Transaction[],
  goals: SavingsGoal[],
  monthlyBudget: number,
  todayISO: string = getTodayISO()
): CoachSuggestion[] {
  const suggestions: CoachSuggestion[] = [];

  if (transactions.length === 0) {
    return [
      {
        id: 'coach-empty',
        title: 'Start Logging to Unlock Coaching',
        summary: 'You currently have no saved transactions on record.',
        actionTip:
          'Add your latest pocket money and daily snacks or travel expenses so the rule-based coach can analyze your real cashflow.',
        tone: 'info',
      },
    ];
  }

  const summary = calculateSummary(transactions);
  const breakdown = calculateCategoryBreakdown(transactions, 'expense');
  const budget = calculateBudgetStatus(transactions, monthlyBudget, todayISO);
  const weekly = calculateWeeklyReport(transactions, todayISO);

  // 1. Top expense category, comparison & 30-day daily reduction savings simulation
  if (breakdown.length > 0) {
    const top = breakdown[0];
    const second = breakdown[1];
    const potentialSave20 = Math.round(top.amount * 0.2);
    const dailyCut = Math.max(10, Math.round((top.amount / 30) * 0.25 / 5) * 5);
    const thirtyDaySave = dailyCut * 30;

    const comparisonSentence = second
      ? ` Your ${top.category} spending (${formatINR(top.amount)}) is higher than your ${second.category} spending (${formatINR(second.amount)}).`
      : '';

    suggestions.push({
      id: 'coach-top-category',
      title: `Trim ${top.category} Spending`,
      summary: `${top.category} is your highest expense at ${formatINR(top.amount)} (${Math.round(top.percentage)}% of spending across ${top.count} ${top.count === 1 ? 'entry' : 'entries'}).${comparisonSentence}`,
      actionTip: `Cutting ${top.category} by 20% saves ${formatINR(potentialSave20)} on your current ledger, and reducing by ${formatINR(dailyCut)} per day could save ${formatINR(thirtyDaySave)} in 30 days.`,
      metricLabel: `${formatINR(thirtyDaySave)} / 30d`,
      tone: top.percentage >= 40 ? 'warning' : 'info',
    });
  }

  // 2. Goal pace check
  if (goals.length > 0) {
    const progressList = goals.map((g) => calculateGoalProgress(g, summary.balance, todayISO));
    const primary = progressList.find((p) => !p.isCompleted) ?? progressList[0];
    if (primary.isCompleted) {
      suggestions.push({
        id: 'coach-goal-pace',
        title: 'Goal Funded — Plan Next Milestone',
        summary: `Your balance (${formatINR(summary.balance)}) covers 100% of "${primary.goal.name}".`,
        actionTip: 'Consider creating a stretch goal or locking these funds away from discretionary spending.',
        metricLabel: '100% achieved',
        tone: 'success',
      });
    } else if (primary.isOverdue) {
      suggestions.push({
        id: 'coach-goal-pace',
        title: 'Update Overdue Goal Timeline',
        summary: `"${primary.goal.name}" is ${primary.overdueDays} ${primary.overdueDays === 1 ? 'day' : 'days'} past its target date with ${formatINR(primary.remainingAmount)} left.`,
        actionTip: 'Extend the target date in Savings Goals so your daily savings target stays realistic and motivating.',
        metricLabel: `${formatINR(primary.remainingAmount)} remaining`,
        tone: 'danger',
      });
    } else {
      const avgDailyIncome =
        summary.totalIncome > 0 && weekly.totalIncome > 0
          ? weekly.totalIncome / 7
          : summary.balance / Math.max(1, primary.daysRemaining);
      const paceLabel =
        primary.dailySavingNeeded <= Math.max(50, avgDailyIncome)
          ? 'Manageable daily pace'
          : 'Ambitious daily pace';
      suggestions.push({
        id: 'coach-goal-pace',
        title: `Goal Pace: ${paceLabel}`,
        summary: `You need ${formatINR(primary.dailySavingNeeded)}/day over the next ${primary.daysRemaining} ${primary.daysRemaining === 1 ? 'day' : 'days'} to reach "${primary.goal.name}".`,
        actionTip:
          primary.dailySavingNeeded > 150
            ? 'Pause non-essential Shopping and Entertainment for a week to accelerate your balance.'
            : 'Keep logging every expense and aim for 2–3 no-spend days this week to stay ahead.',
        metricLabel: `${formatINR(primary.dailySavingNeeded)}/day`,
        tone: primary.percentageCompleted >= 50 ? 'success' : 'info',
      });
    }
  }

  // 3. Weekly spending trend comparison
  const prevWeekStart = getDaysAgoISO(13, todayISO);
  const prevWeekEnd = getDaysAgoISO(7, todayISO);
  const prevWeekExpenses = transactions
    .filter((t) => t.type === 'expense' && t.date >= prevWeekStart && t.date <= prevWeekEnd)
    .reduce((sum, t) => sum + t.amount, 0);

  if (prevWeekExpenses > 0) {
    const diff = Math.round((weekly.totalExpenses - prevWeekExpenses) * 100) / 100;
    const pct = Math.round((Math.abs(diff) / prevWeekExpenses) * 100);
    if (diff > 0) {
      suggestions.push({
        id: 'coach-weekly-trend',
        title: 'Weekly Outflow Trending Up',
        summary: `You spent ${formatINR(weekly.totalExpenses)} in the last 7 days vs ${formatINR(prevWeekExpenses)} the week before (+${pct}%).`,
        actionTip: weekly.topCategory
          ? `Check your ${weekly.topCategory} receipts from this week before making new discretionary purchases.`
          : 'Try setting a 2-day no-spend challenge to bring weekly spending back down.',
        metricLabel: `+${pct}% vs prior week`,
        tone: 'warning',
      });
    } else if (diff === 0) {
      suggestions.push({
        id: 'coach-weekly-trend',
        title: 'Weekly Spending Held Steady',
        summary: `Your 7-day spending (${formatINR(weekly.totalExpenses)}) matched the previous week (${formatINR(prevWeekExpenses)}).`,
        actionTip: 'Keep tracking small daily expenses and pick one category to trim slightly next week.',
        metricLabel: '0% change',
        tone: 'info',
      });
    } else {
      suggestions.push({
        id: 'coach-weekly-trend',
        title: 'Weekly Spending Discipline Improved',
        summary: `Your 7-day spending (${formatINR(weekly.totalExpenses)}) is ${pct}% lower than the previous week (${formatINR(prevWeekExpenses)}).`,
        actionTip: 'Move the unspent difference mentally toward your active savings goal.',
        metricLabel: `-${pct}% vs prior week`,
        tone: 'success',
      });
    }
  }

  // 4. Budget advice
  if (budget.monthlyBudget > 0) {
    if (budget.warningLevel === 'exceeded') {
      suggestions.push({
        id: 'coach-budget',
        title: 'Recover From Budget Overrun',
        summary: `Monthly spending (${formatINR(budget.currentMonthlyExpenses)}) exceeded your ${formatINR(budget.monthlyBudget)} cap by ${formatINR(Math.abs(budget.remainingBudget))}.`,
        actionTip: 'Switch to essential-only expenses (Travel, Books & Education) for the remainder of the month.',
        metricLabel: `${Math.round(budget.percentageConsumed)}% used`,
        tone: 'danger',
      });
    } else if (budget.warningLevel === 'critical_90' || budget.warningLevel === 'warning_70') {
      suggestions.push({
        id: 'coach-budget',
        title: 'Protect Remaining Monthly Budget',
        summary: `You have ${formatINR(budget.remainingBudget)} left out of ${formatINR(budget.monthlyBudget)} (${Math.round(budget.percentageConsumed)}% used).`,
        actionTip: 'Split your remaining budget evenly across the remaining days of the month as a daily cap.',
        metricLabel: `${formatINR(budget.remainingBudget)} left`,
        tone: 'warning',
      });
    } else {
      suggestions.push({
        id: 'coach-budget',
        title: 'Healthy Monthly Budget Margin',
        summary: `Only ${Math.round(budget.percentageConsumed)}% of your ${formatINR(budget.monthlyBudget)} budget has been spent so far.`,
        actionTip: 'You are well within limits — keep tracking small daily snacks so small leaks do not add up.',
        metricLabel: `${Math.round(budget.percentageConsumed)}% used`,
        tone: 'success',
      });
    }
  } else {
    suggestions.push({
      id: 'coach-budget-unset',
      title: 'Set a Monthly Spending Cap',
      summary: 'No monthly budget is configured yet.',
      actionTip: 'Visit Budget Planner to set a realistic monthly cap (for example, 60–70% of your monthly pocket money).',
      tone: 'info',
    });
  }

  return suggestions;
}
