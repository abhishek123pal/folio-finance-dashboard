import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import styles from './Sidebar.module.css';

const NAV = [
  { id: 'overview',     label: 'Overview',
    icon: <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><rect x="1" y="1" width="6" height="6" rx="1.5"/><rect x="9" y="1" width="6" height="6" rx="1.5"/><rect x="1" y="9" width="6" height="6" rx="1.5"/><rect x="9" y="9" width="6" height="6" rx="1.5"/></svg> },
  { id: 'transactions', label: 'Transactions',
    icon: <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><line x1="2" y1="4" x2="14" y2="4"/><line x1="2" y1="8" x2="14" y2="8"/><line x1="2" y1="12" x2="9" y2="12"/></svg> },
  { id: 'insights',     label: 'Insights',
    icon: <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><polyline points="1,13 5,7.5 9,10 15,3.5"/><polyline points="11.5,3.5 15,3.5 15,7"/></svg> },
];

export function Sidebar({ activePage, onNavigate, user, onLogout }) {
  const { state, actions } = useApp();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''}`}>
      <div className={styles.logo}>
        <div className={styles.logoMark}>F</div>
        {!collapsed && <span className={styles.logoName}>Folio</span>}
      </div>

      <nav className={styles.nav}>
        {!collapsed && <p className={styles.groupLabel}>Main</p>}
        {NAV.map(item => (
          <button
            key={item.id}
            className={`${styles.navItem} ${activePage === item.id ? styles.active : ''}`}
            onClick={() => onNavigate(item.id)}
            title={collapsed ? item.label : undefined}
          >
            <span className={styles.icon}>{item.icon}</span>
            {!collapsed && <span>{item.label}</span>}
          </button>
        ))}
      </nav>

      <div className={styles.bottom}>
        {/* User info */}
        {user && (
          <div className={styles.userRow} title={user.displayName || user.email}>
            {user.photoURL
              ? <img src={user.photoURL} alt="avatar" className={styles.avatar} referrerPolicy="no-referrer" />
              : <div className={styles.avatarFallback}>{(user.displayName || user.email || 'U')[0].toUpperCase()}</div>
            }
            {!collapsed && (
              <div className={styles.userInfo}>
                <p className={styles.userName}>{user.displayName || 'User'}</p>
                <p className={styles.userEmail}>{user.email}</p>
              </div>
            )}
          </div>
        )}

        <div className={styles.controlGroup}>
          {!collapsed && <p className={styles.controlLabel}>Role</p>}
          <select className={styles.roleSelect} value={state.role} onChange={e => actions.setRole(e.target.value)}>
            <option value="viewer">Viewer</option>
            <option value="admin">Admin</option>
          </select>
        </div>

        <div className={styles.themeRow}>
          {!collapsed && <span className={styles.themeLabel}>Light mode</span>}
          <button
            className={`${styles.toggle} ${state.theme === 'light' ? styles.toggleOn : ''}`}
            onClick={() => actions.setTheme(state.theme === 'dark' ? 'light' : 'dark')}
            aria-label="Toggle theme"
          />
        </div>

        {/* Logout */}
        <button className={styles.logoutBtn} onClick={onLogout} title="Sign out">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 13H2a1 1 0 01-1-1V2a1 1 0 011-1h3"/>
            <polyline points="10,10 13,7 10,4"/>
            <line x1="13" y1="7" x2="5" y2="7"/>
          </svg>
          {!collapsed && <span>Sign out</span>}
        </button>

        <button className={styles.collapseBtn} onClick={() => setCollapsed(c => !c)} title={collapsed ? 'Expand' : 'Collapse'}>
          <svg width="15" height="15" viewBox="0 0 15 15" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
            <line x1="2" y1="4" x2="13" y2="4"/><line x1="2" y1="7.5" x2="13" y2="7.5"/><line x1="2" y1="11" x2="13" y2="11"/>
          </svg>
        </button>
      </div>
    </aside>
  );
}
