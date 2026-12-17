import React from 'react';
import { Award, CheckCircle2, Flame, Lock, Trophy } from 'lucide-react';
import { useMoneyWise } from '../context/MoneyWiseContext';
import { formatINR } from '../utils/currency';

export const AchievementsPage: React.FC = () => {
  const { noSpendStreak, milestones, primaryGoalProgress } = useMoneyWise();

  const achievedCount = milestones.filter((m) => m.achieved).length;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          Achievements & Streaks
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Milestones and no-spend streaks are awarded strictly from your real saved financial activity.
        </p>
      </div>

      {/* No-Spend Streak Section */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-[#101827]">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3.5">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                noSpendStreak.currentStreak > 0
                  ? 'bg-amber-100 text-amber-600 dark:bg-amber-950/60 dark:text-amber-400'
                  : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
              }`}
            >
              <Flame className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                No-Spend Streak Counter
              </h3>
              <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                Counts consecutive calendar days ending today with zero Money Out transactions. Money In never breaks a streak.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-lg bg-slate-50 p-4 dark:bg-slate-900/70">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Current Streak
            </p>
            <p className="mt-1 font-mono text-3xl font-bold text-slate-900 tabular-nums dark:text-white">
              {noSpendStreak.currentStreak}{' '}
              <span className="text-sm font-normal text-slate-500 dark:text-slate-400">
                {noSpendStreak.currentStreak === 1 ? 'day' : 'days'}
              </span>
            </p>
          </div>

          <div className="rounded-lg bg-slate-50 p-4 dark:bg-slate-900/70">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Best Historical Streak
            </p>
            <p className="mt-1 font-mono text-3xl font-bold text-emerald-600 tabular-nums dark:text-emerald-400">
              {noSpendStreak.bestStreak}{' '}
              <span className="text-sm font-normal text-slate-500 dark:text-slate-400">
                {noSpendStreak.bestStreak === 1 ? 'day' : 'days'}
              </span>
            </p>
          </div>

          <div className="rounded-lg bg-slate-50 p-4 dark:bg-slate-900/70">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Today&apos;s Status
            </p>
            <p
              className={`mt-2 text-sm font-semibold ${
                noSpendStreak.spentToday
                  ? 'text-rose-600 dark:text-rose-400'
                  : 'text-emerald-600 dark:text-emerald-400'
              }`}
            >
              {noSpendStreak.spentToday
                ? 'Expense logged today (streak reset to 0)'
                : 'Zero expenses today — streak intact'}
            </p>
          </div>
        </div>
      </section>

      {/* Savings Milestones (25%, 50%, 75%, 100%) */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-[#101827]">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-amber-500" aria-hidden="true" />
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Savings Goal Milestones
            </h3>
          </div>
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {achievedCount} of 4 badges unlocked
            {primaryGoalProgress
              ? ` · Active Goal: ${primaryGoalProgress.goal.name} (${primaryGoalProgress.percentageCompleted}%)`
              : ' · Create a savings goal to earn badges'}
          </span>
        </div>

        {primaryGoalProgress && (
          <div className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            Current balance {formatINR(primaryGoalProgress.currentBalance)} / Target{' '}
            {formatINR(primaryGoalProgress.targetAmount)}
          </div>
        )}

        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {milestones.map((badge) => (
            <article
              key={badge.threshold}
              className={`mw-card-hover rounded-xl border p-5 ${
                badge.achieved
                  ? 'animate-milestone border-emerald-300 bg-emerald-50/70 dark:border-emerald-800 dark:bg-emerald-950/30'
                  : 'border-slate-200 bg-slate-50/60 opacity-80 dark:border-slate-800 dark:bg-slate-900/50'
              }`}
            >
              <div className="flex items-center justify-between">
                <span
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                    badge.achieved
                      ? 'bg-emerald-600 text-white shadow-xs'
                      : 'bg-slate-200 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  {badge.achieved ? (
                    <Award className="h-5 w-5" aria-hidden="true" />
                  ) : (
                    <Lock className="h-5 w-5" aria-hidden="true" />
                  )}
                </span>
                <span
                  className={`font-mono text-lg font-bold tabular-nums ${
                    badge.achieved
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  {badge.threshold}%
                </span>
              </div>

              <h4 className="mt-4 font-display text-base font-semibold text-slate-900 dark:text-white">
                {badge.title}
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                {badge.description}
              </p>

              <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold">
                {badge.achieved ? (
                  <>
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-emerald-700 dark:text-emerald-300">Unlocked</span>
                  </>
                ) : (
                  <span className="text-slate-500 dark:text-slate-400">
                    Reach {badge.threshold}% goal completion
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};
