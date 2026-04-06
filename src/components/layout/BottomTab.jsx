import styles from './BottomTab.module.css';

const TABS = [
  { id: 'overview',     label: 'Overview',     icon: <svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor"><rect x="1" y="1" width="6" height="6" rx="1.5"/><rect x="9" y="1" width="6" height="6" rx="1.5"/><rect x="1" y="9" width="6" height="6" rx="1.5"/><rect x="9" y="9" width="6" height="6" rx="1.5"/></svg> },
  { id: 'transactions', label: 'Transactions', icon: <svg width="20" height="20" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><line x1="2" y1="4" x2="14" y2="4"/><line x1="2" y1="8" x2="14" y2="8"/><line x1="2" y1="12" x2="9" y2="12"/></svg> },
  { id: 'insights',     label: 'Insights',     icon: <svg width="20" height="20" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><polyline points="1,13 5,7.5 9,10 15,3.5"/><polyline points="11.5,3.5 15,3.5 15,7"/></svg> },
];

export function BottomTab({ activePage, onNavigate, onMenuClick }) {
  return (
    <nav className={styles.bar}>
      {TABS.map(tab => (
        <button
          key={tab.id}
          className={`${styles.tab} ${activePage === tab.id ? styles.active : ''}`}
          onClick={() => onNavigate(tab.id)}
        >
          {tab.icon}
          <span>{tab.label}</span>
        </button>
      ))}
      <button className={styles.tab} onClick={onMenuClick}>
        <svg width="20" height="20" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
          <circle cx="8" cy="5.5" r="2.5"/><path d="M2 14c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5"/>
        </svg>
        <span>More</span>
      </button>
    </nav>
  );
}
