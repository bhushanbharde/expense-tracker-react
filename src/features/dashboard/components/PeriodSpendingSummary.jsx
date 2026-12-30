import { ArrowDownRight, ChevronLeft, ChevronRight, Wallet } from 'lucide-react';
import { formatDashboardCurrency } from '../utils/dashboardUtils';

export default function PeriodSpendingSummary({
    period, periodRange, totalSpent, transactionCount, canGoNext,
    onPeriodChange, onNavigate
}) {
    return (
        <section className="home-summary-card">
            <div className="summary-period-header">
                <div className="summary-period-tabs">
                    {['week', 'month', 'year'].map(item => (
                        <button key={item} type="button"
                            className={`summary-period-tab ${period === item ? 'active' : ''}`}
                            onClick={() => onPeriodChange(item)}>
                            {item.charAt(0).toUpperCase() + item.slice(1)}
                        </button>
                    ))}
                </div>
            </div>
            <div className="summary-period-navigation">
                <button type="button" className="summary-period-arrow"
                    onClick={() => onNavigate(-1)} aria-label="Previous period">
                    <ChevronLeft size={20} />
                </button>
                <span>{periodRange.label}</span>
                <button type="button" className="summary-period-arrow"
                    onClick={() => onNavigate(1)} disabled={!canGoNext}
                    aria-label="Next period">
                    <ChevronRight size={20} />
                </button>
            </div>
            <div className="summary-card-top">
                <div><p className="summary-label">Total spending</p>
                    <h1>{formatDashboardCurrency(totalSpent)}</h1></div>
                <div className="summary-icon"><Wallet size={22} /></div>
            </div>
            <div className="summary-comparison">
                <span className="comparison-icon"><ArrowDownRight size={16} /></span>
                <span>{transactionCount} transactions</span>
                <span className="comparison-muted">this {period}</span>
            </div>
            <div className="summary-decoration summary-decoration-one" />
            <div className="summary-decoration summary-decoration-two" />
        </section>
    );
}
