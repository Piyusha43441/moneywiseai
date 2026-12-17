import React, { useEffect, useMemo, useState } from 'react';
import { format, startOfMonth } from 'date-fns';
import { AlertTriangle, CheckCircle2, ShieldAlert, Wallet } from 'lucide-react';
import { AnimatedProgressBar } from '../components/AnimatedProgressBar';
import { useMoneyWise } from '../context/MoneyWiseContext';
import { formatINR } from '../utils/currency';
import { parseISODateSafe } from '../utils/dateUtils';
import { calculateCategoryBreakdown } from '../utils/finance';

export const BudgetPage: React.FC = () => {
  const { transactions, budgetStatus, settings, setMonthlyBudget, todayISO } = useMoneyWise();
  const [budgetInput, setBudgetInput] = useState<string>(
    settings.monthlyBudget > 0 ? String(settings.monthlyBudget) : ''
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setBudgetInput(settings.monthlyBudget > 0 ? String(settings.monthlyBudget) : '');
  }, [settings.monthlyBudget]);

  const currentMonthLabel = useMemo(() => {
    const parsed = parseISODateSafe(todayISO) ?? new Date();
    return format(parsed, 'MMMM yyyy');
  }, [todayISO]);

  const currentMonthBreakdown = useMemo(() => {
    const refDate = parseISODateSafe(todayISO) ?? new Date();
    const prefix = format(startOfMonth(refDate), 'yyyy-MM');
    const monthTx = transactions.filter((t) => t.date.startsWith(prefix));
    return calculateCategoryBreakdown(monthTx, 'expense');
  }, [transactions, todayISO]);

  const handleSaveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(budgetInput.trim());
    if (!budgetInput.trim() || !Number.isFinite(num) || Number.isNaN(num) || num <= 0) {
      setError('Please enter a valid positive monthly budget in INR.');
      return;
    }
    if (num > 50_000_000) {
      setError('Monthly budget cannot exceed ₹5,00,00,000.');
      return;
    }
    setError(null);
    setMonthlyBudget(num);
  };

  const progressWidth = Math.min(100, Math.max(0, budgetStatus.percentageConsumed));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          Monthly Budget Planner
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Control spending for {currentMonthLabel} with automated 70%, 90%, and overrun alerts.
        </p>
      </div>

      {/* Budget Input + Current Status */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Configure Budget */}
        <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6 lg:col-span-5 dark:border-slate-800 dark:bg-[#101827]">
          <div className="flex items-center gap-2">
            <Wallet className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Set Monthly Cap
            </h3>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Saved in browser localStorage and checked against all expenses in {currentMonthLabel}.
          </p>

          <form onSubmit={handleSaveBudget} noValidate className="mt-4 space-y-4">
            <div>
              <label
                htmlFor="monthly-budget-input"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Monthly Budget Limit (INR)
              </label>
              <div className="relative">
                <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 font-mono text-sm font-semibold text-slate-500">
                  ₹
                </span>
                <input
                  id="monthly-budget-input"
                  type="number"
                  inputMode="decimal"
                  step="any"
                  min="1"
                  value={budgetInput}
                  onChange={(e) => {
                    setBudgetInput(e.target.value);
                    setError(null);
                  }}
                  placeholder="2400"
                  className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-7 font-mono text-base text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 sm:min-h-[42px] sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>
              {error && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {error}
                </p>
              )}
            </div>

            <div className="flex flex-wrap gap-2.5">
              <button
                type="submit"
                className="min-h-[44px] flex-1 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-emerald-600 sm:min-h-[40px] sm:flex-initial"
              >
                Save Budget
              </button>
              {settings.monthlyBudget > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setBudgetInput('');
                    setError(null);
                    setMonthlyBudget(0);
                  }}
                  className="min-h-[44px] flex-1 rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 sm:min-h-[40px] sm:flex-initial dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                >
                  Clear Budget
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Budget Meter */}
        <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6 lg:col-span-7 dark:border-slate-800 dark:bg-[#101827]">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            {currentMonthLabel} Budget Consumption
          </h3>

          {budgetStatus.warningLevel === 'unset' ? (
            <div className="mt-4 rounded-lg border border-dashed border-slate-200 p-6 text-center dark:border-slate-700">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                No monthly budget configured. Set a limit on the left to activate 70% and 90% spending alerts.
              </p>
              <p className="mt-2 font-mono text-sm font-semibold text-slate-900 tabular-nums dark:text-white">
                Current month expenses so far: {formatINR(budgetStatus.currentMonthlyExpenses)}
              </p>
            </div>
          ) : (
            <div className="mt-4 space-y-4">
              <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="min-w-0 rounded-lg bg-slate-50 p-3 dark:bg-slate-900/70">
                  <dt className="text-[11px] text-slate-500 dark:text-slate-400">Monthly Budget</dt>
                  <dd className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums dark:text-white">
                    {formatINR(budgetStatus.monthlyBudget)}
                  </dd>
                </div>
                <div className="min-w-0 rounded-lg bg-slate-50 p-3 dark:bg-slate-900/70">
                  <dt className="text-[11px] text-slate-500 dark:text-slate-400">Spent This Month</dt>
                  <dd className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums dark:text-white">
                    {formatINR(budgetStatus.currentMonthlyExpenses)}
                  </dd>
                </div>
                <div className="min-w-0 rounded-lg bg-slate-50 p-3 dark:bg-slate-900/70">
                  <dt className="text-[11px] text-slate-500 dark:text-slate-400">Remaining</dt>
                  <dd
                    className={`mt-1 font-mono text-sm font-semibold tabular-nums ${
                      budgetStatus.remainingBudget >= 0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-rose-600 dark:text-rose-400'
                    }`}
                  >
                    {formatINR(budgetStatus.remainingBudget)}
                  </dd>
                </div>
                <div className="min-w-0 rounded-lg bg-slate-50 p-3 dark:bg-slate-900/70">
                  <dt className="text-[11px] text-slate-500 dark:text-slate-400">Consumed</dt>
                  <dd className="mt-1 font-mono text-sm font-semibold text-slate-900 tabular-nums dark:text-white">
                    {budgetStatus.percentageConsumed}%
                  </dd>
                </div>
              </dl>

              {/* Progress bar */}
              <div>
                <AnimatedProgressBar
                  percentage={progressWidth}
                  heightClassName="h-3"
                  ariaLabel="Monthly budget consumed"
                  barClassName={
                    budgetStatus.warningLevel === 'exceeded' ||
                    budgetStatus.warningLevel === 'critical_90'
                      ? 'bg-rose-600'
                      : budgetStatus.warningLevel === 'warning_70'
                        ? 'bg-amber-500'
                        : 'bg-emerald-600'
                  }
                />
              </div>

              {/* Explicit Warning Banner (70%, 90%, Exceeded) */}
              {budgetStatus.warningLevel === 'exceeded' && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
                >
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                  <div>
                    <p className="font-semibold">Budget Exceeded</p>
                    <p className="mt-0.5 text-xs">
                      Monthly spending exceeded your cap by{' '}
                      {formatINR(Math.abs(budgetStatus.remainingBudget))}. Pause discretionary expenses.
                    </p>
                  </div>
                </div>
              )}

              {budgetStatus.warningLevel === 'critical_90' && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-lg border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400" />
                  <div>
                    <p className="font-semibold">Critical Warning: 90%+ Budget Used</p>
                    <p className="mt-0.5 text-xs">
                      You have used {budgetStatus.percentageConsumed}% of your monthly budget. Only{' '}
                      {formatINR(budgetStatus.remainingBudget)} left.
                    </p>
                  </div>
                </div>
              )}

              {budgetStatus.warningLevel === 'warning_70' && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 p-3.5 text-sm text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                  <div>
                    <p className="font-semibold">Heads Up: 70%+ Budget Used</p>
                    <p className="mt-0.5 text-xs">
                      You have consumed {budgetStatus.percentageConsumed}% of your monthly limit. Pace your spending carefully.
                    </p>
                  </div>
                </div>
              )}

              {budgetStatus.warningLevel === 'nominal' && (
                <div className="flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50 p-3.5 text-sm text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  <div>
                    <p className="font-semibold">On Track</p>
                    <p className="mt-0.5 text-xs">
                      You are well within your monthly budget with{' '}
                      {formatINR(budgetStatus.remainingBudget)} remaining.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      {/* Current Month Category Breakdown */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-[#101827]">
        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
          {currentMonthLabel} Category Spending
        </h3>
        {currentMonthBreakdown.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
            No expenses logged for {currentMonthLabel} yet.
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {currentMonthBreakdown.map((item) => (
              <div
                key={item.category}
                className="mw-card-hover rounded-lg border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/60"
              >
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-900 dark:text-slate-100">
                    {item.category}
                  </span>
                  <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
                    {item.percentage}%
                  </span>
                </div>
                <p className="mt-1 font-mono text-base font-semibold text-slate-900 tabular-nums dark:text-white">
                  {formatINR(item.amount)}
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  {item.count} {item.count === 1 ? 'transaction' : 'transactions'}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
