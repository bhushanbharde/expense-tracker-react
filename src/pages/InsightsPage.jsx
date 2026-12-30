import InsightsPeriodFilter from '../features/insights/components/InsightsPeriodFilter';
import InsightsOverview from '../features/insights/components/InsightsOverview';
import CategoryBreakdown from '../features/insights/components/CategoryBreakdown';
import SpendingTrendChart from '../features/insights/components/SpendingTrendChart';
import { useInsights } from '../features/insights/hooks/useInsights';
import { formatInsightAmount } from '../features/insights/utils/insightsUtils';
import './InsightsPage.css';

export default function InsightsPage() {
    const { period, setPeriod, periodLabel, insights } = useInsights();

    return (
        <div className="insights-page">
            <InsightsPeriodFilter period={period} onChange={setPeriod} />
            <InsightsOverview
                period={period}
                periodLabel={periodLabel}
                insights={insights}
                formatAmount={formatInsightAmount}
            />
            <CategoryBreakdown
                categories={insights.breakdown}
                formatAmount={formatInsightAmount}
            />
            <SpendingTrendChart
                data={insights.trendData}
                formatAmount={formatInsightAmount}
            />
        </div>
    );
}
