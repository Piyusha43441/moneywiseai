import React from 'react';
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowRight,
  ArrowUpRight,
  BellRing,
  CheckCircle2,
  Flame,
  Info,
  Plus,
  Target,
  TrendingUp,
} from 'lucide-react';
import { AnimatedProgressBar } from '../components/AnimatedProgressBar';
import { AnimatedCurrency, AnimatedInteger } from '../components/AnimatedValue';
import { useMoneyWise } from '../context/MoneyWiseContext';
import { PageId, Transaction, TransactionType } from '../types/finance';
import { formatINR } from '../utils/currency';
import { formatDisplayDate } from '../utils/dateUtils';

interface OverviewPageProps {
  onNavigate: (page: PageId) => void;
  onQuickAdd: (defaultType?: TransactionType) => void;
  onEditTransaction: (tx: Transaction) => void;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({
  onNavigate,
  onQuickAdd,
  onEditTransaction,
}) => {
  const {
    transactions,
    summary,
    expenseBreakdown,
    primaryGoalProgress,
    smartAlerts,
    weeklyReport,
    noSpendStreak,
    budgetStatus,
  } = useMoneyWise();

  const recentTransactions = transactions.slice(0, 5);

  const getAlertIcon = (severity: string) => {
    switch (severity) {
      case 'success':
        return <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />;
      case 'warning':
        return <AlertCircle className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />;
      case 'danger':
        return <AlertCircle className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />;
      default:
        return <Info className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-400" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero / Quick Actions Strip */}
      <section className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center sm:p-6 dark:border-slate-800 dark:bg-[#101827]">
        <div>
          <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
            Student Financial Overview · IAIB 2026
          </p>
          <h2 className="mt-1 font-display text-lg font-bold tracking-tight text-slate-900 min-[390px]:text-xl sm:text-2xl dark:text-white">
            Track smarter. Save better. Achieve more.
          </h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Monitor pocket money, daily spending, and savings milestones in real time.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:flex sm:shrink-0 sm:flex-wrap sm:items-center">
          <button
            type="button"
            onClick={() => onQuickAdd('income')}
            className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium whitespace-nowrap text-white transition-colors hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-emerald-600 sm:px-4"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Money In</span>
          </button>
          <button
            type="button"
            onClick={() => onQuickAdd('expense')}
            className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium whitespace-nowrap text-slate-800 transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-emerald-600 sm:px-4 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Money Out</span>
          </button>
        </div>
      </section>

      {/* F5 Key Financial KPI Strip (2-column grid on mobile & tablet, 4-column on xl desktop) */}
      <section aria-label="Financial summary metrics" className="grid grid-cols-2 gap-2.5 min-[360px]:gap-3 sm:gap-4 xl:grid-cols-4">
        <div className="mw-card-hover min-w-0 rounded-xl border border-slate-200 bg-white p-3.5 sm:p-5 dark:border-slate-800 dark:bg-[#101827]">
          <div className="flex items-center justify-between gap-1.5">
            <span className="truncate text-[11px] font-medium text-slate-500 sm:text-xs dark:text-slate-400">
              Money Received
            </span>
            <ArrowDownLeft className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          </div>
          <p className="mt-1.5 truncate font-mono text-base font-semibold text-emerald-600 tabular-nums min-[390px]:text-lg sm:mt-2 sm:text-2xl dark:text-emerald-400">
            <AnimatedCurrency value={summary.totalIncome} />
          </p>
          <p className="mt-1 text-[11px] leading-snug text-slate-500 sm:text-xs dark:text-slate-400">
            Pocket money &amp; gifts
          </p>
        </div>

        <div className="mw-card-hover min-w-0 rounded-xl border border-slate-200 bg-white p-3.5 sm:p-5 dark:border-slate-800 dark:bg-[#101827]">
          <div className="flex items-center justify-between gap-1.5">
            <span className="truncate text-[11px] font-medium text-slate-500 sm:text-xs dark:text-slate-400">
              Money Spent
            </span>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" aria-hidden="true" />
          </div>
          <p className="mt-1.5 truncate font-mono text-base font-semibold text-slate-900 tabular-nums min-[390px]:text-lg sm:mt-2 sm:text-2xl dark:text-slate-100">
            <AnimatedCurrency value={summary.totalExpenses} />
          </p>
          <p className="mt-1 text-[11px] leading-snug text-slate-500 sm:text-xs dark:text-slate-400">
            {budgetStatus.monthlyBudget > 0
              ? `${Math.round(budgetStatus.percentageConsumed)}% of monthly cap`
              : 'All expense categories'}
          </p>
        </div>

        <div className="mw-card-hover min-w-0 rounded-xl border border-slate-200 bg-white p-3.5 sm:p-5 dark:border-slate-800 dark:bg-[#101827]">
          <div className="flex items-center justify-between gap-1.5">
            <span className="truncate text-[11px] font-medium text-slate-500 sm:text-xs dark:text-slate-400">
              Current Balance
            </span>
            <TrendingUp className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          </div>
          <p
            className={`mt-1.5 truncate font-mono text-base font-semibold tabular-nums min-[390px]:text-lg sm:mt-2 sm:text-2xl ${
              summary.balance >= 0
                ? 'text-slate-900 dark:text-white'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            <AnimatedCurrency value={summary.balance} />
          </p>
          <p className="mt-1 text-[11px] leading-snug text-slate-500 sm:text-xs dark:text-slate-400">
            Income minus expenses
          </p>
        </div>

        <div className="mw-card-hover min-w-0 rounded-xl border border-slate-200 bg-white p-3.5 sm:p-5 dark:border-slate-800 dark:bg-[#101827]">
          <div className="flex items-center justify-between gap-1.5">
            <span className="truncate text-[11px] font-medium text-slate-500 sm:text-xs dark:text-slate-400">
              Entries &amp; Streak
            </span>
            <Flame className="h-4 w-4 shrink-0 text-amber-500" aria-hidden="true" />
          </div>
          <p className="mt-1.5 font-mono text-base font-semibold text-slate-900 tabular-nums min-[390px]:text-lg sm:mt-2 sm:text-2xl dark:text-white">
            <AnimatedInteger value={summary.transactionCount} />
          </p>
          <p className="mt-1 text-[11px] leading-snug text-slate-500 sm:text-xs dark:text-slate-400">
            Streak: <span className="font-semibold text-slate-700 dark:text-slate-200">{noSpendStreak.currentStreak}d</span> (best {noSpendStreak.bestStreak}d)
          </p>
        </div>
      </section>

      {/* F6 Smart Alerts Panel */}
      <section
        aria-label="Smart alerts"
        className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-[#101827]"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <BellRing className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Smart Alerts
            </h3>
          </div>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Live insights from your records
          </span>
        </div>

        <div className="mt-3.5 grid grid-cols-1 gap-3 md:grid-cols-2">
          {smartAlerts.map((alert) => (
            <div
              key={alert.id}
              className={`flex items-start gap-3 rounded-lg border p-3.5 ${
                alert.severity === 'danger'
                  ? 'border-rose-200 bg-rose-50/70 dark:border-rose-900/50 dark:bg-rose-950/30'
                  : alert.severity === 'warning'
                    ? 'border-amber-200 bg-amber-50/70 dark:border-amber-900/50 dark:bg-amber-950/30'
                    : alert.severity === 'success'
                      ? 'border-emerald-200 bg-emerald-50/70 dark:border-emerald-900/50 dark:bg-emerald-950/30'
                      : 'border-slate-200 bg-slate-50/80 dark:border-slate-800 dark:bg-slate-900/60'
              }`}
            >
              <div className="mt-0.5">{getAlertIcon(alert.severity)}</div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {alert.title}
                </p>
                <p className="mt-0.5 text-sm leading-snug text-slate-700 dark:text-slate-300">
                  {alert.message}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Main 2-Column Content Grid */}
      <div className="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-12">
        {/* Left 7 cols: Savings Goal Progress + Spending Breakdown */}
        <div className="space-y-5 sm:space-y-6 lg:col-span-7">
          {/* Active Savings Goal Card */}
          <section className="mw-card-hover rounded-xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-[#101827]">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2">
                <Target className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <h3 className="truncate font-display text-base font-semibold text-slate-900 dark:text-white">
                  Savings Goal Progress
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('goals')}
                className="flex min-h-[44px] shrink-0 items-center gap-1 px-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700 sm:min-h-0 dark:text-emerald-400 dark:hover:text-emerald-300"
              >
                <span>Manage Goals</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {primaryGoalProgress ? (
              <div className="mt-3 sm:mt-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
                    {primaryGoalProgress.goal.name}
                  </p>
                  <span className="font-mono text-sm font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
                    {primaryGoalProgress.percentageCompleted}% funded
                  </span>
                </div>

                <div className="mt-2.5 grid grid-cols-2 gap-x-3 gap-y-1.5 rounded-lg bg-slate-50 p-2.5 text-xs text-slate-600 sm:flex sm:flex-wrap sm:items-center sm:gap-x-3 sm:gap-y-1 sm:rounded-none sm:bg-transparent sm:p-0 sm:text-slate-500 dark:bg-slate-900/70 dark:text-slate-300 sm:dark:bg-transparent sm:dark:text-slate-400">
                  <span>Target: <strong className="font-mono font-semibold text-slate-900 dark:text-white sm:font-medium sm:text-inherit">{formatINR(primaryGoalProgress.targetAmount)}</strong></span>
                  <span className="hidden sm:inline" aria-hidden="true">·</span>
                  <span>Balance: <strong className="font-mono font-semibold text-emerald-600 dark:text-emerald-400 sm:font-medium sm:text-inherit">{formatINR(primaryGoalProgress.currentBalance)}</strong></span>
                  <span className="hidden sm:inline" aria-hidden="true">·</span>
                  <span>Remaining: <strong className="font-mono font-semibold text-slate-900 dark:text-white sm:font-medium sm:text-inherit">{formatINR(primaryGoalProgress.remainingAmount)}</strong></span>
                  <span className="hidden sm:inline" aria-hidden="true">·</span>
                  <span>Due {formatDisplayDate(primaryGoalProgress.goal.targetDate)}</span>
                </div>

                <div className="mt-3">
                  <AnimatedProgressBar
                    percentage={primaryGoalProgress.percentageCompleted}
                    ariaLabel="Savings goal completion"
                    barClassName={
                      primaryGoalProgress.isCompleted
                        ? 'bg-emerald-600'
                        : primaryGoalProgress.isOverdue
                          ? 'bg-rose-600'
                          : 'bg-emerald-600'
                    }
                  />
                </div>

                <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">
                  {primaryGoalProgress.isCompleted ? (
                    <span className="font-medium text-emerald-700 dark:text-emerald-400">
                      Goal achieved! Your current balance covers 100% of this target.
                    </span>
                  ) : primaryGoalProgress.isOverdue ? (
                    <span className="font-medium text-rose-600 dark:text-rose-400">
                      Target date passed {primaryGoalProgress.overdueDays}{' '}
                      {primaryGoalProgress.overdueDays === 1 ? 'day' : 'days'} ago.{' '}
                      {formatINR(primaryGoalProgress.remainingAmount)} remaining.
                    </span>
                  ) : (
                    <span>
                      Save{' '}
                      <span className="font-mono font-semibold text-slate-900 dark:text-white">
                        {formatINR(primaryGoalProgress.dailySavingNeeded)}
                      </span>{' '}
                      a day to reach your goal in {primaryGoalProgress.daysRemaining}{' '}
                      {primaryGoalProgress.daysRemaining === 1 ? 'day' : 'days'}.
                    </span>
                  )}
                </p>
              </div>
            ) : (
              <div className="mt-4 rounded-lg border border-dashed border-slate-200 p-5 text-center dark:border-slate-700">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  No savings goal set yet. Create one to track daily savings targets.
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('goals')}
                  className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 sm:min-h-[38px]"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Create Savings Goal</span>
                </button>
              </div>
            )}
          </section>

          {/* Spending Breakdown */}
          <section className="mw-card-hover rounded-xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-[#101827]">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Spending Breakdown
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('analytics')}
                className="flex min-h-[44px] shrink-0 items-center gap-1 px-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700 sm:min-h-0 dark:text-emerald-400 dark:hover:text-emerald-300"
              >
                <span>Open Charts</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {expenseBreakdown.length > 0 ? (
              <div className="mt-3 space-y-3.5 sm:mt-4">
                {expenseBreakdown.map((item) => (
                  <div key={item.category}>
                    <div className="flex items-center justify-between gap-2 text-sm">
                      <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                        {item.category}
                      </span>
                      <span className="shrink-0 font-mono text-xs text-slate-600 tabular-nums dark:text-slate-400">
                        {formatINR(item.amount)}{' '}
                        <span className="text-slate-400 dark:text-slate-500">
                          ({item.percentage}%)
                        </span>
                      </span>
                    </div>
                    <div className="mt-1.5">
                      <AnimatedProgressBar
                        percentage={item.percentage}
                        heightClassName="h-2"
                        ariaLabel={`${item.category} spending share`}
                        barClassName="bg-[#101827] dark:bg-emerald-500"
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
                No expense transactions recorded yet. Spending percentages will appear here once you log an expense.
              </p>
            )}
          </section>
        </div>

        {/* Right 5 cols: Recent Transactions + Weekly Report */}
        <div className="space-y-5 sm:space-y-6 lg:col-span-5">
          {/* Recent Transactions */}
          <section className="mw-card-hover rounded-xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-[#101827]">
            <div className="flex items-center justify-between gap-3">
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Recent Transactions
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('transactions')}
                className="flex min-h-[44px] shrink-0 items-center gap-1 px-1 text-xs font-semibold text-emerald-600 hover:text-emerald-700 sm:min-h-0 dark:text-emerald-400 dark:hover:text-emerald-300"
              >
                <span>View All</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>

            {recentTransactions.length > 0 ? (
              <ul className="mt-3 divide-y divide-slate-100 sm:mt-4 dark:divide-slate-800">
                {recentTransactions.map((tx) => {
                  const isInc = tx.type === 'income';
                  return (
                    <li key={tx.id} className="py-1.5 first:pt-0 last:pb-0 sm:py-2.5">
                      <button
                        type="button"
                        onClick={() => onEditTransaction(tx)}
                        className="flex min-h-[52px] w-full items-center justify-between gap-3 rounded-lg px-2 py-2 text-left transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-emerald-600 dark:hover:bg-slate-800/60"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                              isInc
                                ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400'
                                : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                            }`}
                          >
                            {isInc ? (
                              <ArrowDownLeft className="h-4 w-4" aria-hidden="true" />
                            ) : (
                              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                            )}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                              {tx.category}
                            </p>
                            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                              {formatDisplayDate(tx.date)}
                              {tx.note ? ` · ${tx.note}` : ''}
                            </p>
                          </div>
                        </div>
                        <span
                          className={`shrink-0 font-mono text-sm font-semibold tabular-nums ${
                            isInc
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {isInc ? '+' : '-'}
                          {formatINR(tx.amount)}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="mt-4 rounded-lg border border-dashed border-slate-200 p-5 text-center dark:border-slate-700">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  No transactions yet. Add your pocket money or first expense to get started.
                </p>
              </div>
            )}
          </section>

          {/* Bonus: 7-Day Weekly Report Snapshot */}
          <section className="mw-card-hover rounded-xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-[#101827]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                7-Day Weekly Report
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {formatDisplayDate(weeklyReport.startDate)} – {formatDisplayDate(weeklyReport.endDate)}
              </span>
            </div>

            <dl className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900/70">
                <dt className="text-xs text-slate-500 dark:text-slate-400">Weekly Income</dt>
                <dd className="mt-1 font-mono text-base font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
                  {formatINR(weeklyReport.totalIncome)}
                </dd>
              </div>
              <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900/70">
                <dt className="text-xs text-slate-500 dark:text-slate-400">Weekly Expenses</dt>
                <dd className="mt-1 font-mono text-base font-semibold text-slate-900 tabular-nums dark:text-slate-100">
                  {formatINR(weeklyReport.totalExpenses)}
                </dd>
              </div>
              <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900/70">
                <dt className="text-xs text-slate-500 dark:text-slate-400">Net Change</dt>
                <dd
                  className={`mt-1 font-mono text-base font-semibold tabular-nums ${
                    weeklyReport.netChange >= 0
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}
                >
                  {weeklyReport.netChange >= 0 ? '+' : ''}
                  {formatINR(weeklyReport.netChange)}
                </dd>
              </div>
              <div className="rounded-lg bg-slate-50 p-3 dark:bg-slate-900/70">
                <dt className="text-xs text-slate-500 dark:text-slate-400">Top Category</dt>
                <dd className="mt-1 truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {weeklyReport.topCategory ?? 'None'}
                </dd>
                <dd className="text-[11px] text-slate-500 dark:text-slate-400">
                  {weeklyReport.transactionCount}{' '}
                  {weeklyReport.transactionCount === 1 ? 'entry' : 'entries'}
                </dd>
              </div>
            </dl>
          </section>
        </div>
      </div>
    </div>
  );
};
