import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import styles from './UI.module.css';

// ─── Toast ────────────────────────────────────────────────────────
export function Toast({ toast }) {
  return (
    <div className={`${styles.toast} ${toast.visible ? styles.toastVisible : ''}`}>
      <span className={styles.toastDot} style={{ background: toast.type === 'error' ? 'var(--red)' : 'var(--green)' }} />
      {toast.message}
    </div>
  );
}

// ─── Modal — rendered via Portal so position:fixed works correctly
//     regardless of any overflow:hidden ancestor                   ─
export function Modal({ open, onClose, title, children }) {
  // Lock body scroll while modal is open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  if (!open) return null;

  return createPortal(
    <div
      className={styles.overlay}
      onClick={e => e.target === e.currentTarget && onClose()}
      role="presentation"
    >
      <div
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className={styles.modalHeader}>
          <h2 className={styles.modalTitle}>{title}</h2>
          <button className={styles.closeBtn} onClick={onClose} aria-label="Close">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="1" y1="1" x2="13" y2="13"/>
              <line x1="13" y1="1" x2="1" y2="13"/>
            </svg>
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body  // Portal target — renders outside all overflow:hidden ancestors
  );
}

// ─── Shimmer skeleton ─────────────────────────────────────────────
export function Shimmer({ height = 88, style = {} }) {
  return <div className={styles.shimmer} style={{ height, borderRadius: 'var(--radius-md)', ...style }} />;
}

// ─── Empty state ──────────────────────────────────────────────────
export function EmptyState({ emoji = '🔍', title = 'No data', subtitle = '' }) {
  return (
    <div className={styles.emptyState}>
      <div className={styles.emptyEmoji}>{emoji}</div>
      <p className={styles.emptyTitle}>{title}</p>
      {subtitle && <p className={styles.emptySub}>{subtitle}</p>}
    </div>
  );
}

// ─── Category tag chip ────────────────────────────────────────────
export function CategoryTag({ category, meta }) {
  return (
    <span
      className={styles.catTag}
      style={{ background: meta?.bg || '#94A3B818', color: meta?.color || '#94A3B8' }}
    >
      {category}
    </span>
  );
}

// ─── Type pill ────────────────────────────────────────────────────
export function TypePill({ type }) {
  return (
    <span
      className={styles.typePill}
      style={{
        background: type === 'income' ? 'var(--green-bg)' : 'var(--red-bg)',
        color:      type === 'income' ? 'var(--green)'    : 'var(--red)',
      }}
    >
      {type}
    </span>
  );
}
