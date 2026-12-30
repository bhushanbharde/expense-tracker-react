import { ArrowLeft } from 'lucide-react';
import CategoryBadge from '../../categories/components/CategoryBadge';
import { getCategoryColorStyle } from '../../categories/services/categoryService';
import { formatTransactionCurrency, getTransactionDateLabel } from '../utils/transactionUtils';

export default function TransactionDetail({ expense, customCategories, accounts = [], onBack }) {
  const accountName = accounts.find((account) => account.id === expense.accountId)?.name || 'Primary Account';
  const categoryStyle = getCategoryColorStyle(expense.category, customCategories);

  return (
    <div className="transactions-page">
      <div className="transaction-detail-header">
        <button type="button" className="transaction-back-button" onClick={onBack} aria-label="Back to transactions">
          <ArrowLeft size={21} />
        </button>
        <h2>Details</h2>
        <div className="transaction-header-spacer" />
      </div>
      <div className="transaction-detail-hero">
        <CategoryBadge category={expense.category} customCategories={customCategories} colorStyle={categoryStyle} size={30} variant="detail" />
        <h3>{expense.note.trim() || expense.category}</h3>
        <h1>{formatTransactionCurrency(expense.amount)}</h1>
        <span className="transaction-status">Recorded</span>
      </div>
      <div className="transaction-detail-card">
        <div className="transaction-detail-row"><span>Category</span><strong>{expense.category}</strong></div>
        <div className="transaction-detail-row"><span>Date</span><strong>{getTransactionDateLabel(expense.date)}</strong></div>
        <div className="transaction-detail-row"><span>Account</span><strong>{accountName}</strong></div>
        <div className="transaction-detail-row"><span>Amount</span><strong>{formatTransactionCurrency(expense.amount)}</strong></div>
        {expense.note && <div className="transaction-detail-row"><span>Note</span><strong>{expense.note}</strong></div>}
      </div>
      <div className="transaction-detail-actions">
        <button type="button" onClick={onBack}>Back to transactions</button>
      </div>
    </div>
  );
}
