import { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import TransactionModal from '../components/TransactionModal';

const CATEGORIES = ['Food', 'Rent', 'Salary', 'Freelance', 'Transport', 'Entertainment', 'Health', 'Shopping', 'Utilities'];
const PER_PAGE = 8;
const fmt = (n) => n.toLocaleString('en-US', { style: 'currency', currency: 'USD' });

/* ── tiny icons ── */
const SearchIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z"/></svg>
);
const PlusIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15"/></svg>
);
const EditIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="m16.862 4.487 1.687-1.688a1.875 1.875 0 1 1 2.652 2.652L10.582 16.07a4.5 4.5 0 0 1-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 0 1 1.13-1.897l8.932-8.931Zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0 1 15.75 21H5.25A2.25 2.25 0 0 1 3 18.75V8.25A2.25 2.25 0 0 1 5.25 6H10"/></svg>
);
const TrashIcon = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"/></svg>
);
const ChevronLeft = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5"/></svg>
);
const ChevronRight = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5"/></svg>
);

/* ── Empty state ── */
function EmptyFilterState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-text-secondary dark:text-text-secondary-dark">
      <svg className="w-16 h-16 mb-4 opacity-30" fill="none" stroke="currentColor" strokeWidth="1" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3c2.755 0 5.455.232 8.083.678.533.09.917.556.917 1.096v1.044a2.25 2.25 0 0 1-.659 1.591l-5.432 5.432a2.25 2.25 0 0 0-.659 1.591v2.927a2.25 2.25 0 0 1-1.244 2.013L9.75 21v-6.568a2.25 2.25 0 0 0-.659-1.591L3.659 7.409A2.25 2.25 0 0 1 3 5.818V4.774c0-.54.384-1.006.917-1.096A48.32 48.32 0 0 1 12 3Z" />
      </svg>
      <p className="text-sm font-medium">No transactions match your filters</p>
      <p className="text-xs mt-1 opacity-70">Try adjusting your search or filters</p>
    </div>
  );
}

/* ══════════════════════════════════════════
   Transactions Page
   ══════════════════════════════════════════ */
export default function Transactions() {
  const { role, transactions, addTransaction, editTransaction, deleteTransaction, filters, setFilter } = useApp();
  const isAdmin = role === 'admin';

  /* ── Modal state ── */
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null); // null = add, object = edit

  /* ── Pagination state ── */
  const [page, setPage] = useState(1);

  /* ── Filtered & sorted list ── */
  const filtered = useMemo(() => {
    let list = [...transactions];

    // Search
    if (filters.search) {
      const q = filters.search.toLowerCase();
      list = list.filter((tx) => tx.description.toLowerCase().includes(q));
    }
    // Category
    if (filters.category) {
      list = list.filter((tx) => tx.category === filters.category);
    }
    // Type
    if (filters.type) {
      list = list.filter((tx) => tx.type === filters.type);
    }
    // Date range
    if (filters.dateRange.start) {
      list = list.filter((tx) => tx.date >= filters.dateRange.start);
    }
    if (filters.dateRange.end) {
      list = list.filter((tx) => tx.date <= filters.dateRange.end);
    }
    // Sort
    switch (filters.sortBy) {
      case 'date-asc':
        list.sort((a, b) => a.date.localeCompare(b.date));
        break;
      case 'amount-desc':
        list.sort((a, b) => b.amount - a.amount);
        break;
      case 'amount-asc':
        list.sort((a, b) => a.amount - b.amount);
        break;
      case 'category':
        list.sort((a, b) => a.category.localeCompare(b.category));
        break;
      case 'date-desc':
      default:
        list.sort((a, b) => b.date.localeCompare(a.date));
        break;
    }
    return list;
  }, [transactions, filters]);

  // Reset to page 1 when filters change
  useMemo(() => setPage(1), [filtered.length]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const paged = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  /* ── Handlers ── */
  const openAdd = () => { setEditing(null); setModalOpen(true); };
  const openEdit = (tx) => { setEditing(tx); setModalOpen(true); };
  const handleDelete = (id) => {
    if (window.confirm('Delete this transaction?')) deleteTransaction(id);
  };
  const handleSubmit = (data) => {
    if (editing) {
      editTransaction(editing.id, data);
    } else {
      addTransaction(data);
    }
  };

  /* ── Filter control classes ── */
  const inputCls = 'rounded-xl border border-border dark:border-border-dark bg-white dark:bg-gray-900 text-sm text-text-primary dark:text-text-primary-dark px-3 py-2 outline-none focus:ring-2 focus:ring-accent/40 transition-colors';

  return (
    <div className="space-y-5">
      {/* ── Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-text-primary dark:text-text-primary-dark">Transactions</h2>
          <p className="text-text-secondary dark:text-text-secondary-dark mt-0.5 text-sm">
            {filtered.length} transaction{filtered.length !== 1 && 's'} found
          </p>
        </div>
        {isAdmin && (
          <button
            id="add-transaction-btn"
            onClick={openAdd}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-accent hover:bg-accent-light text-white text-sm font-medium shadow-lg shadow-accent/25 transition-all hover:-translate-y-0.5"
          >
            <PlusIcon /> Add Transaction
          </button>
        )}
      </div>

      {/* ── Filter bar ── */}
      <div className="rounded-2xl bg-card dark:bg-card-dark border border-border dark:border-border-dark p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
          {/* Search */}
          <div className="relative xl:col-span-2">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary dark:text-text-secondary-dark"><SearchIcon /></span>
            <input
              id="filter-search"
              type="text"
              placeholder="Search description…"
              value={filters.search}
              onChange={(e) => setFilter('search', e.target.value)}
              className={`${inputCls} w-full pl-9`}
            />
          </div>

          {/* Category */}
          <select
            id="filter-category"
            value={filters.category}
            onChange={(e) => setFilter('category', e.target.value)}
            className={`${inputCls} w-full`}
          >
            <option value="">All Categories</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>

          {/* Type */}
          <select
            id="filter-type"
            value={filters.type}
            onChange={(e) => setFilter('type', e.target.value)}
            className={`${inputCls} w-full`}
          >
            <option value="">All Types</option>
            <option value="income">Income</option>
            <option value="expense">Expense</option>
          </select>

          {/* Date from */}
          <input
            id="filter-date-from"
            type="date"
            value={filters.dateRange.start}
            onChange={(e) => setFilter('dateRange', { ...filters.dateRange, start: e.target.value })}
            className={`${inputCls} w-full`}
            title="From date"
          />

          {/* Sort */}
          <select
            id="filter-sort"
            value={filters.sortBy}
            onChange={(e) => setFilter('sortBy', e.target.value)}
            className={`${inputCls} w-full`}
          >
            <option value="date-desc">Date (Newest)</option>
            <option value="date-asc">Date (Oldest)</option>
            <option value="amount-desc">Amount (High→Low)</option>
            <option value="amount-asc">Amount (Low→High)</option>
            <option value="category">Category (A–Z)</option>
          </select>
        </div>
      </div>

      {/* ── Table ── */}
      {filtered.length === 0 ? (
        <EmptyFilterState />
      ) : (
        <>
          {/* Desktop table */}
          <div className="hidden md:block rounded-2xl bg-card dark:bg-card-dark border border-border dark:border-border-dark overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-800/50">
                    <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-text-secondary dark:text-text-secondary-dark">Date</th>
                    <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-text-secondary dark:text-text-secondary-dark">Description</th>
                    <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-text-secondary dark:text-text-secondary-dark">Category</th>
                    <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-text-secondary dark:text-text-secondary-dark">Type</th>
                    <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-text-secondary dark:text-text-secondary-dark text-right">Amount</th>
                    {isAdmin && <th className="px-5 py-3.5 text-xs font-semibold uppercase tracking-wider text-text-secondary dark:text-text-secondary-dark text-right">Actions</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border dark:divide-border-dark">
                  {paged.map((tx) => (
                    <tr key={tx.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors group">
                      <td className="px-5 py-4 text-sm text-text-secondary dark:text-text-secondary-dark whitespace-nowrap">
                        {new Date(tx.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </td>
                      <td className="px-5 py-4 text-sm font-medium text-text-primary dark:text-text-primary-dark">{tx.description}</td>
                      <td className="px-5 py-4">
                        <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-800 text-text-secondary dark:text-text-secondary-dark">
                          {tx.category}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
                          tx.type === 'income'
                            ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                            : 'bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${tx.type === 'income' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                          {tx.type === 'income' ? 'Income' : 'Expense'}
                        </span>
                      </td>
                      <td className={`px-5 py-4 text-sm font-semibold text-right whitespace-nowrap ${
                        tx.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                      }`}>
                        {tx.type === 'income' ? '+' : '-'}{fmt(tx.amount)}
                      </td>
                      {isAdmin && (
                        <td className="px-5 py-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => openEdit(tx)}
                              className="p-1.5 rounded-lg text-text-secondary dark:text-text-secondary-dark hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-accent transition-colors"
                              title="Edit"
                            >
                              <EditIcon />
                            </button>
                            <button
                              onClick={() => handleDelete(tx.id)}
                              className="p-1.5 rounded-lg text-text-secondary dark:text-text-secondary-dark hover:bg-rose-50 dark:hover:bg-rose-900/30 hover:text-rose-600 dark:hover:text-rose-400 transition-colors"
                              title="Delete"
                            >
                              <TrashIcon />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Mobile card list */}
          <div className="md:hidden space-y-3">
            {paged.map((tx) => (
              <div key={tx.id} className="rounded-2xl bg-card dark:bg-card-dark border border-border dark:border-border-dark p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold shrink-0 ${
                      tx.type === 'income'
                        ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400'
                        : 'bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400'
                    }`}>
                      {tx.type === 'income' ? '↑' : '↓'}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-text-primary dark:text-text-primary-dark">{tx.description}</p>
                      <p className="text-xs text-text-secondary dark:text-text-secondary-dark mt-0.5">
                        {new Date(tx.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · {tx.category}
                      </p>
                    </div>
                  </div>
                  <span className={`text-sm font-semibold whitespace-nowrap ${
                    tx.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
                  }`}>
                    {tx.type === 'income' ? '+' : '-'}{fmt(tx.amount)}
                  </span>
                </div>
                {isAdmin && (
                  <div className="flex justify-end gap-1 mt-3 pt-3 border-t border-border dark:border-border-dark">
                    <button onClick={() => openEdit(tx)} className="px-3 py-1.5 rounded-lg text-xs font-medium text-accent hover:bg-accent/10 transition-colors">Edit</button>
                    <button onClick={() => handleDelete(tx.id)} className="px-3 py-1.5 rounded-lg text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors">Delete</button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* ── Pagination ── */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-1">
              <p className="text-xs text-text-secondary dark:text-text-secondary-dark">
                Showing {(page - 1) * PER_PAGE + 1}–{Math.min(page * PER_PAGE, filtered.length)} of {filtered.length}
              </p>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="p-2 rounded-lg text-text-secondary dark:text-text-secondary-dark hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                  <button
                    key={n}
                    onClick={() => setPage(n)}
                    className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${
                      n === page
                        ? 'bg-accent text-white shadow-md shadow-accent/25'
                        : 'text-text-secondary dark:text-text-secondary-dark hover:bg-gray-100 dark:hover:bg-gray-800'
                    }`}
                  >
                    {n}
                  </button>
                ))}
                <button
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="p-2 rounded-lg text-text-secondary dark:text-text-secondary-dark hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight />
                </button>
              </div>
            </div>
          )}
        </>
      )}

      {/* ── Modal ── */}
      <TransactionModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmit}
        initial={editing}
      />

      {/* ── Floating FAB for mobile (admin only) ── */}
      {isAdmin && (
        <button
          onClick={openAdd}
          className="md:hidden fixed bottom-6 right-6 w-14 h-14 rounded-full bg-accent hover:bg-accent-light text-white shadow-xl shadow-accent/30 flex items-center justify-center transition-all hover:scale-110 z-30"
          aria-label="Add transaction"
        >
          <PlusIcon />
        </button>
      )}
    </div>
  );
}
