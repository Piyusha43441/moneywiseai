import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { motion, useReducedMotion } from 'motion/react';
import { BarChart3, PieChart as PieIcon, TrendingUp } from 'lucide-react';
import { useMoneyWise } from '../context/MoneyWiseContext';
import { AnalyticsPeriod } from '../types/finance';
import { formatINR } from '../utils/currency';
import { getAnalyticsSeries } from '../utils/finance';

const CHART_COLORS = [
  '#16A36A', // emerald
  '#101827', // deep navy
  '#D97706', // gold/amber
  '#0284C7', // sky blue
  '#7C3AED', // violet
  '#DC2626', // crimson
];

const DARK_CHART_COLORS = [
  '#34D399', // emerald light
  '#60A5FA', // blue light
  '#FBBF24', // gold
  '#A78BFA', // violet light
  '#FB7185', // rose
  '#94A3B8', // slate
];

const PERIOD_OPTIONS: Array<{ id: AnalyticsPeriod; label: string }> = [
  { id: 'this_week', label: 'This Week' },
  { id: 'this_month', label: 'This Month' },
  { id: 'last_30_days', label: 'Last 30 Days' },
  { id: 'all_time', label: 'All Time' },
];

function formatCompactAxisINR(v: number): string {
  if (!Number.isFinite(v)) return '₹0';
  const sign = v < 0 ? '-' : '';
  const abs = Math.abs(v);
  return abs >= 1000
    ? `${sign}₹${(abs / 1000).toFixed(abs % 1000 === 0 ? 0 : 1)}k`
    : `${sign}₹${abs}`;
}

export const AnalyticsPage: React.FC = () => {
  const { transactions, todayISO, resolvedTheme } = useMoneyWise();
  const [period, setPeriod] = useState<AnalyticsPeriod>('last_30_days');
  const shouldReduceMotion = useReducedMotion();

  const analytics = useMemo(
    () => getAnalyticsSeries(transactions, period, todayISO),
    [transactions, period, todayISO]
  );

  const palette = resolvedTheme === 'dark' ? DARK_CHART_COLORS : CHART_COLORS;
  const gridColor = resolvedTheme === 'dark' ? '#1E293B' : '#E2E8F0';
  const axisColor = resolvedTheme === 'dark' ? '#94A3B8' : '#64748B';

  return (
    <div className="space-y-6">
      {/* Header + Period Selector */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Financial Analytics
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Visual breakdown computed directly from your saved transactions.
          </p>
        </div>

        <div
          className="grid w-full grid-cols-2 gap-1.5 rounded-lg bg-slate-200/70 p-1 sm:inline-flex sm:w-auto sm:flex-wrap sm:gap-1 dark:bg-slate-900"
          role="group"
          aria-label="Analytics time period"
        >
          {PERIOD_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setPeriod(opt.id)}
              className={`min-h-[44px] rounded-md px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors sm:min-h-[36px] sm:py-1.5 ${
                period === opt.id
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-emerald-600 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Period Summary Strip */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-3.5 sm:p-4 dark:border-slate-800 dark:bg-[#101827]">
          <p className="truncate text-xs text-slate-500 dark:text-slate-400">Period Income</p>
          <p className="mt-1 truncate font-mono text-base font-semibold text-emerald-600 tabular-nums min-[390px]:text-lg dark:text-emerald-400">
            {formatINR(analytics.summary.totalIncome)}
          </p>
        </div>
        <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-3.5 sm:p-4 dark:border-slate-800 dark:bg-[#101827]">
          <p className="truncate text-xs text-slate-500 dark:text-slate-400">Period Expenses</p>
          <p className="mt-1 truncate font-mono text-base font-semibold text-slate-900 tabular-nums min-[390px]:text-lg dark:text-white">
            {formatINR(analytics.summary.totalExpenses)}
          </p>
        </div>
        <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-3.5 sm:p-4 dark:border-slate-800 dark:bg-[#101827]">
          <p className="truncate text-xs text-slate-500 dark:text-slate-400">Period Net Flow</p>
          <p
            className={`mt-1 truncate font-mono text-base font-semibold tabular-nums min-[390px]:text-lg ${
              analytics.summary.balance >= 0
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400'
            }`}
          >
            {analytics.summary.balance >= 0 ? '+' : ''}
            {formatINR(analytics.summary.balance)}
          </p>
        </div>
        <div className="min-w-0 rounded-xl border border-slate-200 bg-white p-3.5 sm:p-4 dark:border-slate-800 dark:bg-[#101827]">
          <p className="truncate text-xs text-slate-500 dark:text-slate-400">Records in Range</p>
          <p className="mt-1 font-mono text-base font-semibold text-slate-900 tabular-nums min-[390px]:text-lg dark:text-white">
            {analytics.scopedCount}
          </p>
        </div>
      </section>

      {analytics.scopedCount === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-[#101827]">
          <p className="text-base font-semibold text-slate-900 dark:text-white">
            No transactions in this period
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Select a wider date filter such as All Time or add new transactions to render charts.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
          {/* 1. Donut Chart: Spending by Category */}
          <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="mw-card-hover min-w-0 rounded-xl border border-slate-200 bg-white p-4 sm:p-6 xl:col-span-6 dark:border-slate-800 dark:bg-[#101827]"
          >
            <div className="flex items-center gap-2">
              <PieIcon className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Spending by Category
              </h3>
            </div>

            {analytics.categoryBreakdown.length === 0 ? (
              <div className="flex h-56 items-center justify-center text-sm text-slate-500 sm:h-64 dark:text-slate-400">
                No expenses recorded in this date range.
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
                <div className="h-56 w-full min-w-0 sm:h-64">
                  <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                    <PieChart>
                      <Pie
                        data={analytics.categoryBreakdown}
                        dataKey="amount"
                        nameKey="category"
                        cx="50%"
                        cy="50%"
                        innerRadius="52%"
                        outerRadius="82%"
                        paddingAngle={2}
                        isAnimationActive={!shouldReduceMotion}
                        animationDuration={320}
                        animationEasing="ease-out"
                      >
                        {analytics.categoryBreakdown.map((entry, idx) => (
                          <Cell
                            key={entry.category}
                            fill={palette[idx % palette.length]}
                          />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value: unknown) => formatINR(Number(value))}
                        contentStyle={{
                          borderRadius: '8px',
                          borderColor: gridColor,
                          backgroundColor: resolvedTheme === 'dark' ? '#0F172A' : '#FFFFFF',
                          color: resolvedTheme === 'dark' ? '#F8FAFC' : '#0F172A',
                          fontSize: '12px',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                {/* Category Values & Percentages */}
                <div className="space-y-2.5">
                  {analytics.categoryBreakdown.map((item, idx) => (
                    <div
                      key={item.category}
                      className="flex items-center justify-between gap-2 text-sm"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="h-3 w-3 shrink-0 rounded-xs"
                          style={{ backgroundColor: palette[idx % palette.length] }}
                          aria-hidden="true"
                        />
                        <span className="truncate text-slate-700 dark:text-slate-200">
                          {item.category}
                        </span>
                      </div>
                      <div className="shrink-0 text-right font-mono text-xs tabular-nums">
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {formatINR(item.amount)}
                        </span>{' '}
                        <span className="text-slate-500 dark:text-slate-400">
                          ({item.percentage}%)
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.section>

          {/* 2. Bar Chart: Income vs Expenses */}
          <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.26, delay: 0.04, ease: [0.16, 1, 0.3, 1] }}
            className="mw-card-hover min-w-0 rounded-xl border border-slate-200 bg-white p-4 sm:p-6 xl:col-span-6 dark:border-slate-800 dark:bg-[#101827]"
          >
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Income vs Expenses
              </h3>
            </div>

            <div className="mt-4 h-60 w-full min-w-0 sm:h-64">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <BarChart
                  data={analytics.barAndTrendData}
                  margin={{ top: 8, right: 6, left: -10, bottom: 2 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis
                    dataKey="label"
                    stroke={axisColor}
                    fontSize={11}
                    interval="preserveStartEnd"
                    minTickGap={18}
                    tickLine={false}
                  />
                  <YAxis
                    stroke={axisColor}
                    fontSize={11}
                    width={52}
                    tickLine={false}
                    tickFormatter={formatCompactAxisINR}
                  />
                  <Tooltip
                    formatter={(value: unknown) => formatINR(Number(value))}
                    contentStyle={{
                      borderRadius: '8px',
                      borderColor: gridColor,
                      backgroundColor: resolvedTheme === 'dark' ? '#0F172A' : '#FFFFFF',
                      color: resolvedTheme === 'dark' ? '#F8FAFC' : '#0F172A',
                      fontSize: '12px',
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '6px' }} />
                  <Bar
                    dataKey="income"
                    name="Money In"
                    fill="#16A36A"
                    radius={[4, 4, 0, 0]}
                    isAnimationActive={!shouldReduceMotion}
                    animationDuration={320}
                    animationEasing="ease-out"
                  />
                  <Bar
                    dataKey="expense"
                    name="Money Out"
                    fill={resolvedTheme === 'dark' ? '#FB7185' : '#101827'}
                    radius={[4, 4, 0, 0]}
                    isAnimationActive={!shouldReduceMotion}
                    animationDuration={320}
                    animationEasing="ease-out"
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.section>

          {/* 3. Line Chart: Balance Trend */}
          <motion.section
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="mw-card-hover min-w-0 rounded-xl border border-slate-200 bg-white p-4 sm:p-6 xl:col-span-12 dark:border-slate-800 dark:bg-[#101827]"
          >
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                  Cumulative Balance Trend
                </h3>
              </div>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Running net balance across dates
              </span>
            </div>

            <div className="mt-4 h-60 w-full min-w-0 sm:h-64">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <LineChart
                  data={analytics.barAndTrendData}
                  margin={{ top: 8, right: 6, left: -10, bottom: 2 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                  <XAxis
                    dataKey="label"
                    stroke={axisColor}
                    fontSize={11}
                    interval="preserveStartEnd"
                    minTickGap={18}
                    tickLine={false}
                  />
                  <YAxis
                    stroke={axisColor}
                    fontSize={11}
                    width={52}
                    tickLine={false}
                    tickFormatter={formatCompactAxisINR}
                  />
                  <Tooltip
                    formatter={(value: unknown) => formatINR(Number(value))}
                    contentStyle={{
                      borderRadius: '8px',
                      borderColor: gridColor,
                      backgroundColor: resolvedTheme === 'dark' ? '#0F172A' : '#FFFFFF',
                      color: resolvedTheme === 'dark' ? '#F8FAFC' : '#0F172A',
                      fontSize: '12px',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="balance"
                    name="Net Balance"
                    stroke="#16A36A"
                    strokeWidth={2.5}
                    dot={{ r: 3.5, fill: '#16A36A' }}
                    activeDot={{ r: 5 }}
                    isAnimationActive={!shouldReduceMotion}
                    animationDuration={340}
                    animationEasing="ease-out"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </motion.section>
        </div>
      )}
    </div>
  );
};
