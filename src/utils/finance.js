// Currency formatting for Indian Rupees
export const formatCurrency = (amount) =>
  '₹' + Math.abs(amount).toLocaleString('en-IN');

export const formatCompact = (amount) => {
  if (amount >= 100000) return '₹' + (amount / 100000).toFixed(1) + 'L';
  if (amount >= 1000)   return '₹' + (amount / 1000).toFixed(1) + 'K';
  return '₹' + amount;
};

export const formatDate = (dateStr) => {
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
};

// Derive summary stats from transaction list — pure function, no side effects
export const computeSummary = (transactions) => {
  const income  = transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
  const expense = transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const balance = income - expense;
  const savingsRate = income > 0 ? Math.round((balance / income) * 100) : 0;
  return { income, expense, balance, savingsRate };
};

// Group by category
export const groupByCategory = (transactions) => {
  const map = {};
  transactions.forEach(t => {
    map[t.cat] = (map[t.cat] || 0) + t.amount;
  });
  return Object.entries(map).sort((a, b) => b[1] - a[1]);
};

// Aggregate monthly totals
export const getMonthlyData = (transactions, year = 2025) => {
  const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  return months.map((label, i) => {
    const inMonth = transactions.filter(t => {
      const d = new Date(t.date);
      return d.getFullYear() === year && d.getMonth() === i;
    });
    const income  = inMonth.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0);
    const expense = inMonth.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
    return { label, income, expense, net: income - expense };
  });
};

// Running balance for trend chart
export const getBalanceTrend = (transactions, startBalance = 150000) => {
  const monthly = getMonthlyData(transactions);
  let running = startBalance;
  return monthly.map(m => {
    running += m.net;
    return { label: m.label, balance: running };
  });
};

// Month-on-month expense change
export const getMoMChange = (transactions, currentMonth, prevMonth) => {
  const cur  = transactions.filter(t => t.date.startsWith(currentMonth) && t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const prev = transactions.filter(t => t.date.startsWith(prevMonth)    && t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const pct  = prev > 0 ? Math.round(((cur - prev) / prev) * 100) : 0;
  return { current: cur, previous: prev, pct };
};

export const generateId = () => Date.now() + Math.random();
