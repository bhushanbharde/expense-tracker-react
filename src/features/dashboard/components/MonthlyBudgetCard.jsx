import { ChevronRight } from 'lucide-react';
import { formatDashboardCurrency } from '../utils/dashboardUtils';

export default function MonthlyBudgetCard({
    monthlyBudget, totalSpent, remaining, budgetPercentage,
    progressPercentage, onOpenBudget
}) {
    return (
        <section className="home-budget-card">
            <div className="home-section-heading">
                <div><h3>Monthly budget</h3><p>Keep track of your spending limit</p></div>
                <button className="text-action" type="button" onClick={onOpenBudget}>
                    View details <ChevronRight size={16} />
                </button>
            </div>
            <div className="budget-amounts">
                <div><span className="budget-caption">Spent</span>
                    <strong>{formatDashboardCurrency(totalSpent)}</strong></div>
                <div className="budget-remaining"><span className="budget-caption">Remaining</span>
                    <strong>{monthlyBudget > 0 ? formatDashboardCurrency(remaining) : '—'}</strong></div>
            </div>
            <div className="budget-progress-track">
                <div className="budget-progress-fill" style={{ width: `${progressPercentage}%` }} />
            </div>
            <div className="budget-footer">
                <span>{monthlyBudget > 0 ? `${Math.round(budgetPercentage)}% used` : 'No budget set'}</span>
                <span>Budget: {monthlyBudget > 0 ? formatDashboardCurrency(monthlyBudget) : 'Not set'}</span>
            </div>
        </section>
    );
}
