import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

const DATE_OPTIONS = [
  { label: 'All Time', value: 'all' },
  { label: 'This Month', value: 'thisMonth' },
  { label: 'Last Month', value: 'lastMonth' },
  { label: 'Custom Range', value: 'custom' }
];
const SORT_OPTIONS = [
  { label: 'Newest first', value: 'newest' },
  { label: 'Oldest first', value: 'oldest' },
  { label: 'Highest amount', value: 'highest' },
  { label: 'Lowest amount', value: 'lowest' }
];

export default function TransactionFilterModal({ open, filters, setFilters, categories, error, onErrorClear, onClose, onReset, onApply }) {
  if (!open) return null;

  const update = (key, value) => setFilters((previous) => ({ ...previous, [key]: value }));
  const toggleCategory = (name) => update('categories', filters.categories.includes(name)
    ? filters.categories.filter((item) => item !== name)
    : [...filters.categories, name]);

  return createPortal(
    <div className="expense-confirm-overlay" onClick={onClose}>
      <div className="transaction-filter-modal" role="dialog" aria-modal="true" aria-labelledby="transaction-filter-title" onClick={(event) => event.stopPropagation()}>
        <div className="transaction-filter-header">
          <h3 id="transaction-filter-title">Filter Transactions</h3>
          <button type="button" onClick={onClose} aria-label="Close filters"><X size={20} /></button>
        </div>
        <div className="transaction-filter-content">
          <div className="transaction-filter-section">
            <h4>Date range</h4>
            <div className="transaction-date-options">
              {DATE_OPTIONS.map((option) => (
                <button key={option.value} type="button" className={filters.dateRange === option.value ? 'active' : ''} onClick={() => update('dateRange', option.value)}>{option.label}</button>
              ))}
            </div>
            {filters.dateRange === 'custom' && (
              <div className="transaction-custom-dates">
                <div><label>From date</label><input type="date" value={filters.startDate} onChange={(event) => update('startDate', event.target.value)} /></div>
                <div><label>To date</label><input type="date" value={filters.endDate} onChange={(event) => update('endDate', event.target.value)} /></div>
              </div>
            )}
          </div>
          <div className="transaction-filter-section">
            <h4>Categories</h4>
            <div className="transaction-category-options">
              {categories.map((category) => {
                const name = typeof category === 'string' ? category : category.name;
                const selected = filters.categories.includes(name);
                return <button key={name} type="button" className={selected ? 'active' : ''} onClick={() => toggleCategory(name)}>{name}</button>;
              })}
            </div>
          </div>
          <div className="transaction-filter-section">
            <h4>Amount range</h4>
            <div className="transaction-amount-range">
              <div><label>Minimum amount</label><input type="number" min="0" placeholder="₹ 0" value={filters.minAmount} onChange={(event) => update('minAmount', event.target.value)} /></div>
              <div><label>Maximum amount</label><input type="number" min="0" placeholder="No limit" value={filters.maxAmount} onChange={(event) => update('maxAmount', event.target.value)} /></div>
            </div>
          </div>
          <div className="transaction-filter-section">
            <h4>Sort by</h4>
            <div className="transaction-sort-options">
              {SORT_OPTIONS.map((option) => (
                <button key={option.value} type="button" className={filters.sortBy === option.value ? 'active' : ''} onClick={() => update('sortBy', option.value)}>{option.label}</button>
              ))}
            </div>
          </div>
        </div>
        {error && <p className="transaction-filter-error">{error}</p>}
        <div className="transaction-filter-actions">
          <button type="button" onClick={() => { onErrorClear(); onReset(); }}>Reset</button>
          <button type="button" onClick={onApply}>Apply Filters</button>
        </div>
      </div>
    </div>,
    document.body
  );
}
