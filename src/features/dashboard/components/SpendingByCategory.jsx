import { Ellipsis } from 'lucide-react';
import CategoryBadge from '../../categories/components/CategoryBadge';
import { getCategoryColorStyle } from '../../categories/services/categoryService';
import { formatDashboardCurrency } from '../utils/dashboardUtils';

export default function SpendingByCategory({ categories, customCategories, selectedPeriod }) {
    return (
        <section className="home-categories-section">
            <div className="home-section-heading"><div>
                <h3>Spending by category</h3><p>Where your money goes</p>
            </div><button className="icon-action" type="button" aria-label="More category options">
                <Ellipsis size={22} />
            </button></div>
            <div className="home-category-list">
                {categories.length > 0 ? categories.map(category => {
                    const colors = getCategoryColorStyle(category.name, customCategories);
                    return (
                        <div className="home-category-item" key={category.name}
                            style={{ '--category-color': colors.color, '--category-background': colors.background }}>
                            <CategoryBadge category={category.name} customCategories={customCategories}
                                colorStyle={colors} size={19} />
                            <div className="category-details">
                                <div className="category-info">
                                    <strong>{category.name}</strong>
                                    <span>{formatDashboardCurrency(category.amount)}</span>
                                </div>
                                <div className="category-progress-track">
                                    <div className="category-progress-fill" style={{ width: `${category.percentage}%` }} />
                                </div>
                            </div>
                        </div>
                    );
                }) : <p>No category spending recorded for this {selectedPeriod}.</p>}
            </div>
        </section>
    );
}
