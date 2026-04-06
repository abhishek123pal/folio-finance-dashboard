import { useApp } from '../../context/AppContext';
import styles from './Drawer.module.css';

const NAV = [
  { id: 'overview',     label: 'Overview',
    icon: <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><rect x="1" y="1" width="6" height="6" rx="1.5"/><rect x="9" y="1" width="6" height="6" rx="1.5"/><rect x="1" y="9" width="6" height="6" rx="1.5"/><rect x="9" y="9" width="6" height="6" rx="1.5"/></svg> },
  { id: 'transactions', label: 'Transactions',
    icon: <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><line x1="2" y1="4" x2="14" y2="4"/><line x1="2" y1="8" x2="14" y2="8"/><line x1="2" y1="12" x2="9" y2="12"/></svg> },
  { id: 'insights',     label: 'Insights',
    icon: <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><polyline points="1,13 5,7.5 9,10 15,3.5"/><polyline points="11.5,3.5 15,3.5 15,7"/></svg> },
];

export function Drawer({ open, activePage, onNavigate, onClose, user, onLogout }) {
  const { state, actions } = useApp();

  return (
    <>
      {open && <div className={styles.overlay} onClick={onClose} />}
      <aside className={`${styles.drawer} ${open ? styles.open : ''}`}>
        <div className={styles.logo}>
          <div className={styles.logoMark}>F</div>
          <span className={styles.logoName}>Folio</span>
        </div>

        <nav className={styles.nav}>
          <p className={styles.groupLabel}>Main</p>
          {NAV.map(item => (
            <button
              key={item.id}
              className={`${styles.navItem} ${activePage === item.id ? styles.active : ''}`}
              onClick={() => onNavigate(item.id)}
            >
              <span className={styles.icon}>{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </nav>

        <div className={styles.bottom}>
          {user && (
            <div className={styles.userRow}>
              {user.photoURL
                ? <img src={user.photoURL} alt="avatar" className={styles.avatar} referrerPolicy="no-referrer" />
                : <div className={styles.avatarFallback}>{(user.displayName || user.email || 'U')[0].toUpperCase()}</div>
              }
              <div className={styles.userInfo}>
                <p className={styles.userName}>{user.displayName || 'User'}</p>
                <p className={styles.userEmail}>{user.email}</p>
              </div>
            </div>
          )}

          <div className={styles.controlGroup}>
            <p className={styles.controlLabel}>Role</p>
            <select className={styles.roleSelect} value={state.role} onChange={e => { actions.setRole(e.target.value); onClose(); }}>
              <option value="viewer">Viewer</option>
              <option value="admin">Admin</option>
            </select>
          </div>

          <div className={styles.themeRow}>
            <span className={styles.themeLabel}>Light mode</span>
            <button
              className={`${styles.toggle} ${state.theme === 'light' ? styles.toggleOn : ''}`}
              onClick={() => actions.setTheme(state.theme === 'dark' ? 'light' : 'dark')}
              aria-label="Toggle theme"
            />
          </div>

          <button className={styles.logoutBtn} onClick={() => { onLogout(); onClose(); }}>
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 13H2a1 1 0 01-1-1V2a1 1 0 011-1h3"/>
              <polyline points="10,10 13,7 10,4"/>
              <line x1="13" y1="7" x2="5" y2="7"/>
            </svg>
            <span>Sign out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
