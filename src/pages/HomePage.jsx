import {
  ArrowDownRight,
  ArrowUpRight,
  Plus,
  Wallet,
  ShoppingBag,
  Car,
  Utensils,
  HeartPulse,
  Ellipsis,
  ChevronRight,
} from 'lucide-react';

import './HomePage.css';

const categories = [
  { name: 'Food & Dining', amount: 8500, percentage: 75, icon: Utensils },
  { name: 'Shopping', amount: 6200, percentage: 55, icon: ShoppingBag },
  { name: 'Transport', amount: 3800, percentage: 35, icon: Car },
  { name: 'Healthcare', amount: 2400, percentage: 22, icon: HeartPulse },
];

const transactions = [
  { name: 'Grocery shopping', category: 'Food & Dining', date: 'Today', amount: 1250, icon: ShoppingBag },
  { name: 'Cab ride', category: 'Transport', date: 'Yesterday', amount: 350, icon: Car },
  { name: 'Restaurant', category: 'Food & Dining', date: 'Yesterday', amount: 850, icon: Utensils },
];

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function HomePage() {
  const totalSpent = 24500;
  const monthlyBudget = 40000;
  const remaining = monthlyBudget - totalSpent;
  const budgetPercentage = (totalSpent / monthlyBudget) * 100;

  return (
    <div className="home-page">

      <section className="home-welcome">
        <div>
          <p className="home-greeting">Welcome back,</p>
          <h2>Good morning!</h2>
          <p className="home-date">Here's your financial overview.</p>
        </div>

        <div className="home-month-label">
          December 2026
        </div>
      </section>

      <section className="home-summary-card">
        <div className="summary-card-top">
          <div>
            <p className="summary-label">Total spending this month</p>
            <h1>{formatCurrency(totalSpent)}</h1>
          </div>

          <div className="summary-icon">
            <Wallet size={22} />
          </div>
        </div>

        <div className="summary-comparison">
          <span className="comparison-icon">
            <ArrowDownRight size={16} />
          </span>
          <span>12% less</span>
          <span className="comparison-muted">than last month</span>
        </div>
      </section>

      <section className="home-budget-card">
        <div className="home-section-heading">
          <div>
            <h3>Monthly budget</h3>
            <p>Keep track of your spending limit</p>
          </div>
          <button className="text-action" type="button">
            View details <ChevronRight size={16} />
          </button>
        </div>

        <div className="budget-amounts">
          <div>
            <span className="budget-caption">Spent</span>
            <strong>{formatCurrency(totalSpent)}</strong>
          </div>
          <div className="budget-remaining">
            <span className="budget-caption">Remaining</span>
            <strong>{formatCurrency(remaining)}</strong>
          </div>
        </div>

        <div className="budget-progress-track">
          <div
            className="budget-progress-fill"
            style={{ width: `${budgetPercentage}%` }}
          />
        </div>

        <div className="budget-footer">
          <span>{Math.round(budgetPercentage)}% used</span>
          <span>Budget: {formatCurrency(monthlyBudget)}</span>
        </div>
      </section>

      <section className="home-categories-section">
        <div className="home-section-heading">
          <div>
            <h3>Spending by category</h3>
            <p>Where your money goes</p>
          </div>
          <button className="icon-action" type="button" aria-label="More category options">
            <Ellipsis size={22} />
          </button>
        </div>

        <div className="home-category-list">
          {categories.map((category) => {
            const Icon = category.icon;

            return (
              <div className="home-category-item" key={category.name}>
                <div className="category-icon">
                  <Icon size={19} />
                </div>

                <div className="category-details">
                  <div className="category-info">
                    <strong>{category.name}</strong>
                    <span>{formatCurrency(category.amount)}</span>
                  </div>

                  <div className="category-progress-track">
                    <div
                      className="category-progress-fill"
                      style={{ width: `${category.percentage}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="home-quick-actions">
        <div className="home-section-heading">
          <div>
            <h3>Quick actions</h3>
            <p>Manage your expenses</p>
          </div>
        </div>

        <div className="quick-action-list">
          <button type="button" className="quick-action-item">
            <span className="quick-action-icon"><Plus size={20} /></span>
            <span>Add expense</span>
          </button>

          <button type="button" className="quick-action-item">
            <span className="quick-action-icon"><Wallet size={20} /></span>
            <span>Budgets</span>
          </button>

          <button type="button" className="quick-action-item">
            <span className="quick-action-icon"><ShoppingBag size={20} /></span>
            <span>Categories</span>
          </button>
        </div>
      </section>

      <section className="home-recent-section">
        <div className="home-section-heading">
          <div>
            <h3>Recent transactions</h3>
            <p>Your latest expenses</p>
          </div>
          <button className="text-action" type="button">
            See all <ChevronRight size={16} />
          </button>
        </div>

        <div className="home-transaction-list">
          {transactions.map((transaction, index) => {
            const Icon = transaction.icon;

            return (
              <div className="home-transaction-item" key={index}>
                <div className="transaction-icon">
                  <Icon size={19} />
                </div>

                <div className="transaction-details">
                  <strong>{transaction.name}</strong>
                  <span>{transaction.category} · {transaction.date}</span>
                </div>

                <strong className="transaction-amount">
                  -{formatCurrency(transaction.amount)}
                </strong>
              </div>
            );
          })}
        </div>
      </section>

    </div>
  );
}