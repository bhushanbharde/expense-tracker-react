import { ChevronRight, Trash2 } from 'lucide-react';
import CategoryBadge from '../../categories/components/CategoryBadge';
import { getCategoryColorStyle } from '../../categories/services/categoryService';
import { formatDashboardCurrency } from '../utils/dashboardUtils';

export default function RecentTransactions({
    transactions, customCategories, onNavigate, onEditExpense, onDeleteExpense
}) {
    return (
        <section className="home-recent-section">
            <div className="home-section-heading"><div>
                <h3>Recent transactions</h3><p>Your latest expenses</p>
            </div><button className="text-action" type="button" onClick={() => onNavigate('transactions')}>
                See all <ChevronRight size={16} />
            </button></div>
            <div className="home-transaction-list">
                {transactions.length > 0 ? transactions.map(transaction => {
                    const colors = getCategoryColorStyle(transaction.category, customCategories);
                    return (
                        <div className="home-transaction-item" key={transaction.id}>
                            <CategoryBadge category={transaction.category} customCategories={customCategories}
                                colorStyle={colors} size={19} />
                            <div className="transaction-details">
                                <strong>{transaction.name}</strong>
                                <span>{transaction.category} · {transaction.date}</span>
                            </div>
                            <strong className="transaction-amount">{formatDashboardCurrency(transaction.amount)}</strong>
                            <button type="button" className="text-action" onClick={() => onEditExpense(transaction.id)}
                                aria-label={`Edit ${transaction.name}`}>Edit</button>
                            <button type="button" className="text-action delete-action"
                                onClick={() => onDeleteExpense(transaction)} aria-label={`Delete ${transaction.name}`}>
                                <Trash2 size={16} />
                            </button>
                        </div>
                    );
                }) : <p>No transactions yet. Add your first expense to get started.</p>}
            </div>
        </section>
    );
}
