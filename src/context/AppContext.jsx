import { createContext, useContext, useReducer, useEffect } from 'react';
import { SEED_TRANSACTIONS } from '../data/transactions';
import { storage, KEYS } from '../utils/storage';

// ─── Initial State ────────────────────────────────────────────────────────────
const initialState = {
  transactions: storage.get(KEYS.TRANSACTIONS, SEED_TRANSACTIONS),
  role:         storage.get(KEYS.ROLE, 'viewer'),   // 'viewer' | 'admin'
  theme:        storage.get(KEYS.THEME, 'dark'),    // 'dark' | 'light'
  loading:      false,
};

// ─── Reducer — all state mutations in one place ───────────────────────────────
function appReducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };

    case 'LOAD_TRANSACTIONS':
      return { ...state, transactions: action.payload, loading: false };

    case 'ADD_TRANSACTION': {
      const updated = [action.payload, ...state.transactions];
      storage.set(KEYS.TRANSACTIONS, updated);
      return { ...state, transactions: updated };
    }

    case 'DELETE_TRANSACTION': {
      const updated = state.transactions.filter(t => t.id !== action.payload);
      storage.set(KEYS.TRANSACTIONS, updated);
      return { ...state, transactions: updated };
    }

    case 'SET_ROLE':
      storage.set(KEYS.ROLE, action.payload);
      return { ...state, role: action.payload };

    case 'SET_THEME':
      storage.set(KEYS.THEME, action.payload);
      return { ...state, theme: action.payload };

    case 'RESET_DATA':
      storage.set(KEYS.TRANSACTIONS, SEED_TRANSACTIONS);
      return { ...state, transactions: SEED_TRANSACTIONS };

    default:
      return state;
  }
}

// ─── Context ──────────────────────────────────────────────────────────────────
const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Sync theme class on <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.theme);
  }, [state.theme]);

  const actions = {
    addTransaction:    (tx)  => dispatch({ type: 'ADD_TRANSACTION',    payload: tx }),
    deleteTransaction: (id)  => dispatch({ type: 'DELETE_TRANSACTION', payload: id }),
    setRole:           (r)   => dispatch({ type: 'SET_ROLE',           payload: r }),
    setTheme:          (t)   => dispatch({ type: 'SET_THEME',          payload: t }),
    resetData:         ()    => dispatch({ type: 'RESET_DATA' }),

    // Simulated API load
    mockRefresh: async () => {
      dispatch({ type: 'SET_LOADING', payload: true });
      await new Promise(r => setTimeout(r, 700));
      dispatch({ type: 'LOAD_TRANSACTIONS', payload: state.transactions });
    },
  };

  return (
    <AppContext.Provider value={{ state, actions }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
