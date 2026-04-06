import { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';

const DEFAULT_FILTERS = {
  type:   'all',      // 'all' | 'income' | 'expense'
  cat:    '',         // category name or ''
  month:  '',         // 'YYYY-MM' or ''
  search: '',
};

const DEFAULT_SORT = { field: 'date', dir: 'desc' };

export function useTransactions() {
  const { state } = useApp();
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [sort, setSort]       = useState(DEFAULT_SORT);

  const updateFilter = (key, value) =>
    setFilters(prev => ({ ...prev, [key]: value }));

  const toggleSort = (field) =>
    setSort(prev => ({
      field,
      dir: prev.field === field && prev.dir === 'desc' ? 'asc' : 'desc',
    }));

  const resetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    setSort(DEFAULT_SORT);
  };

  // Derived — computed only when deps change, never stored in state
  const filtered = useMemo(() => {
    let result = [...state.transactions];

    if (filters.type !== 'all')
      result = result.filter(t => t.type === filters.type);

    if (filters.cat)
      result = result.filter(t => t.cat === filters.cat);

    if (filters.month)
      result = result.filter(t => t.date.startsWith(filters.month));

    if (filters.search) {
      const q = filters.search.toLowerCase();
      result = result.filter(
        t => t.desc.toLowerCase().includes(q) || t.cat.toLowerCase().includes(q)
      );
    }

    result.sort((a, b) => {
      const va = sort.field === 'date' ? new Date(a.date) : a.amount;
      const vb = sort.field === 'date' ? new Date(b.date) : b.amount;
      return sort.dir === 'desc' ? vb - va : va - vb;
    });

    return result;
  }, [state.transactions, filters, sort]);

  const availableMonths = useMemo(() => {
    const set = new Set(state.transactions.map(t => t.date.slice(0, 7)));
    return [...set].sort().reverse();
  }, [state.transactions]);

  const availableCategories = useMemo(() => {
    const set = new Set(state.transactions.map(t => t.cat));
    return [...set].sort();
  }, [state.transactions]);

  return {
    transactions: filtered,
    total: filtered.length,
    filters,
    sort,
    updateFilter,
    toggleSort,
    resetFilters,
    availableMonths,
    availableCategories,
  };
}
