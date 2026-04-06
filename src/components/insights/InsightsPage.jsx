import { useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { CATEGORY_META } from '../../data/transactions';
import {
  computeSummary, groupByCategory,
  getMonthlyData, getMoMChange, formatCompact, formatCurrency,
} from '../../utils/finance';
import styles from './InsightsPage.module.css';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const EXPENSE_CATS = ['Food','Transport','Shopping','Entertainment','Health','Utilities'];

export function InsightsPage() {
  const { state } = useApp();
  const { transactions } = state;
  const stackRef  = useRef(null);
  const chartInst = useRef(null);

  const expTxs    = transactions.filter(t => t.type === 'expense');
  const summary   = computeSummary(transactions);
  const catTotals = groupByCategory(expTxs);
  const topCat    = catTotals[0] || ['N/A', 0];
  const topPct    = summary.expense > 0 ? Math.round((topCat[1] / summary.expense) * 100) : 0;
  const monthly   = getMonthlyData(transactions);
  const mom       = getMoMChange(transactions, '2025-06', '2025-05');
  const avgTx     = expTxs.length ? Math.round(summary.expense / expTxs.length) : 0;
  const maxCatVal = catTotals[0]?.[1] || 1;

  const isDark    = state.theme === 'dark';
  const gridColor = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.06)';
  const tickColor = isDark ? '#4A5568' : '#9AA5B4';

  useEffect(() => {
    if (typeof window === 'undefined') return;
    import('chart.js/auto').then(({ default: Chart }) => {
      if (chartInst.current) chartInst.current.destroy();
      if (!stackRef.current) return;
      chartInst.current = new Chart(stackRef.current, {
        type: 'bar',
        data: {
          labels: MONTHS,
          datasets: EXPENSE_CATS.map(cat => ({
            label: cat,
            data: MONTHS.map((_, i) =>
              transactions.filter(t => {
                const d = new Date(t.date);
                return d.getMonth() === i && d.getFullYear() === 2025 && t.cat === cat && t.type === 'expense';
              }).reduce((s, t) => s + t.amount, 0)
            ),
            backgroundColor: (CATEGORY_META[cat]?.color || '#94A3B8') + '80',
            borderColor:      CATEGORY_META[cat]?.color || '#94A3B8',
            borderWidth: 1, borderRadius: 2, stack: 'a',
          })),
        },
        options: {
          responsive: true, maintainAspectRatio: false,
          plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => `${c.dataset.label}: ₹${c.raw.toLocaleString('en-IN')}` } } },
          scales: {
            x: { stacked: true, grid: { display: false }, ticks: { color: tickColor, font: { size: 11 } } },
            y: { stacked: true, grid: { color: gridColor }, ticks: { color: tickColor, font: { size: 11 }, callback: v => '₹' + (v / 1000) + 'K' } },
          },
        },
      });
    });
    return () => chartInst.current?.destroy();
  }, [transactions, state.theme]);

  const topCatMeta = CATEGORY_META[topCat[0]];

  return (
    <div className={styles.page}>
      {/* Insight cards */}
      <div className={styles.insightGrid}>
        <InsightCard
          icon={topCatMeta?.icon || '💸'}
          iconBg={topCatMeta?.bg}
          label="Top Spending Category"
          value={topCat[0]}
          valueColor={topCatMeta?.color}
          desc={`${formatCurrency(topCat[1])} — ${topPct}% of total expenses`}
          progress={topPct}
          progressColor={topCatMeta?.color}
          delay={0}
        />
        <InsightCard
          icon={mom.pct > 0 ? '📊' : '📉'}
          iconBg={mom.pct > 0 ? 'var(--red-bg)' : 'var(--green-bg)'}
          label="Month-on-Month Change"
          value={`${mom.pct > 0 ? '+' : ''}${mom.pct}%`}
          valueColor={mom.pct > 0 ? 'var(--red)' : 'var(--green)'}
          desc={`Jun ${formatCompact(mom.current)} vs May ${formatCompact(mom.previous)}`}
          progress={Math.min(Math.abs(mom.pct), 100)}
          progressColor={mom.pct > 0 ? 'var(--red)' : 'var(--green)'}
          delay={1}
        />
        <InsightCard
          icon="💡"
          iconBg="var(--blue-bg)"
          label="Avg Transaction Size"
          value={formatCompact(avgTx)}
          valueColor="var(--blue)"
          desc={`Across ${expTxs.length} expense transactions`}
          delay={2}
        />
        <InsightCard
          icon="🏦"
          iconBg="var(--amber-bg)"
          label="Net Savings (YTD)"
          value={formatCompact(summary.balance)}
          valueColor={summary.balance >= 0 ? 'var(--green)' : 'var(--red)'}
          desc={`${summary.savingsRate}% of total income saved`}
          progress={Math.max(0, Math.min(summary.savingsRate, 100))}
          progressColor="var(--amber)"
          delay={3}
        />
      </div>

      {/* Charts */}
      <div className={styles.chartsRow}>
        <div className={styles.chartCard}>
          <div className={styles.chartHead}>
            <p className={styles.chartTitle}>Monthly Spending by Category</p>
            <div className={styles.stackLegend}>
              {EXPENSE_CATS.map(c => (
                <span key={c} className={styles.legendItem}>
                  <span className={styles.dot} style={{ background: CATEGORY_META[c]?.color }} />
                  {c}
                </span>
              ))}
            </div>
          </div>
          <div style={{ position: 'relative', height: 210 }}>
            <canvas ref={stackRef} />
          </div>
        </div>

        <div className={styles.chartCard}>
          <p className={styles.chartTitle} style={{ marginBottom: 16 }}>Top Spending Categories</p>
          {catTotals.slice(0, 6).map(([k, v]) => (
            <div key={k} className={styles.hbarRow}>
              <span className={styles.hbarLabel} style={{ color: CATEGORY_META[k]?.color || 'var(--text2)' }}>
                {CATEGORY_META[k]?.icon} {k}
              </span>
              <div className={styles.hbarTrack}>
                <div
                  className={styles.hbarFill}
                  style={{ width: `${Math.round((v / maxCatVal) * 100)}%`, background: CATEGORY_META[k]?.color || '#94A3B8' }}
                />
              </div>
              <span className={`${styles.hbarVal} mono`}>{formatCompact(v)}</span>
            </div>
          ))}

          {/* Monthly net summary */}
          <div className={styles.monthlyTable}>
            <p className={styles.chartTitle} style={{ marginBottom: 10 }}>Monthly Net</p>
            {monthly.filter(m => m.income > 0 || m.expense > 0).map(m => (
              <div key={m.label} className={styles.monthRow}>
                <span className={styles.monthLabel}>{m.label}</span>
                <span className={`mono ${m.net >= 0 ? 'up' : 'down'}`} style={{ fontSize: 12 }}>
                  {m.net >= 0 ? '+' : ''}{formatCompact(m.net)}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function InsightCard({ icon, iconBg, label, value, valueColor, desc, progress, progressColor, delay }) {
  return (
    <div className={styles.insightCard} style={{ animationDelay: `${delay * 0.07}s` }}>
      <div className={styles.insightIcon} style={{ background: iconBg || 'var(--bg3)' }}>{icon}</div>
      <p className={styles.insightLabel}>{label}</p>
      <p className={`${styles.insightValue} mono`} style={{ color: valueColor || 'var(--text)' }}>{value}</p>
      <p className={styles.insightDesc}>{desc}</p>
      {progress !== undefined && (
        <div className={styles.progressBar}>
          <div className={styles.progressFill} style={{ width: `${progress}%`, background: progressColor || 'var(--green)' }} />
        </div>
      )}
    </div>
  );
}
