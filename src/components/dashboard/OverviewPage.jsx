import { useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { CATEGORY_META } from '../../data/transactions';
import {
  computeSummary, formatCompact, groupByCategory,
  getMonthlyData, getBalanceTrend,
} from '../../utils/finance';
import { Shimmer } from '../ui/UI';
import styles from './OverviewPage.module.css';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export function OverviewPage() {
  const { state } = useApp();
  const { transactions, loading } = state;

  const trendRef   = useRef(null);
  const donutRef   = useRef(null);
  const barRef     = useRef(null);
  const chartInst  = useRef({});

  const summary     = computeSummary(transactions);
  const monthlyData = getMonthlyData(transactions);
  const trendData   = getBalanceTrend(transactions);

  const isDark = state.theme === 'dark';
  const gridColor = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)';
  const tickColor = isDark ? '#4A5568' : '#9AA5B4';

  useEffect(() => {
    if (loading || typeof window === 'undefined') return;
    // Dynamic import so Chart.js is only loaded when needed
    import('chart.js/auto').then(({ default: Chart }) => {
      const destroy = (key) => { if (chartInst.current[key]) { chartInst.current[key].destroy(); } };

      // ── Trend (line) ────────────────────────────────────────
      destroy('trend');
      if (trendRef.current) {
        chartInst.current.trend = new Chart(trendRef.current, {
          type: 'line',
          data: {
            labels: MONTHS,
            datasets: [{
              data: trendData.map(d => d.balance),
              borderColor: '#22C97E',
              backgroundColor: 'rgba(34,201,126,0.07)',
              fill: true,
              tension: 0.45,
              pointRadius: 3,
              pointBackgroundColor: '#22C97E',
              pointBorderColor: isDark ? '#13161B' : '#fff',
              pointBorderWidth: 2,
              borderWidth: 2,
            }],
          },
          options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false }, tooltip: { callbacks: { label: v => 'Balance: ₹' + Math.round(v.raw).toLocaleString('en-IN') } } },
            scales: {
              x: { grid: { color: gridColor }, ticks: { color: tickColor, font: { size: 11 } } },
              y: { grid: { color: gridColor }, ticks: { color: tickColor, font: { size: 11 }, callback: v => '₹' + (v / 1000).toFixed(0) + 'K' } },
            },
          },
        });
      }

      // ── Donut (spending by category) ────────────────────────
      destroy('donut');
      const catTotals = groupByCategory(transactions.filter(t => t.type === 'expense')).slice(0, 6);
      if (donutRef.current) {
        chartInst.current.donut = new Chart(donutRef.current, {
          type: 'doughnut',
          data: {
            labels: catTotals.map(([k]) => k),
            datasets: [{
              data: catTotals.map(([, v]) => v),
              backgroundColor: catTotals.map(([k]) => CATEGORY_META[k]?.color || '#94A3B8'),
              borderWidth: 0, hoverOffset: 6,
            }],
          },
          options: {
            responsive: true, maintainAspectRatio: false,
            cutout: '72%',
            plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => `${c.label}: ₹${c.raw.toLocaleString('en-IN')}` } } },
          },
        });
      }

      // ── Bar (income vs expense monthly) ────────────────────
      destroy('bar');
      if (barRef.current) {
        chartInst.current.bar = new Chart(barRef.current, {
          type: 'bar',
          data: {
            labels: MONTHS,
            datasets: [
              { label: 'Income',   data: monthlyData.map(m => m.income),  backgroundColor: 'rgba(34,201,126,0.45)', borderColor: '#22C97E', borderWidth: 1, borderRadius: 4 },
              { label: 'Expenses', data: monthlyData.map(m => m.expense), backgroundColor: 'rgba(240,82,82,0.45)',  borderColor: '#F05252', borderWidth: 1, borderRadius: 4 },
            ],
          },
          options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => `${c.dataset.label}: ₹${c.raw.toLocaleString('en-IN')}` } } },
            scales: {
              x: { grid: { display: false }, ticks: { color: tickColor, font: { size: 11 } } },
              y: { grid: { color: gridColor }, ticks: { color: tickColor, font: { size: 11 }, callback: v => '₹' + (v / 1000) + 'K' } },
            },
          },
        });
      }
    });

    return () => Object.values(chartInst.current).forEach(c => c?.destroy());
  }, [transactions, state.theme, loading]);

  if (loading) {
    return (
      <div className={styles.page}>
        <div className={styles.cardsRow}>
          {[0,1,2,3].map(i => <Shimmer key={i} height={96} />)}
        </div>
        <Shimmer height={220} />
      </div>
    );
  }

  const catTotals = groupByCategory(transactions.filter(t => t.type === 'expense')).slice(0, 6);

  return (
    <div className={styles.page}>
      {/* Summary cards */}
      <div className={styles.cardsRow}>
        <StatCard
          icon="💰" label="Total Balance"
          value={formatCompact(summary.balance)}
          change={`${summary.savingsRate}% savings rate`}
          trend={summary.balance >= 0 ? 'up' : 'down'}
          delay={0}
        />
        <StatCard
          icon="📈" label="Total Income"
          value={formatCompact(summary.income)}
          change={`${transactions.filter(t => t.type === 'income').length} transactions`}
          trend="up" delay={1}
        />
        <StatCard
          icon="📉" label="Total Expenses"
          value={formatCompact(summary.expense)}
          change={`${transactions.filter(t => t.type === 'expense').length} transactions`}
          trend="down" delay={2}
        />
        <StatCard
          icon="🎯" label="Savings Rate"
          value={`${summary.savingsRate}%`}
          change={summary.balance >= 0 ? 'Positive cashflow' : 'Negative cashflow'}
          trend={summary.savingsRate >= 20 ? 'up' : summary.savingsRate < 0 ? 'down' : 'neutral'}
          delay={3}
        />
      </div>

      {/* Charts row */}
      <div className={styles.chartsRow}>
        <div className={styles.chartCard}>
          <div className={styles.chartHead}>
            <p className={styles.chartTitle}>Balance Trend</p>
            <p className={styles.chartSub}>Running balance · 2025</p>
          </div>
          <div className={styles.chartWrap} style={{ height: 195 }}>
            <canvas ref={trendRef} />
          </div>
        </div>

        <div className={styles.chartCard}>
          <div className={styles.chartHead}>
            <p className={styles.chartTitle}>Spending Breakdown</p>
            <p className={styles.chartSub}>By category</p>
          </div>
          {/* Custom legend */}
          <div className={styles.donutLegend}>
            {catTotals.map(([k]) => (
              <span key={k} className={styles.legendItem}>
                <span className={styles.legendDot} style={{ background: CATEGORY_META[k]?.color || '#94A3B8' }} />
                {k}
              </span>
            ))}
          </div>
          <div className={styles.chartWrap} style={{ height: 155 }}>
            <canvas ref={donutRef} />
          </div>
        </div>
      </div>

      {/* Income vs expense bar */}
      <div className={styles.chartCard} style={{ marginTop: 0 }}>
        <div className={styles.chartHead}>
          <p className={styles.chartTitle}>Income vs Expenses</p>
          <div className={styles.barLegend}>
            <span className={styles.legendItem}><span className={styles.legendDot} style={{ background: '#22C97E' }} />Income</span>
            <span className={styles.legendItem}><span className={styles.legendDot} style={{ background: '#F05252' }} />Expenses</span>
          </div>
        </div>
        <div className={styles.chartWrap} style={{ height: 140 }}>
          <canvas ref={barRef} />
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, change, trend, delay }) {
  return (
    <div className={styles.statCard} style={{ animationDelay: `${delay * 0.07}s` }}>
      <div className={styles.statIcon}>{icon}</div>
      <p className={styles.statLabel}>{label}</p>
      <p className={`${styles.statValue} mono`}>{value}</p>
      <p className={`${styles.statChange} ${trend}`}>{trend === 'up' ? '↑' : trend === 'down' ? '↓' : '–'} {change}</p>
    </div>
  );
}
