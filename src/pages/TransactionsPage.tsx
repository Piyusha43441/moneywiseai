import React, { useMemo, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  FilterX,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { AnimatedSelect } from '../components/AnimatedSelect';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useMoneyWise } from '../context/MoneyWiseContext';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  Transaction,
  TransactionFilters,
} from '../types/finance';
import { formatINR } from '../utils/currency';
import { formatDisplayDate } from '../utils/dateUtils';
import { filterTransactions } from '../utils/finance';

interface TransactionsPageProps {
  onOpenAdd: () => void;
  onEditTransaction: (tx: Transaction) => void;
}

const INITIAL_FILTERS: TransactionFilters = {
  search: '',
  type: 'all',
  category: 'all',
  startDate: '',
  endDate: '',
};

export const TransactionsPage: React.FC<TransactionsPageProps> = ({
  onOpenAdd,
  onEditTransaction,
}) => {
  const { transactions, deleteTransaction, todayISO } = useMoneyWise();
  const [filters, setFilters] = useState<TransactionFilters>(INITIAL_FILTERS);
  const [pendingDelete, setPendingDelete] = useState<Transaction | null>(null);

  const allCategoryOptions = useMemo(() => {
    const set = new Set<string>([...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES]);
    transactions.forEach((t) => set.add(t.category));
    return Array.from(set);
  }, [transactions]);

  const filteredTransactions = useMemo(
    () => filterTransactions(transactions, filters),
    [transactions, filters]
  );

  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.type !== 'all' ||
    filters.category !== 'all' ||
    filters.startDate !== '' ||
    filters.endDate !== '';

  const handleClearFilters = () => setFilters(INITIAL_FILTERS);

  return (
    <div className="space-y-5">
      {/* Header Row */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Transaction History
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Showing{' '}
            <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
              {filteredTransactions.length}
            </span>{' '}
            of{' '}
            <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">
              {transactions.length}
            </span>{' '}
            matching records (newest first)
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAdd}
          className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold whitespace-nowrap text-white transition-colors hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-emerald-600 sm:min-h-[42px]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Transaction</span>
        </button>
      </div>

      {/* F4 Search and Filter Bar */}
      <section
        aria-label="Search and filter transactions"
        className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-[#101827]"
      >
        <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 xl:grid-cols-12">
          {/* Search input */}
          <div className="min-[360px]:col-span-2 xl:col-span-4">
            <label
              htmlFor="tx-search"
              className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400"
            >
              Search note or category
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="tx-search"
                type="search"
                value={filters.search}
                onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value }))}
                placeholder="Search snacks, metro, pocket money..."
                className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-base text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 sm:min-h-[40px] sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          {/* Type Filter */}
          <div className="min-w-0 xl:col-span-2">
            <label
              htmlFor="tx-filter-type"
              className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400"
            >
              Type
            </label>
            <AnimatedSelect
              id="tx-filter-type"
              value={filters.type}
              options={[
                { value: 'all', label: 'All Types' },
                { value: 'income', label: 'Money In' },
                { value: 'expense', label: 'Money Out' },
              ]}
              onChange={(val) =>
                setFilters((f) => ({
                  ...f,
                  type: val as TransactionFilters['type'],
                }))
              }
            />
          </div>

          {/* Category Filter */}
          <div className="min-w-0 xl:col-span-2">
            <label
              htmlFor="tx-filter-category"
              className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400"
            >
              Category
            </label>
            <AnimatedSelect
              id="tx-filter-category"
              value={filters.category}
              options={[
                { value: 'all', label: 'All Categories' },
                ...allCategoryOptions.map((cat) => ({ value: cat, label: cat })),
              ]}
              onChange={(val) => setFilters((f) => ({ ...f, category: val }))}
            />
          </div>

          {/* Start Date */}
          <div className="min-w-0 min-[360px]:col-span-2 min-[414px]:col-span-1 xl:col-span-2">
            <label
              htmlFor="tx-filter-start"
              className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400"
            >
              Start Date
            </label>
            <input
              id="tx-filter-start"
              type="date"
              max={todayISO}
              value={filters.startDate}
              onChange={(e) => setFilters((f) => ({ ...f, startDate: e.target.value }))}
              className="min-h-[44px] w-full min-w-0 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-base text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 sm:min-h-[40px] sm:px-3 sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          {/* End Date */}
          <div className="min-w-0 min-[360px]:col-span-2 min-[414px]:col-span-1 xl:col-span-2">
            <label
              htmlFor="tx-filter-end"
              className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-400"
            >
              End Date
            </label>
            <input
              id="tx-filter-end"
              type="date"
              max={todayISO}
              value={filters.endDate}
              onChange={(e) => setFilters((f) => ({ ...f, endDate: e.target.value }))}
              className="min-h-[44px] w-full min-w-0 rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-base text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 sm:min-h-[40px] sm:px-3 sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        {filters.startDate && filters.endDate && filters.startDate > filters.endDate && (
          <p className="mt-2.5 text-xs font-medium text-amber-700 dark:text-amber-300">
            Start date is after End date — adjust the date range to see matching transactions.
          </p>
        )}

        <AnimatePresence>
          {hasActiveFilters && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: 'easeOut' }}
              className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-slate-800"
            >
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Active filters applied ({filteredTransactions.length} matching)
              </span>
              <button
                type="button"
                onClick={handleClearFilters}
                className="flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 sm:min-h-[34px] sm:py-1 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                <FilterX className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Clear All Filters</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      {/* Transaction List / Empty State */}
      {filteredTransactions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-[#101827]">
          <p className="text-base font-semibold text-slate-900 dark:text-white">
            {transactions.length === 0
              ? 'No transactions saved yet'
              : 'No matching transactions found'}
          </p>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {transactions.length === 0
              ? 'Add your first pocket money receipt or daily expense to start tracking.'
              : 'Try adjusting your search query, category, or date range.'}
          </p>
          <div className="mt-4 flex justify-center gap-3">
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={handleClearFilters}
                className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 sm:min-h-[40px] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                Clear All Filters
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpenAdd}
                className="min-h-[44px] rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 sm:min-h-[40px]"
              >
                Add First Transaction
              </button>
            )}
          </div>
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden overflow-hidden rounded-xl border border-slate-200 bg-white md:block dark:border-slate-800 dark:bg-[#101827]">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-400">
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Type</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Note</th>
                    <th className="px-4 py-3 text-right">Amount</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredTransactions.map((tx) => {
                    const isInc = tx.type === 'income';
                    return (
                      <tr
                        key={tx.id}
                        className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-900/40"
                      >
                        <td className="px-4 py-3 font-mono text-xs whitespace-nowrap text-slate-600 tabular-nums dark:text-slate-400">
                          {formatDisplayDate(tx.date)}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                              isInc
                                ? 'text-emerald-700 dark:text-emerald-400'
                                : 'text-rose-700 dark:text-rose-400'
                            }`}
                          >
                            {isInc ? (
                              <ArrowDownLeft className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            <span>{isInc ? 'Money In' : 'Money Out'}</span>
                          </span>
                        </td>
                        <td className="px-4 py-3 font-medium whitespace-nowrap text-slate-900 dark:text-slate-100">
                          {tx.category}
                        </td>
                        <td className="max-w-[160px] truncate px-4 py-3 text-slate-600 lg:max-w-xs dark:text-slate-400">
                          {tx.note || '—'}
                        </td>
                        <td
                          className={`px-4 py-3 text-right font-mono font-semibold whitespace-nowrap tabular-nums ${
                            isInc
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {isInc ? '+' : '-'}
                          {formatINR(tx.amount)}
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onEditTransaction(tx)}
                              aria-label={`Edit ${tx.category} transaction on ${tx.date}`}
                              className="flex h-10 w-10 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-emerald-600 lg:h-8 lg:w-8 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setPendingDelete(tx)}
                              aria-label={`Delete ${tx.category} transaction on ${tx.date}`}
                              className="flex h-10 w-10 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-rose-600 lg:h-8 lg:w-8 dark:text-slate-400 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile Card List (No horizontal overflow, touch-friendly) */}
          <div className="space-y-3 md:hidden">
            {filteredTransactions.map((tx) => {
              const isInc = tx.type === 'income';
              return (
                <article
                  key={tx.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-[#101827]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                          isInc
                            ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400'
                            : 'bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400'
                        }`}
                      >
                        {isInc ? (
                          <ArrowDownLeft className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                          {tx.category}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {isInc ? 'Money In' : 'Money Out'} · {formatDisplayDate(tx.date)}
                        </p>
                      </div>
                    </div>

                    <p
                      className={`shrink-0 font-mono text-base font-semibold tabular-nums ${
                        isInc
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-slate-900 dark:text-slate-100'
                      }`}
                    >
                      {isInc ? '+' : '-'}
                      {formatINR(tx.amount)}
                    </p>
                  </div>

                  {tx.note && (
                    <p className="mt-2.5 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                      {tx.note}
                    </p>
                  )}

                  <div className="mt-3 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => onEditTransaction(tx)}
                      className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPendingDelete(tx)}
                      className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-rose-200 px-3 py-2 text-xs font-medium text-rose-700 hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-300 dark:hover:bg-rose-950/50"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}

      {/* Confirmation Dialog for Delete (F3) */}
      <ConfirmDialog
        open={pendingDelete !== null}
        title="Delete Transaction"
        description={
          pendingDelete
            ? `Are you sure you want to delete this ${pendingDelete.category} entry of ${formatINR(pendingDelete.amount)} on ${formatDisplayDate(pendingDelete.date)}? All balances and charts will recalculate immediately.`
            : ''
        }
        confirmLabel="Delete Transaction"
        onConfirm={() => {
          if (pendingDelete) {
            deleteTransaction(pendingDelete.id);
            setPendingDelete(null);
          }
        }}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
};
