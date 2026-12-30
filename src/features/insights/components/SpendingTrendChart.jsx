import { useState } from 'react';

export default function SpendingTrendChart({ data, formatAmount }) {
    const [selectedKey, setSelectedKey] = useState(null);
    const [hoveredKey, setHoveredKey] = useState(null);

    const maxAmount = Math.max(...data.map(item => item.amount), 0);
    const highest = data.reduce(
        (max, item) => item.amount > max.amount ? item : max,
        { amount: 0, label: '-' }
    );
    const activeItem = data.find(
        item => item.key === (hoveredKey || selectedKey)
    ) || null;

    return (
        <section className="insights-trends-card">
            <div className="insights-trends-heading">
                <div>
                    <h3>Spending Trends</h3>
                    <p>Spending activity over this period</p>
                </div>
            </div>
            <div className="insights-trends-total">
                <strong>
                    {formatAmount(data.reduce((sum, item) => sum + item.amount, 0))}
                </strong>
                <span>Total spending</span>
            </div>
            {activeItem && (
                <div className="insights-trend-tooltip">
                    <strong>{activeItem.label}</strong>
                    <span>{formatAmount(activeItem.amount)}</span>
                </div>
            )}
            <div className="insights-trend-chart">
                {data.map(item => {
                    const height = maxAmount > 0 ? (item.amount / maxAmount) * 100 : 0;
                    const isSelected = selectedKey === item.key;
                    const isHovered = hoveredKey === item.key;
                    return (
                        <div
                            className="insights-trend-column"
                            key={item.key}
                            onMouseEnter={() => setHoveredKey(item.key)}
                            onMouseLeave={() => setHoveredKey(null)}
                        >
                            <button
                                type="button"
                                className={`insights-trend-bar-button ${isSelected ? 'selected' : ''} ${isHovered ? 'hovered' : ''}`}
                                onClick={() => setSelectedKey(selectedKey === item.key ? null : item.key)}
                                aria-label={`${item.label}: ${formatAmount(item.amount)}`}
                            >
                                <span
                                    className={`insights-trend-bar ${item.amount > 0 && item.amount === highest.amount ? 'highest' : ''}`}
                                    style={{ height: `${height}%` }}
                                />
                            </button>
                            <span className="insights-trend-label">
                                {item.showLabel ? item.label : ''}
                            </span>
                        </div>
                    );
                })}
            </div>
            {highest.amount > 0 && (
                <div className="insights-trend-highest">
                    <span>Highest spending</span>
                    <div>
                        <strong>{formatAmount(highest.amount)}</strong>
                        <small>{highest.label}</small>
                    </div>
                </div>
            )}
        </section>
    );
}
