import { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ReTooltip,
  Legend,
} from 'recharts';

/* ── helpers ── */
const fmt = (n) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 });
const pct = (part, total) => (total > 0 ? ((part / total) * 100).toFixed(1) : '0.0');
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const CATEGORY_COLORS = {
  Food: '#f97316', Rent: '#6366f1', Salary: '#10b981', Freelance: '#14b8a6',
  Transport: '#3b82f6', Entertainment: '#a855f7', Health: '#ec4899',
  Shopping: '#f59e0b', Utilities: '#64748b',
};

/* ── Custom bar tooltip ── */
function BarTooltipContent({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-xl px-4 py-3 text-sm">
      <p className="font-semibold text-text-primary dark:text-text-primary-dark mb-1">{label}</p>
      {payload.map((p) => (
        <p key={p.dataKey} style={{ color: p.color }}>
          {p.name}: {fmt(p.value)}
        </p>
      ))}
    </div>
  );
}

/* ── Insufficient data placeholder ── */
function InsufficientData({ message }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-text-secondary dark:text-text-secondary-dark">
      <svg className="w-12 h-12 mb-3 opacity-25" fill="none" stroke="currentColor" strokeWidth="1" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 5.25h.008v.008H12v-.008Z" />
      </svg>
      <p className="text-sm font-medium text-center">{message}</p>
    </div>
  );
}

/* ══════════════════════════════════════════
   Insights Page
   ══════════════════════════════════════════ */
export default function Insights() {
  const { transactions } = useApp();

  const now = new Date();
  const thisYear = now.getFullYear();
  const thisMonth = now.getMonth();

  /* ── Category expense map ── */
  const { categoryMap, totalExpenses } = useMemo(() => {
    const map = {};
    let total = 0;
    transactions.forEach((tx) => {
      if (tx.type === 'expense') {
        map[tx.category] = (map[tx.category] || 0) + tx.amount;
        total += tx.amount;
      }
    });
    return { categoryMap: map, totalExpenses: total };
  }, [transactions]);

  /* 1 ── Highest Spending Category ── */
  const highest = useMemo(() => {
    const entries = Object.entries(categoryMap);
    if (entries.length === 0) return null;
    entries.sort((a, b) => b[1] - a[1]);
    return { name: entries[0][0], amount: entries[0][1] };
  }, [categoryMap]);

  /* 2 ── Monthly Comparison (last 6 months) ── */
  const monthlyData = useMemo(() => {
    const buckets = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(thisYear, thisMonth - i, 1);
      buckets.push({ year: d.getFullYear(), month: d.getMonth(), label: `${MONTHS[d.getMonth()]} '${String(d.getFullYear()).slice(-2)}`, Income: 0, Expenses: 0 });
    }
    transactions.forEach((tx) => {
      const td = new Date(tx.date);
      buckets.forEach((b) => {
        if (td.getFullYear() === b.year && td.getMonth() === b.month) {
          if (tx.type === 'income') b.Income += tx.amount;
          else b.Expenses += tx.amount;
        }
      });
    });
    return buckets.map((b) => ({ name: b.label, Income: Math.round(b.Income), Expenses: Math.round(b.Expenses) }));
  }, [transactions, thisYear, thisMonth]);

  /* 3 ── Top 3 Expense Categories ── */
  const top3 = useMemo(() => {
    return Object.entries(categoryMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([name, amount]) => ({ name, amount, pct: pct(amount, totalExpenses) }));
  }, [categoryMap, totalExpenses]);

  /* 4 ── Spending Streak ── */
  const streak = useMemo(() => {
    // Find the category they've spent on most frequently in the last 7 days
    const weekAgo = new Date(thisYear, thisMonth, now.getDate() - 6);
    const weekTxs = transactions.filter((tx) => tx.type === 'expense' && new Date(tx.date) >= weekAgo);
    if (weekTxs.length === 0) return null;

    // Count unique days per category
    const catDays = {};
    weekTxs.forEach((tx) => {
      if (!catDays[tx.category]) catDays[tx.category] = new Set();
      catDays[tx.category].add(tx.date);
    });
    let bestCat = null;
    let bestDays = 0;
    Object.entries(catDays).forEach(([cat, days]) => {
      if (days.size > bestDays) { bestCat = cat; bestDays = days.size; }
    });
    if (bestDays < 2) return null; // need at least 2 days for a "streak"
    return { category: bestCat, days: bestDays };
  }, [transactions, thisYear, thisMonth, now]);

  /* 5 ── Net Savings This Month vs Last Month ── */
  const savings = useMemo(() => {
    let thisInc = 0, thisExp = 0, lastInc = 0, lastExp = 0;
    const lastMonthDate = new Date(thisYear, thisMonth - 1, 1);
    transactions.forEach((tx) => {
      const td = new Date(tx.date);
      if (td.getFullYear() === thisYear && td.getMonth() === thisMonth) {
        if (tx.type === 'income') thisInc += tx.amount; else thisExp += tx.amount;
      }
      if (td.getFullYear() === lastMonthDate.getFullYear() && td.getMonth() === lastMonthDate.getMonth()) {
        if (tx.type === 'income') lastInc += tx.amount; else lastExp += tx.amount;
      }
    });
    const thisNet = thisInc - thisExp;
    const lastNet = lastInc - lastExp;
    const diff = lastNet !== 0 ? ((thisNet - lastNet) / Math.abs(lastNet)) * 100 : 0;
    return { thisNet, lastNet, diff: diff.toFixed(1), up: thisNet >= lastNet };
  }, [transactions, thisYear, thisMonth]);

  const hasExpenses = totalExpenses > 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-text-primary dark:text-text-primary-dark">Insights</h2>
        <p className="text-text-secondary dark:text-text-secondary-dark mt-1">
          Smart analysis of your financial habits.
        </p>
      </div>

      {/* ── Row 1: Highest Spending + Net Savings ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* 1 — Highest Spending Category */}
        <div className="rounded-2xl bg-card dark:bg-card-dark border border-border dark:border-border-dark p-6 relative overflow-hidden">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-rose-500 to-rose-600 text-white shadow-lg">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.362 5.214A8.252 8.252 0 0 1 12 21 8.25 8.25 0 0 1 6.038 7.047 8.287 8.287 0 0 0 9 9.601a8.983 8.983 0 0 1 3.361-6.867 8.21 8.21 0 0 0 3 2.48Z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 18a3.75 3.75 0 0 0 .495-7.468 5.99 5.99 0 0 0-1.925 3.547 5.975 5.975 0 0 1-2.133-1.001A3.75 3.75 0 0 0 12 18Z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-text-primary dark:text-text-primary-dark">Highest Spending Category</h3>
          </div>
          {highest ? (
            <>
              <div className="flex items-end justify-between mb-3">
                <div>
                  <p className="text-2xl font-bold text-text-primary dark:text-text-primary-dark">{highest.name}</p>
                  <p className="text-sm text-text-secondary dark:text-text-secondary-dark mt-0.5">{fmt(highest.amount)} spent</p>
                </div>
                <span className="text-sm font-medium text-rose-600 dark:text-rose-400">
                  {pct(highest.amount, totalExpenses)}% of total
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-rose-400 to-rose-600 transition-all duration-700"
                  style={{ width: `${pct(highest.amount, totalExpenses)}%` }}
                />
              </div>
            </>
          ) : (
            <InsufficientData message="No expense data available yet." />
          )}
          <div className="absolute -bottom-8 -right-8 w-28 h-28 rounded-full bg-gradient-to-br from-rose-500 to-rose-600 opacity-[0.07] blur-2xl" />
        </div>

        {/* 5 — Net Savings This Month */}
        <div className="rounded-2xl bg-card dark:bg-card-dark border border-border dark:border-border-dark p-6 relative overflow-hidden">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 text-white shadow-lg">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 18 9 11.25l4.306 4.306a11.95 11.95 0 0 1 5.814-5.518l2.74-1.22m0 0-5.94-2.281m5.94 2.28-2.28 5.941" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-text-primary dark:text-text-primary-dark">Net Savings This Month</h3>
          </div>
          <div className="flex items-end justify-between">
            <div>
              <p className={`text-3xl font-bold ${savings.thisNet >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                {savings.thisNet >= 0 ? '+' : ''}{fmt(savings.thisNet)}
              </p>
              <p className="text-sm text-text-secondary dark:text-text-secondary-dark mt-1">
                vs {fmt(savings.lastNet)} last month
              </p>
            </div>
            <div className={`flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-semibold ${
              savings.up
                ? 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400'
                : 'bg-rose-100 dark:bg-rose-900/30 text-rose-700 dark:text-rose-400'
            }`}>
              {savings.up ? (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 10.5 12 3m0 0 7.5 7.5M12 3v18"/></svg>
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 13.5 12 21m0 0-7.5-7.5M12 21V3"/></svg>
              )}
              {Math.abs(savings.diff)}%
            </div>
          </div>
          <div className="absolute -bottom-8 -right-8 w-28 h-28 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 opacity-[0.07] blur-2xl" />
        </div>
      </div>

      {/* ── Row 2: Monthly Comparison Bar Chart ── */}
      <div className="rounded-2xl bg-card dark:bg-card-dark border border-border dark:border-border-dark p-6">
        <div className="flex items-center gap-3 mb-1">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-600 text-white shadow-lg">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 0 1 3 19.875v-6.75ZM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V8.625ZM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 0 1-1.125-1.125V4.125Z" />
            </svg>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-text-primary dark:text-text-primary-dark">Monthly Comparison</h3>
            <p className="text-sm text-text-secondary dark:text-text-secondary-dark">Income vs Expenses — last 6 months</p>
          </div>
        </div>
        <div className="mt-6">
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={monthlyData} barGap={4} barCategoryGap="20%">
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
              <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} />
              <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#9ca3af' }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} width={50} />
              <ReTooltip content={<BarTooltipContent />} cursor={{ fill: 'rgba(99,102,241,0.05)' }} />
              <Legend
                iconType="circle"
                iconSize={8}
                wrapperStyle={{ fontSize: '12px', color: '#9ca3af', paddingTop: '8px' }}
              />
              <Bar dataKey="Income" fill="#10b981" radius={[6, 6, 0, 0]} maxBarSize={40} />
              <Bar dataKey="Expenses" fill="#f43f5e" radius={[6, 6, 0, 0]} maxBarSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Row 3: Top 3 Categories + Spending Streak ── */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* 3 — Top 3 Expense Categories */}
        <div className="rounded-2xl bg-card dark:bg-card-dark border border-border dark:border-border-dark p-6 relative overflow-hidden">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 text-white shadow-lg">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 18.75h-9m9 0a3 3 0 0 1 3 3h-15a3 3 0 0 1 3-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 0 1-.982-3.172M9.497 14.25a7.454 7.454 0 0 0 .981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 0 0 7.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M18.75 4.236c.982.143 1.954.317 2.916.52A6.003 6.003 0 0 1 16.27 9.728M18.75 4.236V4.5c0 2.108-.966 3.99-2.48 5.228m0 0a6.023 6.023 0 0 1-2.27.308m4.75 0a6.023 6.023 0 0 0-4.75 0" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-text-primary dark:text-text-primary-dark">Top 3 Expense Categories</h3>
          </div>
          {top3.length > 0 ? (
            <div className="space-y-4">
              {top3.map((cat, i) => (
                <div key={cat.name}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2.5">
                      <span className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold ${
                        i === 0 ? 'bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400'
                        : i === 1 ? 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'
                        : 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400'
                      }`}>
                        {i + 1}
                      </span>
                      <span className="text-sm font-medium text-text-primary dark:text-text-primary-dark">{cat.name}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-semibold text-text-primary dark:text-text-primary-dark">{fmt(cat.amount)}</span>
                      <span className="text-xs text-text-secondary dark:text-text-secondary-dark ml-2">{cat.pct}%</span>
                    </div>
                  </div>
                  <div className="h-2 rounded-full bg-gray-100 dark:bg-gray-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${cat.pct}%`,
                        backgroundColor: CATEGORY_COLORS[cat.name] || '#94a3b8',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <InsufficientData message="Not enough expense data to rank categories." />
          )}
          <div className="absolute -bottom-8 -right-8 w-28 h-28 rounded-full bg-gradient-to-br from-amber-500 to-amber-600 opacity-[0.07] blur-2xl" />
        </div>

        {/* 4 — Spending Streak */}
        <div className="rounded-2xl bg-card dark:bg-card-dark border border-border dark:border-border-dark p-6 relative overflow-hidden flex flex-col">
          <div className="flex items-center gap-3 mb-5">
            <div className="p-2.5 rounded-xl bg-gradient-to-br from-violet-500 to-violet-600 text-white shadow-lg">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-text-primary dark:text-text-primary-dark">Spending Streak</h3>
          </div>
          <div className="flex-1 flex items-center justify-center">
            {streak ? (
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-violet-100 dark:bg-violet-900/30 mb-4">
                  <span className="text-3xl font-bold text-violet-600 dark:text-violet-400">{streak.days}</span>
                </div>
                <p className="text-base font-medium text-text-primary dark:text-text-primary-dark">
                  You've spent on <span className="text-violet-600 dark:text-violet-400 font-semibold">{streak.category}</span>
                </p>
                <p className="text-sm text-text-secondary dark:text-text-secondary-dark mt-1">
                  {streak.days} day{streak.days !== 1 && 's'} this week
                </p>
              </div>
            ) : (
              <InsufficientData message="No recurring spending pattern detected this week. Keep tracking!" />
            )}
          </div>
          <div className="absolute -bottom-8 -right-8 w-28 h-28 rounded-full bg-gradient-to-br from-violet-500 to-violet-600 opacity-[0.07] blur-2xl" />
        </div>
      </div>
    </div>
  );
}
