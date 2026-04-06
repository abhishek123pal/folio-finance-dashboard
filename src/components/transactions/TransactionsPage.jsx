import { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { useTransactions } from '../../hooks/useTransactions';
import { useExport } from '../../hooks/useExport';
import { CATEGORY_META } from '../../data/transactions';
import { formatCurrency, formatCompact, formatDate } from '../../utils/finance';
import { EmptyState, CategoryTag, TypePill, Modal } from '../ui/UI';
import { AddTransactionForm } from './AddTransactionForm';
import styles from './TransactionsPage.module.css';

export function TransactionsPage({ onToast, searchValue = '' }) {
  const { state, actions }        = useApp();
  const { exportCSV, exportJSON } = useExport();
  const [modalOpen, setModalOpen] = useState(false);

  const {
    transactions, total,
    filters, sort,
    updateFilter, toggleSort, resetFilters,
    availableMonths, availableCategories,
  } = useTransactions();

  const isAdmin = state.role === 'admin';

  useEffect(() => { updateFilter('search', searchValue); }, [searchValue]);

  const handleAdd = (tx) => {
    actions.addTransaction(tx);
    setModalOpen(false);
    onToast('Transaction added successfully');
  };

  const handleExportCSV = () => {
    const ok = exportCSV(transactions);
    onToast(ok ? `Exported ${transactions.length} transactions as CSV` : 'No data to export', ok ? 'success' : 'error');
  };

  const handleExportJSON = () => {
    const ok = exportJSON(transactions);
    onToast(ok ? `Exported ${transactions.length} transactions as JSON` : 'No data to export', ok ? 'success' : 'error');
  };

  const hasActiveFilters = filters.type !== 'all' || filters.cat || filters.month || filters.search;

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        {/* ── Toolbar ── */}
        <div className={styles.toolbar}>
          <div className={styles.filterGroup}>
            {['all', 'income', 'expense'].map(t => (
              <button
                key={t}
                className={`${styles.chip} ${filters.type === t ? styles.chipActive : ''}`}
                onClick={() => updateFilter('type', t)}
              >
                {t === 'all' ? 'All' : t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
            <select className={styles.miniSelect} value={filters.cat} onChange={e => updateFilter('cat', e.target.value)}>
              <option value="">All categories</option>
              {availableCategories.map(c => <option key={c}>{c}</option>)}
            </select>
            <select className={styles.miniSelect} value={filters.month} onChange={e => updateFilter('month', e.target.value)}>
              <option value="">All months</option>
              {availableMonths.map(m => (
                <option key={m} value={m}>{new Date(m + '-01').toLocaleDateString('en-IN', { month: 'short', year: 'numeric' })}</option>
              ))}
            </select>
            {hasActiveFilters && <button className={styles.clearBtn} onClick={resetFilters}>Clear</button>}
          </div>
          <div className={styles.actions}>
            <span className={styles.count}>{total} records</span>
            <button className={styles.exportBtn} onClick={handleExportCSV}><DownloadIcon /> CSV</button>
            <button className={styles.exportBtn} onClick={handleExportJSON}><DownloadIcon /> JSON</button>
            {isAdmin && (
              <button className={styles.addBtn} onClick={() => setModalOpen(true)}><PlusIcon /> Add</button>
            )}
          </div>
        </div>

        {transactions.length === 0 ? (
          <EmptyState emoji="🔍" title="No transactions found" subtitle="Adjust your filters or search query" />
        ) : (
          <>
            {/* ── Desktop/Tablet: Table ── */}
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th className={`${styles.th} ${sort.field === 'date' ? styles.thSorted : ''}`} onClick={() => toggleSort('date')}>
                      Date {sort.field === 'date' ? (sort.dir === 'desc' ? '↓' : '↑') : '↕'}
                    </th>
                    <th className={styles.th}>Description</th>
                    <th className={styles.th}>Category</th>
                    <th className={styles.th}>Type</th>
                    <th className={`${styles.th} ${styles.thRight} ${sort.field === 'amount' ? styles.thSorted : ''}`} onClick={() => toggleSort('amount')}>
                      Amount {sort.field === 'amount' ? (sort.dir === 'desc' ? '↓' : '↑') : '↕'}
                    </th>
                    {isAdmin && <th className={styles.th} />}
                  </tr>
                </thead>
                <tbody>
                  {transactions.map((tx, i) => (
                    <tr key={tx.id} className={styles.row} style={{ animationDelay: `${i * 0.025}s` }}>
                      <td className={styles.dateCell}>{formatDate(tx.date)}</td>
                      <td className={styles.descCell}>{tx.desc}</td>
                      <td><CategoryTag category={tx.cat} meta={CATEGORY_META[tx.cat]} /></td>
                      <td><TypePill type={tx.type} /></td>
                      <td className={`${styles.amountCell} ${tx.type === 'income' ? 'up' : 'down'}`}>
                        {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                      </td>
                      {isAdmin && (
                        <td>
                          <button className={styles.deleteBtn} onClick={() => { actions.deleteTransaction(tx.id); onToast('Transaction deleted'); }} title="Delete">
                            <TrashIcon />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* ── Mobile: Card List ── */}
            <div className={styles.cardList}>
              {transactions.map((tx, i) => {
                const meta   = CATEGORY_META[tx.cat] || {};
                const isInc  = tx.type === 'income';
                return (
                  <div key={tx.id} className={styles.txCard} style={{ animationDelay: `${i * 0.025}s` }}>
                    <div className={styles.txCardLeft}>
                      <div className={styles.txCardIcon} style={{ background: meta.bg || '#94A3B818' }}>
                        {meta.icon || '📌'}
                      </div>
                      <div className={styles.txCardInfo}>
                        <p className={styles.txCardDesc}>{tx.desc}</p>
                        <p className={styles.txCardMeta}>{tx.cat} · {new Date(tx.date).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</p>
                      </div>
                    </div>
                    <div className={styles.txCardRight}>
                      <p className={`${styles.txCardAmt} mono ${isInc ? 'up' : 'down'}`}>
                        {isInc ? '+' : '-'}{formatCompact(tx.amount)}
                      </p>
                      <TypePill type={tx.type} />
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Transaction">
        <AddTransactionForm onSubmit={handleAdd} onCancel={() => setModalOpen(false)} />
      </Modal>
    </div>
  );
}

const DownloadIcon = () => <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"><path d="M6 1v6M4 5l2 2 2-2"/><path d="M1 9v1a1 1 0 001 1h8a1 1 0 001-1V9"/></svg>;
const PlusIcon    = () => <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><line x1="6" y1="1" x2="6" y2="11"/><line x1="1" y1="6" x2="11" y2="6"/></svg>;
const TrashIcon   = () => <svg width="13" height="13" viewBox="0 0 13 13" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><polyline points="1,3 12,3"/><path d="M2 3l.8 8a1 1 0 001 .9h5.4a1 1 0 001-.9L11 3"/><path d="M4.5 3V2a.5.5 0 01.5-.5h3a.5.5 0 01.5.5v1"/></svg>;
