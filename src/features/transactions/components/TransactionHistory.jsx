import { ChevronRight, ReceiptText } from 'lucide-react';
import CategoryBadge from '../../categories/components/CategoryBadge';
import { getCategoryColorStyle } from '../../categories/services/categoryService';
import { formatTransactionCurrency, getTransactionDateLabel } from '../utils/transactionUtils';

export default function TransactionHistory({ filteredExpenses, groupedExpenses, visibleCount, search, customCategories, accounts = [], onSelectExpense, onLoadMore }) {
  const accountNames = new Map(accounts.map((account) => [account.id, account.name]));
  return (
    <section className="transaction-history">
      <div className="transaction-section-heading">
        <div><h3>Transaction history</h3><p>Your complete expense activity</p></div>
      </div>
      {filteredExpenses.length > 0 ? (
        Object.entries(groupedExpenses).map(([date, items]) => (
          <div className="transaction-date-group" key={date}>
            <h4>{getTransactionDateLabel(date)}</h4>
            <div className="transaction-group-card">
              {items.map((expense) => {
                const categoryStyle = getCategoryColorStyle(expense.category, customCategories);
                return (
                  <button type="button" className="transaction-history-item" key={expense.id} onClick={() => onSelectExpense(expense)}>
                    <CategoryBadge category={expense.category} customCategories={customCategories} colorStyle={categoryStyle} size={20} variant="history" />
                    <div className="transaction-history-details">
                      <strong>{expense.note.trim() || expense.category}</strong>
                      <span>
                        {expense.category}
                        {' · '}
                        {accountNames.get(expense.accountId) || 'Primary Account'}
                      </span>
                    </div>
                    <strong className="transaction-history-amount">{formatTransactionCurrency(expense.amount)}</strong>
                    <ChevronRight size={17} className="transaction-chevron" />
                  </button>
                );
              })}
            </div>
          </div>
        ))
      ) : (
        <div className="transaction-empty-state">
          <ReceiptText size={32} /><h3>No transactions found</h3>
          <p>{search ? 'Try searching with a different keyword.' : 'Your expenses will appear here once you add them.'}</p>
        </div>
      )}
      {visibleCount < filteredExpenses.length && (
        <button type="button" className="transaction-load-more" onClick={onLoadMore}>
          Load more transactions <span>({filteredExpenses.length - visibleCount} remaining)</span>
        </button>
      )}
    </section>
  );
}
