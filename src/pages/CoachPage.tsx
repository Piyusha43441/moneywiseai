import React, { useState } from 'react';
import {
  AlertCircle,
  BotMessageSquare,
  CalendarRange,
  CheckCircle2,
  Info,
  SlidersHorizontal,
} from 'lucide-react';
import { useMoneyWise } from '../context/MoneyWiseContext';
import { formatINR } from '../utils/currency';
import { formatDisplayDate } from '../utils/dateUtils';

export const CoachPage: React.FC = () => {
  const { coachInsights, weeklyReport, expenseBreakdown, primaryGoalProgress } = useMoneyWise();
  const [cutPercent, setCutPercent] = useState<number>(20);

  const topCategory = expenseBreakdown[0] ?? null;
  const simulatedSaving = topCategory
    ? Math.round((topCategory.amount * cutPercent) / 100)
    : 0;

  const getToneIcon = (tone: string) => {
    switch (tone) {
      case 'success':
        return <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />;
      case 'warning':
        return <AlertCircle className="h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" />;
      case 'danger':
        return <AlertCircle className="h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />;
      default:
        return <Info className="h-5 w-5 shrink-0 text-sky-600 dark:text-sky-400" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header explicitly clarifying rule-based offline engine */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#101827]">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white">
            <BotMessageSquare className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Money Coach
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              This is a <span className="font-semibold">deterministic, rule-based Money Coach</span> running entirely in your browser — not a live external AI connection. Every recommendation below is calculated strictly from your own saved transactions, budget, and goals.
            </p>
          </div>
        </div>
      </section>

      {/* Coach Suggestions Grid */}
      <section aria-label="Personalized rule-based coaching suggestions" className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {coachInsights.map((tip) => (
          <article
            key={tip.id}
            className="mw-card-hover flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#101827]"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  {getToneIcon(tip.tone)}
                  <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                    {tip.title}
                  </h3>
                </div>
                {tip.metricLabel && (
                  <span className="shrink-0 font-mono text-xs font-semibold text-slate-600 tabular-nums dark:text-slate-300">
                    {tip.metricLabel}
                  </span>
                )}
              </div>

              <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {tip.summary}
              </p>
            </div>

            <div className="mt-4 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-600 dark:bg-slate-900/70 dark:text-slate-400">
              <span className="font-semibold text-slate-800 dark:text-slate-200">Actionable Tip: </span>
              {tip.actionTip}
            </div>
          </article>
        ))}
      </section>

      {/* Interactive Savings Simulator + Weekly Report */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Rule-Based Savings Simulator */}
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 lg:col-span-6 dark:border-slate-800 dark:bg-[#101827]">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Expense Reduction Calculator
            </h3>
          </div>

          {topCategory ? (
            <div className="mt-4 space-y-4">
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Your highest spending category is{' '}
                <span className="font-semibold text-slate-900 dark:text-white">
                  {topCategory.category}
                </span>{' '}
                at{' '}
                <span className="font-mono font-semibold tabular-nums">
                  {formatINR(topCategory.amount)}
                </span>
                . Adjust the reduction slider to see how much you could save:
              </p>

              <div>
                <div className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
                  <label htmlFor="coach-cut-slider">Reduction Percentage</label>
                  <span className="font-mono font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
                    {cutPercent}%
                  </span>
                </div>
                <input
                  id="coach-cut-slider"
                  type="range"
                  min={5}
                  max={50}
                  step={5}
                  value={cutPercent}
                  onChange={(e) => setCutPercent(Number(e.target.value))}
                  className="mt-2 h-8 w-full cursor-pointer accent-emerald-600"
                />
              </div>

              <div className="rounded-lg bg-emerald-50 p-4 dark:bg-emerald-950/40">
                <p className="text-xs font-medium text-emerald-800 dark:text-emerald-300">
                  Projected Extra Savings
                </p>
                <p className="mt-1 font-mono text-2xl font-bold text-emerald-700 tabular-nums dark:text-emerald-400">
                  +{formatINR(simulatedSaving)}
                </p>
                {primaryGoalProgress && !primaryGoalProgress.isCompleted && (
                  <p className="mt-1 text-xs text-emerald-800 dark:text-emerald-300">
                    That covers{' '}
                    {primaryGoalProgress.remainingAmount > 0
                      ? `${Math.min(100, Math.round((simulatedSaving / primaryGoalProgress.remainingAmount) * 100))}%`
                      : '100%'}{' '}
                    of the remaining amount for &ldquo;{primaryGoalProgress.goal.name}&rdquo;.
                  </p>
                )}
              </div>
            </div>
          ) : (
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
              Log some expense transactions to simulate savings across your top spending category.
            </p>
          )}
        </section>

        {/* Detailed 7-Day Weekly Report */}
        <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6 lg:col-span-6 dark:border-slate-800 dark:bg-[#101827]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <CalendarRange className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Weekly Report (Last 7 Days)
              </h3>
            </div>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {formatDisplayDate(weeklyReport.startDate)} – {formatDisplayDate(weeklyReport.endDate)}
            </span>
          </div>

          <dl className="mt-4 divide-y divide-slate-100 text-sm dark:divide-slate-800">
            <div className="flex items-center justify-between gap-3 py-2.5">
              <dt className="text-slate-600 dark:text-slate-400">Total Income</dt>
              <dd className="text-right font-mono font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
                {formatINR(weeklyReport.totalIncome)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 py-2.5">
              <dt className="text-slate-600 dark:text-slate-400">Total Expenses</dt>
              <dd className="text-right font-mono font-semibold text-slate-900 tabular-nums dark:text-white">
                {formatINR(weeklyReport.totalExpenses)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 py-2.5">
              <dt className="text-slate-600 dark:text-slate-400">Net Change</dt>
              <dd
                className={`text-right font-mono font-semibold tabular-nums ${
                  weeklyReport.netChange >= 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {weeklyReport.netChange >= 0 ? '+' : ''}
                {formatINR(weeklyReport.netChange)}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 py-2.5">
              <dt className="shrink-0 text-slate-600 dark:text-slate-400">Top Category</dt>
              <dd className="min-w-0 text-right font-semibold text-slate-900 dark:text-white">
                {weeklyReport.topCategory
                  ? `${weeklyReport.topCategory} (${formatINR(weeklyReport.topCategoryAmount)})`
                  : 'None'}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-3 py-2.5">
              <dt className="text-slate-600 dark:text-slate-400">Transactions Logged</dt>
              <dd className="text-right font-mono font-semibold text-slate-900 tabular-nums dark:text-white">
                {weeklyReport.transactionCount}
              </dd>
            </div>
          </dl>
        </section>
      </div>
    </div>
  );
};
