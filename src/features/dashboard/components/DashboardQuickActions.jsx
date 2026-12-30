import { Plus, Wallet, ShoppingBag } from 'lucide-react';

const actions = [
    { label: 'Add expense', icon: Plus, image: 'anchor.png', action: 'expense' },
    { label: 'Budgets', icon: Wallet, image: 'treasure-chest.png', action: 'budget' },
    { label: 'Categories', icon: ShoppingBag, image: 'compass.png', action: 'categories' }
];

export default function DashboardQuickActions({ theme, onAddExpense, onOpenBudget, onOpenCategories }) {
    const handlers = {
        expense: onAddExpense, budget: onOpenBudget, categories: onOpenCategories
    };
    return (
        <section className="home-quick-actions">
            <div className="home-section-heading"><div>
                <h3>Quick actions</h3><p>Manage your expenses</p>
            </div></div>
            <div className="quick-action-list">
                {actions.map(item => {
                    const Icon = item.icon;
                    return (
                        <button key={item.action} type="button" className="quick-action-item"
                            onClick={handlers[item.action]}>
                            <span className="quick-action-icon">
                                {theme === 'onepiece'
                                    ? <img src={`/images/theme-icons/${item.image}`} alt="" className="theme-custom-icon" />
                                    : <Icon size={20} />}
                            </span>
                            <span>{item.label}</span>
                        </button>
                    );
                })}
            </div>
        </section>
    );
}
