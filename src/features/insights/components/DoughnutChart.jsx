import { useMemo } from 'react';
import {
    CHART_CENTER, CHART_RADIUS, CHART_SIZE, CHART_STROKE, SEGMENT_GAP,
    createArcPath
} from '../utils/insightsUtils';

export default function DoughnutChart({ breakdown, total, formatAmount }) {
    const segments = useMemo(() => {
        if (!total || !breakdown.length) return [];
        let currentAngle = 0;
        return breakdown.map(category => {
            const sweep = (category.amount / total) * 360;
            const gap = Math.min(SEGMENT_GAP, sweep * 0.3);
            const startAngle = currentAngle + gap / 2;
            const endAngle = currentAngle + sweep - gap / 2;
            currentAngle += sweep;
            return {
                ...category,
                path: createArcPath(startAngle, endAngle, CHART_RADIUS)
            };
        });
    }, [breakdown, total]);

    return (
        <div className="insights-doughnut-wrapper">
            <svg
                className="insights-doughnut"
                viewBox={`0 0 ${CHART_SIZE} ${CHART_SIZE}`}
                role="img"
                aria-label={`Total spending ${formatAmount(total)}`}
            >
                <circle
                    cx={CHART_CENTER}
                    cy={CHART_CENTER}
                    r={CHART_RADIUS}
                    fill="none"
                    stroke="var(--bg-surface)"
                    strokeWidth={CHART_STROKE}
                />
                {segments.map(segment => (
                    <path
                        key={segment.name}
                        d={segment.path}
                        fill="none"
                        stroke={segment.style.color}
                        strokeWidth={CHART_STROKE}
                        strokeLinecap="round"
                    />
                ))}
            </svg>
            <div className="insights-chart-center">
                <strong>{formatAmount(total)}</strong>
                <span>Total spent</span>
            </div>
        </div>
    );
}
