import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowDownLeft, ArrowUpRight, CheckCircle2, X } from 'lucide-react';
import { AnimatedSelect } from './AnimatedSelect';
import { useMoneyWise } from '../context/MoneyWiseContext';
import {
  EXPENSE_CATEGORIES,
  INCOME_CATEGORIES,
  Transaction,
  TransactionType,
} from '../types/finance';
import { validateTransactionInput } from '../utils/finance';

interface TransactionModalProps {
  open: boolean;
  editingTransaction: Transaction | null;
  defaultType?: TransactionType;
  onClose: () => void;
}

export const TransactionModal: React.FC<TransactionModalProps> = ({
  open,
  editingTransaction,
  defaultType = 'expense',
  onClose,
}) => {
  const { addTransaction, updateTransaction, todayISO } = useMoneyWise();

  const [type, setType] = useState<TransactionType>(defaultType);
  const [date, setDate] = useState<string>(todayISO);
  const [category, setCategory] = useState<string>('');
  const [amount, setAmount] = useState<string>('');
  const [note, setNote] = useState<string>('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [wasEditing, setWasEditing] = useState<boolean>(false);
  const formRef = useRef<HTMLFormElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setWasEditing(Boolean(editingTransaction));
    if (editingTransaction) {
      setType(editingTransaction.type);
      setDate(editingTransaction.date);
      setCategory(editingTransaction.category);
      setAmount(String(editingTransaction.amount));
      setNote(editingTransaction.note);
    } else {
      setType(defaultType);
      setDate(todayISO);
      setCategory(
        defaultType === 'income' ? INCOME_CATEGORIES[0] : EXPENSE_CATEGORIES[0]
      );
      setAmount('');
      setNote('');
    }
    setErrors({});
    setSubmitError(null);
  }, [open, editingTransaction, defaultType, todayISO]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const categories = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;

  const handleTypeSwitch = (nextType: TransactionType) => {
    setType(nextType);
    const allowed: readonly string[] =
      nextType === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES;
    if (!allowed.includes(category)) {
      setCategory(allowed[0]);
    }
    setErrors((prev) => ({ ...prev, category: '' }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const validation = validateTransactionInput(
      { date, type, category, amount, note },
      todayISO
    );

    if (!validation.valid) {
      const nextErrors: Record<string, string> = {};
      Object.entries(validation.errors).forEach(([k, v]) => {
        if (v) nextErrors[k] = v;
      });
      setErrors(nextErrors);
      window.requestAnimationFrame(() => {
        const firstErrorEl = formRef.current?.querySelector('[data-error="true"]');
        firstErrorEl?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
      return;
    }

    const res = editingTransaction
      ? updateTransaction(editingTransaction.id, { date, type, category, amount, note })
      : addTransaction({ date, type, category, amount, note });

    if (!res.ok) {
      setSubmitError(res.error ?? 'Could not save transaction.');
      return;
    }

    onClose();
  };

  const isIncome = type === 'income';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="tx-modal-title"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: 'easeOut' }}
          onClick={onClose}
        >
          <motion.div
            className="flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-2xl border border-slate-200 bg-white shadow-xl sm:max-h-[90vh] sm:max-w-lg sm:rounded-xl dark:border-slate-800 dark:bg-[#101827]"
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.98 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Mobile Sheet Handle + Header */}
            <div className="shrink-0 border-b border-slate-200 px-4 pt-2.5 pb-3.5 sm:px-6 sm:pt-5 sm:pb-4 dark:border-slate-800">
              <div
                aria-hidden="true"
                className="mx-auto mb-2.5 h-1 w-10 rounded-full bg-slate-300 sm:hidden dark:bg-slate-700"
              />
              <div className="flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <h2
                    id="tx-modal-title"
                    className="truncate text-lg font-semibold text-slate-900 dark:text-slate-100"
                  >
                    {wasEditing ? 'Edit Transaction' : 'Add Transaction'}
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    Record pocket money received or expenses spent in INR.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close transaction dialog"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-emerald-600 sm:h-9 sm:w-9 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <form
              ref={formRef}
              onSubmit={handleSubmit}
              noValidate
              className="flex min-h-0 flex-1 flex-col"
            >
              {/* Scrollable Form Fields (keyboard-safe on small screens) */}
              <div className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain px-4 py-4 sm:px-6 sm:py-5">
                {/* Type Switch */}
                <div>
                  <span className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    Transaction Type
                  </span>
                  <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1 dark:bg-slate-900">
                    <button
                      type="button"
                      onClick={() => handleTypeSwitch('income')}
                      className={`flex min-h-[46px] items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-emerald-600 sm:min-h-[42px] ${
                        isIncome
                          ? 'bg-emerald-600 text-white shadow-xs'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                      }`}
                    >
                      <ArrowDownLeft className="h-4 w-4" aria-hidden="true" />
                      <span>Money In</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTypeSwitch('expense')}
                      className={`flex min-h-[46px] items-center justify-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-emerald-600 sm:min-h-[42px] ${
                        !isIncome
                          ? 'bg-slate-900 text-white shadow-xs dark:bg-rose-600'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                      }`}
                    >
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      <span>Money Out</span>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {/* Date */}
                  <div data-error={errors.date ? 'true' : undefined}>
                    <label
                      htmlFor="tx-date"
                      className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                    >
                      Date
                    </label>
                    <input
                      id="tx-date"
                      type="date"
                      max={todayISO}
                      value={date}
                      onChange={(e) => {
                        setDate(e.target.value);
                        setErrors((prev) => ({ ...prev, date: '' }));
                      }}
                      className="min-h-[44px] w-full min-w-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 sm:min-h-[42px] sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                      required
                    />
                    {errors.date && (
                      <p role="alert" className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                        {errors.date}
                      </p>
                    )}
                  </div>

                  {/* Amount */}
                  <div data-error={errors.amount ? 'true' : undefined}>
                    <label
                      htmlFor="tx-amount"
                      className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                    >
                      Amount (INR)
                    </label>
                    <div className="relative">
                      <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 font-mono text-base font-semibold text-slate-500 sm:text-sm dark:text-slate-400">
                        ₹
                      </span>
                      <input
                        id="tx-amount"
                        type="number"
                        inputMode="decimal"
                        step="any"
                        min="0.01"
                        placeholder="0.00"
                        value={amount}
                        onChange={(e) => {
                          setAmount(e.target.value);
                          setErrors((prev) => ({ ...prev, amount: '' }));
                        }}
                        className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-7 font-mono text-base text-slate-900 tabular-nums focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 sm:min-h-[42px] sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                        required
                      />
                    </div>
                    {errors.amount && (
                      <p role="alert" className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                        {errors.amount}
                      </p>
                    )}
                  </div>
                </div>

                {/* Category */}
                <div data-error={errors.category ? 'true' : undefined}>
                  <label
                    htmlFor="tx-category"
                    className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    Category
                  </label>
                  <AnimatedSelect
                    id="tx-category"
                    value={category}
                    placeholder="Select category..."
                    options={categories.map((cat) => ({ value: cat, label: cat }))}
                    onChange={(val) => {
                      setCategory(val);
                      setErrors((prev) => ({ ...prev, category: '' }));
                    }}
                    className="min-h-[44px] sm:min-h-[42px]"
                  />
                  {errors.category && (
                    <p role="alert" className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                      {errors.category}
                    </p>
                  )}
                </div>

                {/* Note */}
                <div data-error={errors.note ? 'true' : undefined}>
                  <label
                    htmlFor="tx-note"
                    className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    Note <span className="font-normal text-slate-400">(optional)</span>
                  </label>
                  <input
                    id="tx-note"
                    type="text"
                    maxLength={160}
                    placeholder={
                      isIncome
                        ? 'e.g., Monthly pocket money from parents'
                        : 'e.g., Lunch with classmates or physics book'
                    }
                    value={note}
                    onChange={(e) => {
                      setNote(e.target.value);
                      setErrors((prev) => ({ ...prev, note: '' }));
                    }}
                    className="min-h-[44px] w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-base text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 sm:min-h-[42px] sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                  {errors.note && (
                    <p role="alert" className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">
                      {errors.note}
                    </p>
                  )}
                </div>

                {submitError && (
                  <div
                    role="alert"
                    className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
                  >
                    {submitError}
                  </div>
                )}
              </div>

              {/* Sticky Footer Actions */}
              <div className="flex shrink-0 items-center justify-end gap-3 border-t border-slate-200 bg-white px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6 sm:py-4 dark:border-slate-800 dark:bg-[#101827]">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[46px] flex-1 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-emerald-600 sm:min-h-[42px] sm:flex-initial dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-lg px-5 py-2 text-sm font-medium text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 sm:min-h-[42px] sm:flex-initial ${
                    isIncome
                      ? 'bg-emerald-600 hover:bg-emerald-700 focus-visible:outline-emerald-600'
                      : 'bg-[#101827] hover:bg-slate-800 focus-visible:outline-slate-900 dark:bg-emerald-600 dark:hover:bg-emerald-700'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    {wasEditing ? 'Save Changes' : 'Save Transaction'}
                  </span>
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
