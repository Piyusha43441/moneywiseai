import React, { useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { AppShell } from './components/AppShell';
import { TransactionModal } from './components/TransactionModal';
import { MoneyWiseProvider } from './context/MoneyWiseContext';
import { AchievementsPage } from './pages/AchievementsPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { BudgetPage } from './pages/BudgetPage';
import { CoachPage } from './pages/CoachPage';
import { GoalsPage } from './pages/GoalsPage';
import { OverviewPage } from './pages/OverviewPage';
import { SettingsPage } from './pages/SettingsPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { PageId, Transaction, TransactionType } from './types/finance';

function MoneyWiseAppContent() {
  const [activePage, setActivePage] = useState<PageId>('overview');
  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<Transaction | null>(null);
  const [defaultTxType, setDefaultTxType] = useState<TransactionType>('expense');

  const openAddTransaction = (type: TransactionType = 'expense') => {
    setEditingTx(null);
    setDefaultTxType(type);
    setTxModalOpen(true);
  };

  const openEditTransaction = (tx: Transaction) => {
    setEditingTx(tx);
    setDefaultTxType(tx.type);
    setTxModalOpen(true);
  };

  const handleNavigate = (page: PageId) => {
    setActivePage(page);
    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }
  };

  return (
    <>
      <AppShell
        activePage={activePage}
        onNavigate={handleNavigate}
        onOpenAddTransaction={() => openAddTransaction('expense')}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={activePage}
            className="min-w-0"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            {activePage === 'overview' && (
              <OverviewPage
                onNavigate={handleNavigate}
                onQuickAdd={openAddTransaction}
                onEditTransaction={openEditTransaction}
              />
            )}
            {activePage === 'transactions' && (
              <TransactionsPage
                onOpenAdd={() => openAddTransaction('expense')}
                onEditTransaction={openEditTransaction}
              />
            )}
            {activePage === 'analytics' && <AnalyticsPage />}
            {activePage === 'goals' && <GoalsPage />}
            {activePage === 'budget' && <BudgetPage />}
            {activePage === 'achievements' && <AchievementsPage />}
            {activePage === 'coach' && <CoachPage />}
            {activePage === 'settings' && <SettingsPage />}
          </motion.div>
        </AnimatePresence>
      </AppShell>

      <TransactionModal
        open={txModalOpen}
        editingTransaction={editingTx}
        defaultType={defaultTxType}
        onClose={() => {
          setTxModalOpen(false);
          setEditingTx(null);
        }}
      />
    </>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <MoneyWiseProvider>
        <MoneyWiseAppContent />
      </MoneyWiseProvider>
    </MotionConfig>
  );
}
