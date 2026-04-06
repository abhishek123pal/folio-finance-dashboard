const KEYS = {
  TRANSACTIONS: 'folio_transactions',
  THEME:        'folio_theme',
  ROLE:         'folio_role',
};

export const storage = {
  get(key, fallback = null) {
    try {
      const val = localStorage.getItem(key);
      return val !== null ? JSON.parse(val) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Silently fail — storage quota exceeded or private mode
    }
  },
  remove(key) {
    try { localStorage.removeItem(key); } catch { /* noop */ }
  },
};

export { KEYS };
