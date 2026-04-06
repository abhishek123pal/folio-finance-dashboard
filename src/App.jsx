import { useState, useCallback } from 'react';
import { AppProvider }       from './context/AppContext';
import { Sidebar }           from './components/layout/Sidebar';
import { Topbar }            from './components/layout/Topbar';
import { Drawer }            from './components/layout/Drawer';
import { BottomTab }         from './components/layout/BottomTab';
import { OverviewPage }      from './components/dashboard/OverviewPage';
import { TransactionsPage }  from './components/transactions/TransactionsPage';
import { InsightsPage }      from './components/insights/InsightsPage';
import { LoginPage }         from './components/auth/LoginPage';
import { Toast }             from './components/ui/UI';
import { useToast }          from './hooks/useToast';
import { useBreakpoint }     from './hooks/useBreakpoint';
import { useAuth }           from './hooks/useAuth';
import './styles/globals.css';
import styles from './App.module.css';

function Dashboard({ user, onLogout }) {
  const [page, setPage]         = useState('overview');
  const [search, setSearch]     = useState('');
  const [drawerOpen, setDrawer] = useState(false);
  const { toast, show: showToast } = useToast();
  const { isMobile, isTablet, isDesktop } = useBreakpoint();

  const handleNavigate = useCallback((p) => {
    setPage(p);
    setSearch('');
    setDrawer(false);
  }, []);

  if (isDesktop && drawerOpen) setDrawer(false);

  return (
    <div className={styles.app}>
      {isDesktop && (
        <Sidebar
          activePage={page}
          onNavigate={handleNavigate}
          user={user}
          onLogout={onLogout}
        />
      )}

      {!isDesktop && (
        <Drawer
          open={drawerOpen}
          activePage={page}
          onNavigate={handleNavigate}
          onClose={() => setDrawer(false)}
          user={user}
          onLogout={onLogout}
        />
      )}

      <div className={styles.main}>
        <Topbar
          activePage={page}
          showSearch={page === 'transactions' && !isMobile}
          searchValue={search}
          onSearchChange={setSearch}
          onMenuClick={() => setDrawer(true)}
          isDesktop={isDesktop}
          isMobile={isMobile}
          user={user}
          onLogout={onLogout}
        />

        <main className={styles.content}>
          {page === 'overview'     && <OverviewPage />}
          {page === 'transactions' && (
            <TransactionsPage onToast={showToast} searchValue={search} />
          )}
          {page === 'insights'     && <InsightsPage />}
        </main>

        {isMobile && (
          <BottomTab
            activePage={page}
            onNavigate={handleNavigate}
            onMenuClick={() => setDrawer(true)}
          />
        )}
      </div>

      <Toast toast={toast} />
    </div>
  );
}

function AppShell() {
  const { user, loading, error, signInWithGoogle, logout } = useAuth();

  // Full-screen loader while Firebase checks auth state on startup
  if (loading) {
    return (
      <div style={{
        minHeight: '100vh', background: 'var(--bg)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexDirection: 'column', gap: '16px'
      }}>
        <div style={{
          width: '36px', height: '36px', background: 'var(--green)',
          borderRadius: '9px', display: 'flex', alignItems: 'center',
          justifyContent: 'center', fontFamily: 'var(--font-display)',
          fontSize: '16px', color: '#071208', fontWeight: 700
        }}>F</div>
        <div style={{
          width: '24px', height: '24px',
          border: '2px solid var(--bd3)', borderTopColor: 'var(--green)',
          borderRadius: '50%', animation: 'spin 0.7s linear infinite'
        }} />
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  // Not logged in → show login page
  if (!user) {
    return (
      <LoginPage
        onSignIn={signInWithGoogle}
        error={error}
        loading={loading}
      />
    );
  }

  // Logged in → show dashboard
  return (
    <AppProvider>
      <Dashboard user={user} onLogout={logout} />
    </AppProvider>
  );
}

export default function App() {
  return <AppShell />;
}
