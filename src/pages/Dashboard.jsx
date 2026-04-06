import { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ReTooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';

/* ── helpers ── */
const fmt = (n) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 });

const CATEGORY_COLORS = {
  Food: '#f97316',
  Rent: '#6366f1',
  Salary: '#10b981',
  Freelance: '#14b8a6',
  Transport: '#3b82f6',
  Entertainment: '#a855f7',
  Health: '#ec4899',
  Shopping: '#f59e0b',
  Utilities: '#64748b',
};

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/* ── Stat card config ── */
const cardMeta = [
  {
    key: 'balance',
    label: 'Total Balance',
    gradient: 'from-indigo-500 to-indigo-600',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
      </svg>
    ),
  },
  {
    key: 'income',
    label: 'Total Income',
    gradient: 'from-emerald-500 to-emerald-600',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18 9 11.25l4.306 4.306a11.95 11.95 0 0 1 5.814-5.518l2.74-1.22m0 0-5.94-2.281m5.94 2.28-2.28 5.941" />
      </svg>
    ),
  },
  {
    key: 'expenses',
    label: 'Total Expenses',
    gradient: 'from-rose-500 to-rose-600',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6 9 12.75l4.286-4.286a11.948 11.948 0 0 1 4.306 6.43l.776 2.898m0 0 3.182-5.511m-3.182 5.51-5.511-3.181" />
      </svg>
    ),
  },
  {
    key: 'savings',
    label: 'Savings Rate',
    gradient: 'from-violet-500 to-violet-600',
    icon: (
      <svg className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75m16.5 0c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125" />
      </svg>
    ),
  },
];

/* ── Custom tooltip for line chart ── */
function LineTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-xl px-4 py-3 text-sm">
      <p className="font-semibold text-text-primary dark:text-text-primary-dark">{label}</p>
      <p className="text-indigo-500 mt-1">{fmt(payload[0].value)}</p>
    </div>
  );
}

/* ── Custom tooltip for pie chart ── */
function PieTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const d = payload[0];
  return (
    <div className="rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-xl px-4 py-3 text-sm">
      <p className="font-semibold text-text-primary dark:text-text-primary-dark">{d.name}</p>
      <p style={{ color: d.payload.fill }} className="mt-1">{fmt(d.value)}</p>
    </div>
  );
}

/* ── Custom legend for pie chart ── */
function PieLegend({ payload }) {
  return (
    <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 mt-2">
      {payload.map((entry) => (
        <div key={entry.value} className="flex items-center gap-1.5 text-xs text-text-secondary dark:text-text-secondary-dark">
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
          {entry.value}
        </div>
      ))}
    </div>
  );
}

/* ── Empty state ── */
function EmptyState({ message }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-text-secondary dark:text-text-secondary-dark">
      <svg className="w-16 h-16 mb-4 opacity-30" fill="none" stroke="currentColor" strokeWidth="1" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 7.5l-.625 10.632a2.25 2.25 0 01-2.247 2.118H6.622a2.25 2.25 0 01-2.247-2.118L3.75 7.5m8.25 3v6.75m0 0l-3-3m3 3 3-3M3.375 7.5h17.25c.621 0 1.125-.504 1.125-1.125v-1.5c0-.621-.504-1.125-1.125-1.125H3.375c-.621 0-1.125.504-1.125 1.125v1.5c0 .621.504 1.125 1.125 1.125Z" />
      </svg>
      <p className="text-sm font-medium">{message}</p>
    </div>
  );
}

/* ══════════════════════════════════════════
   Dashboard Component
   ══════════════════════════════════════════ */
export default function Dashboard() {
  const { transactions, role } = useApp();

  /* ── Aggregate stats ── */
  const { income, expenses, balance, savingsRate } = useMemo(() => {
    let inc = 0;
    let exp = 0;
    transactions.forEach((tx) => {
      if (tx.type === 'income') inc += tx.amount;
      else exp += tx.amount;
    });
    const bal = inc - exp;
    const rate = inc > 0 ? ((bal / inc) * 100).toFixed(1) : '0.0';
    return { income: inc, expenses: exp, balance: bal, savingsRate: rate };
  }, [transactions]);

  const values = {
    balance: fmt(balance),
    income: fmt(income),
    expenses: fmt(expenses),
    savings: `${savingsRate}%`,
  };

  /* ── Balance trend over last 6 months ── */
  const trendData = useMemo(() => {
    const now = new Date();
    const monthBuckets = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      monthBuckets.push({
        year: d.getFullYear(),
        month: d.getMonth(),
        label: `${MONTHS[d.getMonth()]} ${d.getFullYear().toString().slice(-2)}`,
        balance: 0,
      });
    }
    transactions.forEach((tx) => {
      const td = new Date(tx.date);
      monthBuckets.forEach((b) => {
        if (td.getFullYear() === b.year && td.getMonth() === b.month) {
          if (tx.type === 'income') b.balance += tx.amount;
          else b.balance -= tx.amount;
        }
      });
    });
    // Make cumulative
    let running = 0;
    return monthBuckets.map((b) => {
      running += b.balance;
      return { name: b.label, balance: running };
    });
  }, [transactions]);

  /* ── Spending by category (expenses only) ── */
  const categoryData = useMemo(() => {
    const map = {};
    transactions.forEach((tx) => {
      if (tx.type === 'expense') {
        map[tx.category] = (map[tx.category] || 0) + tx.amount;
      }
    });
    return Object.entries(map)
      .map(([name, value]) => ({ name, value: Math.round(value * 100) / 100 }))
      .sort((a, b) => b.value - a.value);
  }, [transactions]);

  /* ── Recent 5 ── */
  const recent = useMemo(
    () =>
      [...transactions]
        .sort((a, b) => new Date(b.date) - new Date(a.date))
        .slice(0, 5),
    [transactions],
  );

  const isEmpty = transactions.length === 0;

  return (
    <div className="space-y-6">
      {/* ── Header ── */}
      <div>
        <h2 className="text-2xl font-bold text-text-primary dark:text-text-primary-dark">
          Dashboard
        </h2>
        <p className="text-text-secondary dark:text-text-secondary-dark mt-1">
          Your financial overview at a glance.{' '}
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-800 text-text-secondary dark:text-text-secondary-dark">
            {role}
          </span>
        </p>
      </div>

      {isEmpty ? (
        <EmptyState message="No transactions yet. Add some to see your overview!" />
      ) : (
        <>
          {/* ── Summary Cards ── */}
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            {cardMeta.map((card) => (
              <div
                key={card.key}
                className="relative overflow-hidden rounded-2xl bg-card dark:bg-card-dark border border-border dark:border-border-dark p-5 transition-all duration-300 hover:shadow-lg hover:-translate-y-0.5 group"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-text-secondary dark:text-text-secondary-dark">
                      {card.label}
                    </p>
                    <p className="text-2xl font-bold mt-1 text-text-primary dark:text-text-primary-dark">
                      {values[card.key]}
                    </p>
                  </div>
                  <div
                    className={`p-2.5 rounded-xl bg-gradient-to-br ${card.gradient} text-white shadow-lg group-hover:scale-110 transition-transform`}
                  >
                    {card.icon}
                  </div>
                </div>
                <div
                  className={`absolute -bottom-6 -right-6 w-24 h-24 rounded-full bg-gradient-to-br ${card.gradient} opacity-10 blur-2xl`}
                />
              </div>
            ))}
          </div>

          {/* ── Charts row ── */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Balance trend – line chart */}
            <div className="lg:col-span-2 rounded-2xl bg-card dark:bg-card-dark border border-border dark:border-border-dark p-6">
              <h3 className="text-lg font-semibold text-text-primary dark:text-text-primary-dark mb-1">
                Balance Trend
              </h3>
              <p className="text-sm text-text-secondary dark:text-text-secondary-dark mb-6">
                Cumulative balance over the last 6 months
              </p>
              <ResponsiveContainer width="100%" height={280}>
                <LineChart data={trendData}>
                  <defs>
                    <linearGradient id="balanceGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6366f1" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 12, fill: '#9ca3af' }}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 12, fill: '#9ca3af' }}
                    tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`}
                    width={55}
                  />
                  <ReTooltip content={<LineTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="balance"
                    stroke="#6366f1"
                    strokeWidth={3}
                    dot={{ r: 5, fill: '#6366f1', strokeWidth: 2, stroke: '#fff' }}
                    activeDot={{ r: 7, strokeWidth: 0 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Spending breakdown – donut */}
            <div className="rounded-2xl bg-card dark:bg-card-dark border border-border dark:border-border-dark p-6">
              <h3 className="text-lg font-semibold text-text-primary dark:text-text-primary-dark mb-1">
                Spending Breakdown
              </h3>
              <p className="text-sm text-text-secondary dark:text-text-secondary-dark mb-4">
                By category
              </p>
              {categoryData.length === 0 ? (
                <EmptyState message="No expenses to show." />
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={categoryData}
                      cx="50%"
                      cy="45%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={3}
                      dataKey="value"
                      cornerRadius={4}
                    >
                      {categoryData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={CATEGORY_COLORS[entry.name] || '#94a3b8'}
                        />
                      ))}
                    </Pie>
                    <ReTooltip content={<PieTooltip />} />
                    <Legend content={<PieLegend />} />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* ── Recent Transactions ── */}
          <div className="rounded-2xl bg-card dark:bg-card-dark border border-border dark:border-border-dark overflow-hidden">
            <div className="px-6 py-4 border-b border-border dark:border-border-dark flex items-center justify-between">
              <h3 className="text-lg font-semibold text-text-primary dark:text-text-primary-dark">
                Recent Transactions
              </h3>
              <span className="text-xs text-text-secondary dark:text-text-secondary-dark">
                Last 5
              </span>
            </div>

            {/* Desktop table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="bg-gray-50 dark:bg-gray-800/50">
                    <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-text-secondary dark:text-text-secondary-dark">Date</th>
                    <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-text-secondary dark:text-text-secondary-dark">Description</th>
                    <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-text-secondary dark:text-text-secondary-dark">Category</th>
                    <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider text-text-secondary dark:text-text-secondary-dark text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border dark:divide-border-dark">
                  {recent.map((tx) => (
                    <tr key={tx.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                      <td className="px-6 py-4 text-sm text-text-secondary dark:text-text-secondary-dark whitespace-nowrap">
                        {new Date(tx.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </td>
                      <td className="px-6 py-4 text-sm font-medium text-text-primary dark:text-text-primary-dark">
                        {tx.description}
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 dark:bg-gray-800 text-text-secondary dark:text-text-secondary-dark">
                          {tx.category}
                        </span>
                      </td>
                      <td className={`px-6 py-4 text-sm font-semibold text-right whitespace-nowrap ${
                        tx.type === 'income'
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}>
                        {tx.type === 'income' ? '+' : '-'}{fmt(tx.amount)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile card list */}
            <div className="sm:hidden divide-y divide-border dark:divide-border-dark">
              {recent.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between px-4 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-xs font-bold ${
                      tx.type === 'income'
                        ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400'
                        : 'bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400'
                    }`}>
                      {tx.type === 'income' ? '↑' : '↓'}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-text-primary dark:text-text-primary-dark leading-tight">{tx.description}</p>
                      <p className="text-xs text-text-secondary dark:text-text-secondary-dark mt-0.5">
                        {new Date(tx.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} · {tx.category}
                      </p>
                    </div>
                  </div>
                  <span className={`text-sm font-semibold ${
                    tx.type === 'income'
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-rose-600 dark:text-rose-400'
                  }`}>
                    {tx.type === 'income' ? '+' : '-'}{fmt(tx.amount)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
