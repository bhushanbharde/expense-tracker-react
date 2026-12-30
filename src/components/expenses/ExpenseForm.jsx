
import { useEffect, useState } from 'react';
import { X } from 'lucide-react';

import { useExpenseData } from '../../context/ExpenseDataContext';
import { getAllCategories } from '../../features/categories/services/categoryService';
import { toISO } from '../../services/expenseService';

import './ExpenseForm.css';

function ExpenseForm({
  isOpen,
  onClose,
  initialExpense = null
}) {
  const {
    categories: customCategories,
    addExpense,
    updateExpense
  } = useExpenseData();

  const allCategories = getAllCategories(customCategories);
  const isEditing = Boolean(initialExpense);

  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [date, setDate] = useState(toISO(new Date()));
  const [note, setNote] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;

    if (initialExpense) {
      setAmount(String(initialExpense.amount));
      setCategory(initialExpense.category);
      setDate(initialExpense.date);
      setNote(initialExpense.note || '');
    } else {
      setAmount('');
      setCategory('Food');
      setDate(toISO(new Date()));
      setNote('');
    }

    setError('');
  }, [isOpen, initialExpense]);

  useEffect(() => {
    if (!isOpen) return;

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  function handleSubmit(event) {
    event.preventDefault();
    setError('');

    try {
      const expenseData = {
        amount,
        category,
        date,
        note
      };

      if (isEditing) {
        updateExpense(initialExpense.id, expenseData);
      } else {
        addExpense(expenseData);
      }

      onClose();
    } catch (err) {
      setError(err.message || 'Unable to save expense.');
    }
  }

  return (
    <div
      className="expense-form-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <section
        className="expense-form-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="expense-form-title"
      >
        <div className="expense-form-header">
          <div>
            <h2 id="expense-form-title">
              {isEditing ? 'Edit expense' : 'Add expense'}
            </h2>
            <p>
              {isEditing
                ? 'Update your expense details'
                : 'Record a new expense'}
            </p>
          </div>

          <button
            type="button"
            className="expense-form-close"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="expense-form-body">
            <div className="expense-form-field">
              <label htmlFor="expense-amount">Amount</label>

              <div className="expense-amount-input">
                <span>₹</span>
                <input
                  id="expense-amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="0.00"
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                  required
                  autoFocus
                />
              </div>
            </div>

            <div className="expense-form-field">
              <label htmlFor="expense-category">Category</label>

              <select
                id="expense-category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
                required
              >
                {allCategories.map((item) => (
                  <option key={item.name} value={item.name}>
                    {item.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="expense-form-field">
              <label htmlFor="expense-date">Date</label>

              <input
                id="expense-date"
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                required
              />
            </div>

            <div className="expense-form-field">
              <label htmlFor="expense-note">
                Note <span className="expense-form-optional">Optional</span>
              </label>

              <input
                id="expense-note"
                type="text"
                placeholder="What was this expense for?"
                value={note}
                onChange={(event) => setNote(event.target.value)}
                maxLength={100}
              />
            </div>

            {error && (
              <p className="expense-form-error" role="alert">
                {error}
              </p>
            )}
          </div>

          <div className="expense-form-actions">
            <button
              type="button"
              className="expense-form-cancel"
              onClick={onClose}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="expense-form-submit"
            >
              {isEditing ? 'Save changes' : 'Save expense'}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default ExpenseForm;
