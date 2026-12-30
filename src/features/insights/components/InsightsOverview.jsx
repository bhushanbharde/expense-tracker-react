import DoughnutChart from './DoughnutChart';

export default function InsightsOverview({ period, periodLabel, insights, formatAmount }) {
    return (
        <section className="insights-overview-card">
            <div className="insights-card-heading">
                <h3>{periodLabel}</h3>
                <span className="insights-comparison-label">vs previous {period}</span>
            </div>
            {insights.total > 0 ? (
                <DoughnutChart
                    breakdown={insights.breakdown}
                    total={insights.total}
                    formatAmount={formatAmount}
                />
            ) : (
                <div className="insights-chart-empty">
                    <div className="insights-chart-empty-circle"><span>₹0</span></div>
                    <p>No expenses recorded for this {period}.</p>
                </div>
            )}
            {insights.previousTotal > 0 && (
                <div className="insights-comparison">
                    <div className="insights-comparison-info">
                        <span>{insights.percentageChange <= 0 ? 'Spending decreased' : 'Spending increased'}</span>
                        <strong className={insights.percentageChange <= 0 ? 'comparison-positive' : 'comparison-negative'}>
                            {Math.abs(insights.percentageChange).toFixed(1)}%
                        </strong>
                    </div>
                    <p>Previous {period}: {formatAmount(insights.previousTotal)}</p>
                </div>
            )}
        </section>
    );
}
