import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowLeftRight,
  Award,
  BarChart3,
  BotMessageSquare,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Info,
  LayoutDashboard,
  Menu,
  Moon,
  Plus,
  Settings as SettingsIcon,
  Sun,
  Target,
  User,
  Wallet,
  X,
} from 'lucide-react';
import { ConfirmDialog } from './ConfirmDialog';
import { useMoneyWise } from '../context/MoneyWiseContext';
import { PageId } from '../types/finance';
import { formatDisplayDate } from '../utils/dateUtils';

interface AppShellProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  onOpenAddTransaction: () => void;
  children: React.ReactNode;
}

interface NavItem {
  id: PageId;
  label: string;
  shortLabel: string;
  icon: React.ComponentType<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Overview', shortLabel: 'Overview', icon: LayoutDashboard },
  { id: 'transactions', label: 'Transactions', shortLabel: 'Transactions', icon: ArrowLeftRight },
  { id: 'analytics', label: 'Analytics', shortLabel: 'Analytics', icon: BarChart3 },
  { id: 'goals', label: 'Savings Goals', shortLabel: 'Goals', icon: Target },
  { id: 'budget', label: 'Budget Planner', shortLabel: 'Budget', icon: Wallet },
  { id: 'achievements', label: 'Achievements', shortLabel: 'Badges', icon: Award },
  { id: 'coach', label: 'Money Coach', shortLabel: 'Coach', icon: BotMessageSquare },
  { id: 'settings', label: 'Settings', shortLabel: 'Settings', icon: SettingsIcon },
];

const PRIMARY_MOBILE_IDS: PageId[] = ['overview', 'transactions', 'analytics', 'goals'];

export const AppShell: React.FC<AppShellProps> = ({
  activePage,
  onNavigate,
  onOpenAddTransaction,
  children,
}) => {
  const {
    resolvedTheme,
    toggleThemeQuick,
    todayISO,
    settings,
    clearDemoData,
    storageWarning,
    dismissStorageWarning,
    toast,
    dismissToast,
  } = useMoneyWise();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [confirmClearDemo, setConfirmClearDemo] = useState(false);

  useEffect(() => {
    if (!mobileDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileDrawerOpen]);

  const currentNavItem = NAV_ITEMS.find((i) => i.id === activePage) ?? NAV_ITEMS[0];
  const secondaryMobileItems = NAV_ITEMS.filter(
    (item) => !PRIMARY_MOBILE_IDS.includes(item.id)
  );
  const isSecondaryActive = secondaryMobileItems.some((i) => i.id === activePage);

  const handleMobileNav = (page: PageId) => {
    onNavigate(page);
    setMobileDrawerOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-[#0B111E] dark:text-slate-100">
      {/* Desktop Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-slate-200 bg-[#101827] text-slate-100 transition-all duration-200 lg:flex dark:border-slate-800 ${
          collapsed ? 'w-[76px]' : 'w-[248px]'
        }`}
        aria-label="Primary navigation"
      >
        {/* Brand lockup */}
        <div className="flex h-16 items-center justify-between border-b border-slate-800 px-4">
          <button
            type="button"
            onClick={() => onNavigate('overview')}
            className="flex items-center gap-3 overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-emerald-500"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white shadow-xs">
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1" />
                <path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4" />
              </svg>
            </span>
            {!collapsed && (
              <span className="min-w-0">
                <span className="block truncate font-display text-base font-bold tracking-tight text-white">
                  MoneyWise
                </span>
                <span className="block truncate text-[11px] font-medium text-amber-400">
                  by Shyam
                </span>
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-800 hover:text-white focus-visible:outline-2 focus-visible:outline-emerald-500"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activePage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                title={collapsed ? item.label : undefined}
                aria-current={active ? 'page' : undefined}
                className={`flex min-h-[42px] w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-emerald-500 ${
                  active
                    ? 'bg-emerald-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                } ${collapsed ? 'justify-center px-2' : ''}`}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {!collapsed && (
                  <span className="truncate whitespace-nowrap">{item.label}</span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Tagline footer inside sidebar */}
        {!collapsed && (
          <div className="border-t border-slate-800 px-4 py-3">
            <p className="text-xs font-medium text-slate-300">
              Track smarter. Save better.
            </p>
            <p className="mt-0.5 text-[11px] text-slate-400">
              Achieve more · IAIB 2026
            </p>
          </div>
        )}
      </aside>

      {/* Main Column */}
      <div
        className={`flex min-h-screen min-w-0 flex-col transition-all duration-200 ${
          collapsed ? 'lg:pl-[76px]' : 'lg:pl-[248px]'
        }`}
      >
        {/* Top Bar (Compact 52px on mobile, 64px on desktop) */}
        <header className="sticky top-0 z-20 flex h-[52px] items-center justify-between gap-2 border-b border-slate-200 bg-white/95 px-3 backdrop-blur-xs min-[360px]:px-4 lg:h-16 lg:gap-3 lg:px-8 dark:border-slate-800 dark:bg-[#101827]/95">
          {/* Left: Brand on mobile, Page heading + date on desktop */}
          <div className="flex min-w-0 items-center gap-2.5 lg:gap-3">
            <button
              type="button"
              onClick={() => onNavigate('overview')}
              className="flex min-h-[44px] items-center gap-2 rounded-lg pr-1 lg:hidden"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-600 text-white">
                <Wallet className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="min-w-0 text-left">
                <span className="block truncate font-display text-sm font-bold whitespace-nowrap text-slate-900 dark:text-white">
                  MoneyWise
                </span>
              </span>
            </button>

            <span className="hidden truncate text-xs font-medium text-slate-500 sm:inline lg:hidden dark:text-slate-400">
              · {currentNavItem.label}
            </span>

            <div className="hidden min-w-0 items-center gap-3 lg:flex">
              <h1 className="truncate font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                {currentNavItem.label}
              </h1>
              <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
                ·
              </span>
              <span className="flex items-center gap-1.5 text-xs font-medium whitespace-nowrap text-slate-500 dark:text-slate-400">
                <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{formatDisplayDate(todayISO)}</span>
              </span>
            </div>
          </div>

          {/* Right: Theme switch, Quick Add, Decorative Student Profile */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={toggleThemeQuick}
              aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} theme`}
              title={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} theme`}
              className="flex h-11 w-11 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-emerald-600 lg:h-10 lg:w-10 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700 dark:hover:text-white"
            >
              {resolvedTheme === 'dark' ? (
                <Sun className="h-4 w-4 text-amber-400" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenAddTransaction}
              className="flex min-h-[44px] items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-semibold whitespace-nowrap text-white transition-colors hover:bg-emerald-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 min-[360px]:px-3.5 sm:px-4 sm:text-sm lg:h-10 lg:min-h-[40px]"
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden min-[360px]:inline">Quick Add</span>
              <span className="min-[360px]:hidden">Add</span>
            </button>

            {/* Decorative Student Profile Icon (No account system) */}
            <div
              className="hidden h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-slate-100 text-slate-700 sm:flex dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              title="Student Workspace (Local Browser Storage)"
              aria-label="Student profile icon"
            >
              <User className="h-4 w-4" aria-hidden="true" />
            </div>
          </div>
        </header>

        {/* Main Content Viewport (Extra bottom padding on mobile so bottom bar never covers content) */}
        <main className="mx-auto w-full max-w-[1320px] flex-1 px-3 pt-4 pb-24 min-[360px]:px-4 sm:px-6 sm:pt-5 lg:px-8 lg:pt-6 lg:pb-10">
          {/* Storage warning if any */}
          {storageWarning && (
            <div
              role="alert"
              className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
            >
              <span className="min-w-0 flex-1">{storageWarning}</span>
              <button
                type="button"
                onClick={dismissStorageWarning}
                aria-label="Dismiss storage warning"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-amber-800 transition-colors hover:bg-amber-200/60 dark:text-amber-200 dark:hover:bg-amber-900/60"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Demo Data Banner (clearly labeled with visible Clear Demo Data action) */}
          {settings.isDemoData && (
            <div className="mb-5 flex flex-col justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 sm:flex-row sm:items-center dark:border-amber-900/60 dark:bg-amber-950/30">
              <div className="text-sm text-amber-950 dark:text-amber-200">
                <span className="font-semibold">Demo Data Active:</span>{' '}
                <span className="text-amber-800 dark:text-amber-300">
                  Sample student records are loaded so you can explore charts, alerts, and goals immediately.
                </span>
              </div>
              <button
                type="button"
                onClick={() => setConfirmClearDemo(true)}
                className="min-h-[44px] shrink-0 self-start rounded-lg border border-amber-300 bg-white px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap text-amber-900 transition-colors hover:bg-amber-100 focus-visible:outline-2 focus-visible:outline-amber-600 sm:min-h-[38px] sm:self-auto dark:border-amber-800 dark:bg-slate-900 dark:text-amber-200 dark:hover:bg-slate-800"
              >
                Clear Demo Data
              </button>
            </div>
          )}

          {children}
        </main>
      </div>

      <ConfirmDialog
        open={confirmClearDemo}
        title="Clear Demo Data"
        description="This removes all sample demo transactions and demo goals while keeping any entries you added yourself."
        confirmLabel="Clear Demo Data"
        tone="warning"
        onConfirm={() => {
          clearDemoData();
          setConfirmClearDemo(false);
        }}
        onCancel={() => setConfirmClearDemo(false)}
      />

      {/* Mobile Bottom Navigation (56px + safe-area to stay compact and touch-friendly) */}
      <nav
        className="fixed inset-x-0 bottom-0 z-30 grid min-h-[56px] grid-cols-5 items-center border-t border-slate-200 bg-white/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur-xs lg:hidden dark:border-slate-800 dark:bg-[#101827]/95"
        aria-label="Mobile navigation"
      >
        {PRIMARY_MOBILE_IDS.map((id) => {
          const item = NAV_ITEMS.find((n) => n.id === id)!;
          const Icon = item.icon;
          const active = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleMobileNav(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex min-h-[48px] min-w-0 flex-col items-center justify-center gap-0.5 rounded-lg px-0.5 text-[10px] font-medium tracking-tight transition-colors focus-visible:outline-2 focus-visible:outline-emerald-600 min-[390px]:text-[11px] ${
                active
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute top-0.5 h-0.5 w-6 rounded-full bg-emerald-600 dark:bg-emerald-400"
                />
              )}
              <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="max-w-full truncate">{item.shortLabel}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileDrawerOpen((o) => !o)}
          aria-expanded={mobileDrawerOpen}
          className={`relative flex min-h-[48px] min-w-0 flex-col items-center justify-center gap-0.5 rounded-lg px-0.5 text-[10px] font-medium tracking-tight transition-colors focus-visible:outline-2 focus-visible:outline-emerald-600 min-[390px]:text-[11px] ${
            isSecondaryActive || mobileDrawerOpen
              ? 'text-emerald-600 dark:text-emerald-400'
              : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
          }`}
        >
          {(isSecondaryActive || mobileDrawerOpen) && (
            <span
              aria-hidden="true"
              className="absolute top-0.5 h-0.5 w-6 rounded-full bg-emerald-600 dark:bg-emerald-400"
            />
          )}
          <Menu className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>More</span>
        </button>
      </nav>

      {/* Mobile "More" Drawer */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <motion.div
            className="fixed inset-0 z-40 flex items-end bg-slate-950/50 lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-more-menu-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            onClick={() => setMobileDrawerOpen(false)}
          >
            <motion.div
              className="w-full rounded-t-2xl border-t border-slate-200 bg-white px-4 pt-3 pb-[max(1.5rem,calc(env(safe-area-inset-bottom)+1rem))] shadow-2xl min-[360px]:px-5 dark:border-slate-800 dark:bg-[#101827]"
              initial={{ y: 28, opacity: 0.9 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 28, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                aria-hidden="true"
                className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-300 dark:bg-slate-700"
              />
              <div className="mb-4 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <h2
                    id="mobile-more-menu-title"
                    className="truncate font-display text-base font-semibold text-slate-900 dark:text-white"
                  >
                    MoneyWise by Shyam
                  </h2>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    Track smarter. Save better. Achieve more.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  aria-label="Close menu"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2.5 min-[360px]:grid-cols-2">
                {secondaryMobileItems.map((item) => {
                  const Icon = item.icon;
                  const active = activePage === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleMobileNav(item.id)}
                      className={`flex min-h-[48px] items-center gap-3 rounded-xl border px-3.5 py-2.5 text-left text-sm font-medium transition-colors ${
                        active
                          ? 'border-emerald-600 bg-emerald-50 text-emerald-700 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-300'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Global Toast Feedback with subtle success icon pop */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className={`fixed inset-x-3 bottom-[68px] z-50 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-sm font-medium shadow-lg min-[360px]:inset-x-4 sm:left-auto sm:right-4 sm:max-w-sm lg:bottom-6 ${
              toast.type === 'error'
                ? 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950 dark:text-rose-100'
                : toast.type === 'info'
                  ? 'border-slate-200 bg-white text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
                  : 'border-emerald-300 bg-emerald-50 text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-100'
            }`}
          >
            <motion.span
              initial={{ scale: 0.65, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="shrink-0"
            >
              {toast.type === 'error' ? (
                <AlertCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" aria-hidden="true" />
              ) : toast.type === 'info' ? (
                <Info className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              )}
            </motion.span>
            <span className="min-w-0 flex-1">{toast.message}</span>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss notification"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg opacity-70 hover:opacity-100 sm:h-7 sm:w-7"
            >
              <X className="h-4 w-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
