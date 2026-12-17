import React, { useRef, useState } from 'react';
import { CheckCircle2, Pencil, Plus, Target, Trash2, X } from 'lucide-react';
import { AnimatedProgressBar } from '../components/AnimatedProgressBar';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useMoneyWise } from '../context/MoneyWiseContext';
import { SavingsGoal } from '../types/finance';
import { formatINR } from '../utils/currency';
import { formatDisplayDate } from '../utils/dateUtils';
import { validateGoalInput } from '../utils/finance';

export const GoalsPage: React.FC = () => {
  const { goalProgressList, summary, addGoal, updateGoal, deleteGoal, todayISO } =
    useMoneyWise();

  const formSectionRef = useRef<HTMLElement | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<SavingsGoal | null>(null);
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [targetDate, setTargetDate] = useState(todayISO);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<SavingsGoal | null>(null);

  const scrollFormIntoView = () => {
    window.requestAnimationFrame(() => {
      formSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  };

  const openCreateForm = () => {
    setEditingGoal(null);
    setName('');
    setTargetAmount('');
    setTargetDate(todayISO);
    setErrors({});
    setSubmitError(null);
    setFormOpen(true);
    scrollFormIntoView();
  };

  const openEditForm = (goal: SavingsGoal) => {
    setEditingGoal(goal);
    setName(goal.name);
    setTargetAmount(String(goal.targetAmount));
    setTargetDate(goal.targetDate);
    setErrors({});
    setSubmitError(null);
    setFormOpen(true);
    scrollFormIntoView();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    const validation = validateGoalInput({ name, targetAmount, targetDate });
    if (!validation.valid) {
      const next: Record<string, string> = {};
      Object.entries(validation.errors).forEach(([k, v]) => {
        if (v) next[k] = v;
      });
      setErrors(next);
      return;
    }

    const res = editingGoal
      ? updateGoal(editingGoal.id, { name, targetAmount, targetDate })
      : addGoal({ name, targetAmount, targetDate });

    if (res.ok) {
      setFormOpen(false);
      setEditingGoal(null);
      setSubmitError(null);
    } else {
      setSubmitError(res.error ?? 'Could not save savings goal. Please try again.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Savings Goals
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Track your progress against your current balance of{' '}
            <span className="font-mono font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
              {formatINR(summary.balance)}
            </span>
            .
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateForm}
          className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-emerald-600 sm:min-h-[42px]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>New Savings Goal</span>
        </button>
      </div>

      {/* Create / Edit Goal Form */}
      {formOpen && (
        <section
          ref={formSectionRef}
          aria-label={editingGoal ? 'Edit savings goal' : 'Create savings goal'}
          className="scroll-mt-20 rounded-xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-[#101827]"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              {editingGoal ? 'Edit Savings Goal' : 'Create Savings Goal'}
            </h3>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              aria-label="Close goal form"
              className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 sm:h-9 sm:w-9 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} noValidate className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <label
                htmlFor="goal-name"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Goal Name
              </label>
              <input
                id="goal-name"
                type="text"
                maxLength={60}
                placeholder="e.g., New Bicycle or Laptop Fund"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setErrors((p) => ({ ...p, name: '' }));
                }}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 sm:min-h-[42px] sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                required
              />
              {errors.name && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="goal-target-amount"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Target Amount (INR)
              </label>
              <input
                id="goal-target-amount"
                type="number"
                inputMode="decimal"
                step="any"
                min="1"
                placeholder="2000"
                value={targetAmount}
                onChange={(e) => {
                  setTargetAmount(e.target.value);
                  setErrors((p) => ({ ...p, targetAmount: '' }));
                }}
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-base text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 sm:min-h-[42px] sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                required
              />
              {errors.targetAmount && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {errors.targetAmount}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="goal-target-date"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Target Date
              </label>
              <input
                id="goal-target-date"
                type="date"
                value={targetDate}
                onChange={(e) => {
                  setTargetDate(e.target.value);
                  setErrors((p) => ({ ...p, targetDate: '' }));
                }}
                className="min-h-[44px] w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 sm:min-h-[42px] sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                required
              />
              {errors.targetDate && (
                <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                  {errors.targetDate}
                </p>
              )}
            </div>

            {submitError && (
              <p
                role="alert"
                className="text-xs font-medium text-rose-600 md:col-span-3 dark:text-rose-400"
              >
                {submitError}
              </p>
            )}

            <div className="flex items-center justify-end gap-3 md:col-span-3">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="min-h-[44px] flex-1 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 sm:min-h-[40px] sm:flex-initial dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 py-2 text-sm font-medium text-white hover:bg-emerald-700 sm:min-h-[40px] sm:flex-initial"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>{editingGoal ? 'Update Goal' : 'Save Goal'}</span>
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Goals Grid */}
      {goalProgressList.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-[#101827]">
          <Target className="mx-auto h-8 w-8 text-slate-400" aria-hidden="true" />
          <p className="mt-3 text-base font-semibold text-slate-900 dark:text-white">
            No savings goals created yet
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Create a goal with a target amount and target date to unlock daily savings guidance and milestone badges.
          </p>
          <button
            type="button"
            onClick={openCreateForm}
            className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 sm:min-h-[40px]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Create First Goal</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {goalProgressList.map((item) => (
            <article
              key={item.goal.id}
              className="mw-card-hover rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#101827]"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="truncate font-display text-lg font-semibold text-slate-900 dark:text-white">
                    {item.goal.name}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Target Date: {formatDisplayDate(item.goal.targetDate)}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => openEditForm(item.goal)}
                    aria-label={`Edit goal ${item.goal.name}`}
                    className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900 sm:h-9 sm:w-9 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingDelete(item.goal)}
                    aria-label={`Delete goal ${item.goal.name}`}
                    className="flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 hover:bg-rose-50 hover:text-rose-600 sm:h-9 sm:w-9 dark:text-slate-400 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Metrics */}
              <dl className="mt-4 grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3.5 min-[414px]:grid-cols-3 dark:bg-slate-900/70">
                <div className="min-w-0">
                  <dt className="text-[11px] text-slate-500 dark:text-slate-400">Target</dt>
                  <dd className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums dark:text-white">
                    {formatINR(item.targetAmount)}
                  </dd>
                </div>
                <div className="min-w-0">
                  <dt className="text-[11px] text-slate-500 dark:text-slate-400">Balance</dt>
                  <dd className="mt-0.5 font-mono text-sm font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
                    {formatINR(item.currentBalance)}
                  </dd>
                </div>
                <div className="col-span-2 min-w-0 min-[414px]:col-span-1">
                  <dt className="text-[11px] text-slate-500 dark:text-slate-400">Remaining</dt>
                  <dd className="mt-0.5 font-mono text-sm font-semibold text-slate-900 tabular-nums dark:text-white">
                    {formatINR(item.remainingAmount)}
                  </dd>
                </div>
              </dl>

              {/* Progress Bar */}
              <div className="mt-4">
                <div className="flex items-center justify-between text-xs font-medium">
                  <span className="text-slate-600 dark:text-slate-300">Progress</span>
                  <span className="font-mono font-semibold text-emerald-600 tabular-nums dark:text-emerald-400">
                    {item.percentageCompleted}%
                  </span>
                </div>
                <div className="mt-1.5">
                  <AnimatedProgressBar
                    percentage={item.percentageCompleted}
                    ariaLabel={`${item.goal.name} progress`}
                    barClassName={item.isOverdue ? 'bg-rose-600' : 'bg-emerald-600'}
                  />
                </div>
              </div>

              {/* Daily Savings / Status Banner */}
              <div
                className={`mt-4 rounded-lg border px-3.5 py-2.5 text-sm ${
                  item.isCompleted
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-200'
                    : item.isOverdue
                      ? 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900/50 dark:bg-rose-950/40 dark:text-rose-200'
                      : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300'
                }`}
              >
                {item.isCompleted ? (
                  <span className="font-medium">
                    Goal completed! You have reached 100% of {formatINR(item.targetAmount)}.
                  </span>
                ) : item.isOverdue ? (
                  <span className="font-medium">
                    Overdue by {item.overdueDays} {item.overdueDays === 1 ? 'day' : 'days'}.{' '}
                    {formatINR(item.remainingAmount)} still needed — edit the target date to recalibrate.
                  </span>
                ) : (
                  <span>
                    Save{' '}
                    <span className="font-mono font-semibold tabular-nums">
                      {formatINR(item.dailySavingNeeded)}
                    </span>{' '}
                    a day to reach your goal in {item.daysRemaining}{' '}
                    {item.daysRemaining === 1 ? 'day' : 'days'}.
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete Savings Goal"
        description={
          pendingDelete
            ? `Are you sure you want to remove "${pendingDelete.name}"? Your transactions will not be affected.`
            : ''
        }
        confirmLabel="Delete Goal"
        onConfirm={() => {
          if (pendingDelete) {
            deleteGoal(pendingDelete.id);
            setPendingDelete(null);
          }
        }}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
};
