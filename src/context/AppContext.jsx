import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import mockTransactions from '../data/transactions';

const AppContext = createContext();

const DEFAULT_FILTERS = {
  search: '',
  category: '',
  type: '',
  dateRange: { start: '', end: '' },
  sortBy: 'date-desc',
};

export function AppProvider({ children }) {
  // ── Theme ──
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('finvue-theme') || 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('finvue-theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === 'light' ? 'dark' : 'light'));

  // ── Role ──
  const [role, setRole] = useState('viewer');

  // ── Sidebar ──
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const toggleSidebar = () => setSidebarOpen((o) => !o);

  // ── Transactions ──
  const [transactions, setTransactions] = useState(mockTransactions);

  const addTransaction = useCallback((transaction) => {
    setTransactions((prev) => [
      { ...transaction, id: `TXN-${String(prev.length + 1).padStart(3, '0')}` },
      ...prev,
    ]);
  }, []);

  const editTransaction = useCallback((id, updatedData) => {
    setTransactions((prev) =>
      prev.map((tx) => (tx.id === id ? { ...tx, ...updatedData } : tx))
    );
  }, []);

  const deleteTransaction = useCallback((id) => {
    setTransactions((prev) => prev.filter((tx) => tx.id !== id));
  }, []);

  // ── Filters ──
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  const setFilter = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
  }, []);

  return (
    <AppContext.Provider
      value={{
        // theme
        theme,
        toggleTheme,
        // role
        role,
        setRole,
        // sidebar
        sidebarOpen,
        toggleSidebar,
        // transactions
        transactions,
        addTransaction,
        editTransaction,
        deleteTransaction,
        // filters
        filters,
        setFilter,
        resetFilters,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
