import { useApp } from '../../context/AppContext';
import styles from './Topbar.module.css';

const PAGE_TITLES = {
  overview:     'Overview',
  transactions: 'Transactions',
  insights:     'Insights',
};

// isDesktop / isMobile come from useBreakpoint() in App.jsx —
// conditional rendering is driven by JS, not CSS display:none.
// This means React always knows the correct layout state.
export function Topbar({
  activePage,
  showSearch,
  searchValue,
  onSearchChange,
  onMenuClick,
  isDesktop,
  isMobile,
}) {
  const { state, actions } = useApp();

  return (
    <header className={styles.topbar}>
      <div className={styles.left}>

        {/* Hamburger: only rendered on tablet + mobile (not desktop) */}
        {!isDesktop && (
          <button
            className={styles.hamburger}
            onClick={onMenuClick}
            aria-label="Open navigation menu"
          >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none"
              stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <line x1="1" y1="4"  x2="15" y2="4"/>
              <line x1="1" y1="8"  x2="15" y2="8"/>
              <line x1="1" y1="12" x2="15" y2="12"/>
            </svg>
          </button>
        )}

        <h1 className={styles.title}>{PAGE_TITLES[activePage]}</h1>
      </div>

      <div className={styles.right}>

        {/* Search: shown on desktop always, on tablet only for transactions */}
        {showSearch && (
          <div className={styles.searchWrap}>
            <svg className={styles.searchIcon} width="13" height="13"
              viewBox="0 0 13 13" fill="none" stroke="currentColor" strokeWidth="1.6">
              <circle cx="5.5" cy="5.5" r="4"/>
              <line x1="8.8" y1="8.8" x2="12" y2="12"/>
            </svg>
            <input
              className={styles.searchInput}
              placeholder="Search transactions..."
              value={searchValue}
              onChange={e => onSearchChange(e.target.value)}
              aria-label="Search transactions"
            />
          </div>
        )}

        {/* Theme toggle: only in topbar on mobile (sidebar is hidden on mobile) */}
        {isMobile && (
          <button
            className={`${styles.themeToggle} ${state.theme === 'light' ? styles.toggleOn : ''}`}
            onClick={() => actions.setTheme(state.theme === 'dark' ? 'light' : 'dark')}
            aria-label="Toggle colour theme"
          />
        )}

        {/* Role pill: hidden on mobile to save space */}
        {!isMobile && (
          <span className={`${styles.rolePill} ${styles[state.role]}`}>
            {state.role === 'admin' ? 'Admin' : 'Viewer'}
          </span>
        )}
      </div>
    </header>
  );
}
