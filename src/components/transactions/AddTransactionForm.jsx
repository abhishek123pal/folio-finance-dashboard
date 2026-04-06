import { useState } from 'react';
import { CATEGORIES } from '../../data/transactions';
import { generateId } from '../../utils/finance';
import styles from './AddTransactionForm.module.css';

const EMPTY_FORM = {
  desc:   '',
  amount: '',
  date:   new Date().toISOString().split('T')[0],
  type:   'expense',
  cat:    'Food',
};

export function AddTransactionForm({ onSubmit, onCancel }) {
  const [form, setForm]     = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  const set = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }));
    setErrors(prev => ({ ...prev, [key]: undefined }));
  };

  const validate = () => {
    const e = {};
    if (!form.desc.trim())          e.desc   = 'Description is required';
    if (!form.amount || form.amount <= 0) e.amount = 'Enter a valid amount';
    if (!form.date)                 e.date   = 'Date is required';
    return e;
  };

  const handleSubmit = () => {
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    onSubmit({
      id:     generateId(),
      desc:   form.desc.trim(),
      amount: parseFloat(form.amount),
      date:   form.date,
      type:   form.type,
      cat:    form.cat,
    });

    setForm(EMPTY_FORM);
  };

  return (
    <div className={styles.form}>
      {/* Description */}
      <div className={styles.field}>
        <label className={styles.label}>Description</label>
        <input
          className={`${styles.input} ${errors.desc ? styles.inputError : ''}`}
          placeholder="e.g. Zomato dinner"
          value={form.desc}
          onChange={e => set('desc', e.target.value)}
        />
        {errors.desc && <p className={styles.errorMsg}>{errors.desc}</p>}
      </div>

      {/* Amount + Date */}
      <div className={styles.row}>
        <div className={styles.field}>
          <label className={styles.label}>Amount (₹)</label>
          <input
            className={`${styles.input} ${errors.amount ? styles.inputError : ''}`}
            type="number"
            min="1"
            placeholder="0"
            value={form.amount}
            onChange={e => set('amount', e.target.value)}
          />
          {errors.amount && <p className={styles.errorMsg}>{errors.amount}</p>}
        </div>
        <div className={styles.field}>
          <label className={styles.label}>Date</label>
          <input
            className={`${styles.input} ${errors.date ? styles.inputError : ''}`}
            type="date"
            value={form.date}
            onChange={e => set('date', e.target.value)}
          />
          {errors.date && <p className={styles.errorMsg}>{errors.date}</p>}
        </div>
      </div>

      {/* Type + Category */}
      <div className={styles.row}>
        <div className={styles.field}>
          <label className={styles.label}>Type</label>
          <select className={styles.input} value={form.type} onChange={e => set('type', e.target.value)}>
            <option value="expense">Expense</option>
            <option value="income">Income</option>
          </select>
        </div>
        <div className={styles.field}>
          <label className={styles.label}>Category</label>
          <select className={styles.input} value={form.cat} onChange={e => set('cat', e.target.value)}>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
      </div>

      {/* Actions */}
      <div className={styles.actions}>
        <button className={styles.cancelBtn} onClick={onCancel} type="button">Cancel</button>
        <button className={styles.submitBtn} onClick={handleSubmit} type="button">Save Transaction</button>
      </div>
    </div>
  );
}
