import { Wallet, Lightbulb } from 'lucide-react';
import { formatCurrency } from '../utils/profileUtils';

function BudgetSettingsSection({ budget, budgetMonth, monthlySpent, budgetPercentage, budgetRemaining, budgetTips, onEditBudget }) {
  return (
        <section className="profile-section">

          <div className="profile-section-heading">
            <p>Manage your monthly spending limit.</p>
          </div>

          <div className="profile-budget-card">

            <div className="profile-budget-top">
              <div>
                <span className="profile-card-label">
                  Monthly spending limit
                </span>

                <h2>{formatCurrency(budget)}</h2>

                <span className="profile-budget-month">
                  {budgetMonth}
                </span>
              </div>

              <div className="profile-budget-icon">
                <Wallet size={24} />
              </div>
            </div>

            <div className="profile-budget-progress">

              <div className="profile-budget-progress-label">
                <span>Spent</span>
                <strong>{formatCurrency(monthlySpent)}</strong>
              </div>

              <div className="profile-budget-track">
                <div
                  className={`profile-budget-fill ${budget > 0 && monthlySpent > budget
                    ? 'over-budget'
                    : ''
                    }`}
                  style={{
                    width: `${budgetPercentage}%`
                  }}
                />
              </div>

              <div className="profile-budget-footer">
                <span>
                  {budget > 0
                    ? `${budgetPercentage.toFixed(0)}% used`
                    : 'Set a budget to track spending'}
                </span>

                <strong
                  className={
                    budgetRemaining < 0
                      ? 'budget-negative'
                      : ''
                  }
                >
                  {budget > 0
                    ? `${formatCurrency(Math.abs(budgetRemaining))} ${budgetRemaining < 0
                      ? 'over budget'
                      : 'remaining'
                    }`
                    : 'No budget set'}
                </strong>
              </div>

            </div>

            <button
              type="button"
              className="profile-budget-edit-button"
              onClick={onEditBudget}
            >
              <Wallet size={17} />
              Edit Monthly Budget
            </button>

          </div>

          <div className="profile-budget-tips">
            <div className="profile-tip-icon">
              <Lightbulb size={21} />
            </div>

            <div>
              <h4>Budget tips</h4>
              <p>{budgetTips}</p>
            </div>
          </div>

        </section>

  );
}

export default BudgetSettingsSection;
