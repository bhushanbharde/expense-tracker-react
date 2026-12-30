import { formatDashboardCurrency } from '../utils/dashboardUtils';

export default function DashboardSpendingInsights({ topCategory, dailyAverage }) {
    return (
        <section className="home-insights-section">
            <div className="home-section-heading"><div>
                <h3>Spending insights</h3><p>Insights for your selected period</p>
            </div></div>
            <div className="home-insights-grid">
                <div className="home-insight-card">
                    <span className="insight-card-label">Top category</span>
                    <strong className="insight-card-value">{topCategory.category}</strong>
                    <span className="insight-card-amount">{formatDashboardCurrency(topCategory.amount)}</span>
                </div>
                <div className="home-insight-card">
                    <span className="insight-card-label">Daily average</span>
                    <strong className="insight-card-value">{formatDashboardCurrency(dailyAverage)}</strong>
                    <span className="insight-card-caption">Based on selected period</span>
                </div>
            </div>
        </section>
    );
}
