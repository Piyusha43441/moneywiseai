import React, { useRef, useState } from 'react';
import {
  Download,
  FileJson,
  FileSpreadsheet,
  Info,
  Monitor,
  Moon,
  RotateCcw,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useMoneyWise } from '../context/MoneyWiseContext';
import { ThemeMode } from '../types/finance';
import { exportAllDataToJSON, exportTransactionsToCSV } from '../utils/storage';

export const SettingsPage: React.FC = () => {
  const {
    transactions,
    goals,
    settings,
    setTheme,
    clearDemoData,
    resetDemoData,
    clearAllLocalData,
    importAllData,
    notify,
  } = useMoneyWise();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [confirmClearDemo, setConfirmClearDemo] = useState(false);
  const [confirmClearAll, setConfirmClearAll] = useState(false);
  const [confirmResetDemo, setConfirmResetDemo] = useState(false);
  const [importFeedback, setImportFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const triggerDownload = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleExportCSV = () => {
    const csv = exportTransactionsToCSV(transactions);
    const dateSlug = new Date().toISOString().slice(0, 10);
    triggerDownload(csv, `moneywise-transactions-${dateSlug}.csv`, 'text/csv;charset=utf-8;');
    notify(`Exported ${transactions.length} transactions to CSV.`, 'success');
  };

  const handleExportJSON = () => {
    const json = exportAllDataToJSON(transactions, goals, settings);
    const dateSlug = new Date().toISOString().slice(0, 10);
    triggerDownload(json, `moneywise-backup-${dateSlug}.json`, 'application/json');
    notify('Full MoneyWise JSON backup exported.', 'success');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const result = importAllData(text);
      setImportFeedback(result);
    };
    reader.onerror = () => {
      setImportFeedback({ ok: false, message: 'Failed to read selected file.' });
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const themeOptions: Array<{ id: ThemeMode; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { id: 'light', label: 'Light', icon: Sun },
    { id: 'dark', label: 'Dark', icon: Moon },
    { id: 'system', label: 'System', icon: Monitor },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
          Settings & Data Management
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Customize appearance, export backups, import records, or reset local browser storage.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Theme & Currency */}
        <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-[#101827]">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Appearance & Currency
          </h3>

          <div className="mt-4">
            <span className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Color Theme
            </span>
            <div className="mt-2 grid grid-cols-3 gap-1.5 rounded-lg bg-slate-100 p-1 sm:gap-2 dark:bg-slate-900">
              {themeOptions.map((opt) => {
                const Icon = opt.icon;
                const active = settings.theme === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setTheme(opt.id)}
                    className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-md px-2 py-2 text-xs font-semibold transition-colors sm:min-h-[40px] sm:gap-2 sm:px-3 ${
                      active
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-emerald-600 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 rounded-lg bg-slate-50 p-3.5 dark:bg-slate-900/70">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Primary Currency
              </span>
              <span className="font-mono text-sm font-semibold text-slate-900 dark:text-white">
                INR (₹)
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              All amounts are formatted using Indian numbering (en-IN).
            </p>
          </div>
        </section>

        {/* Export & Import */}
        <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-[#101827]">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Export & Import Backups
          </h3>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Download your transactions as CSV for spreadsheets or export/import a full validated JSON backup.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={handleExportCSV}
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 sm:min-h-[42px] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              <FileSpreadsheet className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span>Export CSV</span>
              <Download className="h-3.5 w-3.5 opacity-60" />
            </button>

            <button
              type="button"
              onClick={handleExportJSON}
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 sm:min-h-[42px] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
            >
              <FileJson className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              <span>Export JSON</span>
              <Download className="h-3.5 w-3.5 opacity-60" />
            </button>
          </div>

          <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
              id="json-import-input"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#101827] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-800 sm:min-h-[42px] dark:bg-emerald-600 dark:hover:bg-emerald-700"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>Import Valid JSON Backup</span>
            </button>

            {importFeedback && (
              <p
                role="status"
                className={`mt-2.5 text-xs font-medium ${
                  importFeedback.ok
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {importFeedback.message}
              </p>
            )}
          </div>
        </section>

        {/* Data Reset & Danger Zone */}
        <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-[#101827]">
          <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Local Storage Controls
          </h3>
          <p className="mt-1 break-words text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            Data is stored exclusively in this browser&apos;s{' '}
            <code className="font-mono text-[11px]">localStorage</code> (specific to this browser and device) under{' '}
            <code className="font-mono text-[11px]">moneywise_transactions_v1</code>,{' '}
            <code className="font-mono text-[11px]">moneywise_goals_v1</code>, and{' '}
            <code className="font-mono text-[11px]">moneywise_settings_v1</code>. Use Export JSON to move data between devices.
          </p>

          <div className="mt-4 grid grid-cols-1 gap-2.5 sm:flex sm:flex-wrap sm:gap-3">
            {settings.isDemoData && (
              <button
                type="button"
                onClick={() => setConfirmClearDemo(true)}
                className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 sm:min-h-[42px] sm:justify-start dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
              >
                <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Clear Demo Data</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setConfirmResetDemo(true)}
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-sm font-medium text-amber-900 transition-colors hover:bg-amber-100 sm:min-h-[42px] sm:justify-start dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200 dark:hover:bg-amber-950/70"
            >
              <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Reset Demo Data</span>
            </button>

            <button
              type="button"
              onClick={() => setConfirmClearAll(true)}
              className="flex min-h-[44px] items-center justify-center gap-2 rounded-lg border border-rose-300 bg-rose-50 px-4 py-2 text-sm font-medium text-rose-800 transition-colors hover:bg-rose-100 sm:min-h-[42px] sm:justify-start dark:border-rose-900/70 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-950/70"
            >
              <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Clear All Local Data</span>
            </button>
          </div>
        </section>

        {/* About MoneyWise */}
        <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-[#101827]">
          <div className="flex items-center gap-2">
            <Info className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              About MoneyWise by Shyam
            </h3>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            <strong>MoneyWise — Pocket Money &amp; Savings Tracker</strong> is built for the{' '}
            <strong>IAIB 2026 Competition</strong> to help students understand spending habits, record pocket money, control monthly budgets, and achieve savings goals.
          </p>
          <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
            Tagline: &ldquo;Track smarter. Save better. Achieve more.&rdquo; · 100% browser-based · Zero external accounts or paid APIs.
          </p>
        </section>
      </div>

      <ConfirmDialog
        open={confirmClearDemo}
        title="Clear Demo Data"
        description="This removes sample demo transactions and demo goals while keeping any entries you added yourself."
        confirmLabel="Clear Demo Data"
        tone="warning"
        onConfirm={() => {
          clearDemoData();
          setConfirmClearDemo(false);
        }}
        onCancel={() => setConfirmClearDemo(false)}
      />

      <ConfirmDialog
        open={confirmResetDemo}
        title="Reset Demo Data"
        description="This will replace your current transactions, goals, and monthly budget with the fresh IAIB 2026 sample student dataset."
        confirmLabel="Reset Demo Data"
        tone="warning"
        onConfirm={() => {
          resetDemoData();
          setConfirmResetDemo(false);
        }}
        onCancel={() => setConfirmResetDemo(false)}
      />

      <ConfirmDialog
        open={confirmClearAll}
        title="Clear All Local Data"
        description="This permanently removes all transactions, savings goals, and your monthly budget from browser localStorage. Consider exporting a JSON backup first."
        confirmLabel="Clear All Data"
        tone="danger"
        onConfirm={() => {
          clearAllLocalData();
          setConfirmClearAll(false);
        }}
        onCancel={() => setConfirmClearAll(false)}
      />
    </div>
  );
};
