import { useMemo, useState } from 'react';

import { useExpenseData } from '../context/ExpenseDataContext';

import {
    getAllCategories,
    getCategoryColorStyle
} from '../features/categories/services/categoryService';

import './InsightsPage.css';

const CURRENCY_FORMATTER = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
});

const CHART_SIZE = 240;
const CHART_CENTER = CHART_SIZE / 2;
const CHART_RADIUS = 88;
const CHART_STROKE = 22;
const SEGMENT_GAP = 3;

function createArcPath(startAngle, endAngle, radius) {
    const toPoint = (angle) => {
        const radians = (angle - 90) * Math.PI / 180;

        return {
            x: CHART_CENTER + radius * Math.cos(radians),
            y: CHART_CENTER + radius * Math.sin(radians)
        };
    };

    const start = toPoint(startAngle);
    const end = toPoint(endAngle);

    const largeArc = endAngle - startAngle > 180 ? 1 : 0;

    return [
        `M ${start.x} ${start.y}`,
        `A ${radius} ${radius} 0 ${largeArc} 1 ${end.x} ${end.y}`
    ].join(' ');
}

function DoughnutChart({ breakdown, total, formatAmount }) {
    const segments = useMemo(() => {
        if (!total || !breakdown.length) return [];

        let currentAngle = 0;

        return breakdown.map((category) => {
            const sweep = (category.amount / total) * 360;
            const gap = Math.min(SEGMENT_GAP, sweep * 0.3);

            const startAngle = currentAngle + gap / 2;
            const endAngle = currentAngle + sweep - gap / 2;

            currentAngle += sweep;

            return {
                ...category,
                path: createArcPath(
                    startAngle,
                    endAngle,
                    CHART_RADIUS
                )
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

                {segments.map((segment) => (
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

function getPreviousPeriodRange(period, startDate) {
    if (period === 'week') {
        const endDate = new Date(startDate);

        const previousStart = new Date(startDate);
        previousStart.setDate(previousStart.getDate() - 7);

        return {
            startDate: previousStart,
            endDate
        };
    }

    if (period === 'month') {
        return {
            startDate: new Date(
                startDate.getFullYear(),
                startDate.getMonth() - 1,
                1
            ),
            endDate: new Date(
                startDate.getFullYear(),
                startDate.getMonth(),
                1
            )
        };
    }

    return {
        startDate: new Date(
            startDate.getFullYear() - 1,
            0,
            1
        ),
        endDate: new Date(
            startDate.getFullYear(),
            0,
            1
        )
    };
}

function SpendingTrendChart({ data, formatAmount }) {
    const [selectedKey, setSelectedKey] = useState(null);
    const [hoveredKey, setHoveredKey] = useState(null);

    const maxAmount = Math.max(
        ...data.map(item => item.amount),
        0
    );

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
                    {formatAmount(
                        data.reduce((sum, item) => sum + item.amount, 0)
                    )}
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
                    const height = maxAmount > 0
                        ? (item.amount / maxAmount) * 100
                        : 0;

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
                                className={`insights-trend-bar-button ${
                                    isSelected ? 'selected' : ''
                                } ${
                                    isHovered ? 'hovered' : ''
                                }`}
                                onClick={() => {
                                    setSelectedKey(
                                        selectedKey === item.key
                                            ? null
                                            : item.key
                                    );
                                }}
                                aria-label={`${item.label}: ${formatAmount(item.amount)}`}
                            >
                                <span
                                    className={`insights-trend-bar ${
                                        item.amount > 0 &&
                                        item.amount === highest.amount
                                            ? 'highest'
                                            : ''
                                    }`}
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

function InsightsPage() {
    const { expenses, categories } = useExpenseData();

    const [period, setPeriod] = useState('month');

    const categoryList = useMemo(
        () => getAllCategories(categories),
        [categories]
    );

    const insights = useMemo(() => {
        const now = new Date();

        let startDate;
        let endDate;

        // ---------- Date Range ----------

        if (period === 'week') {
            startDate = new Date(now);

            // Monday is the first day of the week.
            const day = (now.getDay() + 6) % 7;

            startDate.setDate(now.getDate() - day);
            startDate.setHours(0, 0, 0, 0);

            endDate = new Date(startDate);
            endDate.setDate(startDate.getDate() + 7);

        } else if (period === 'year') {
            startDate = new Date(now.getFullYear(), 0, 1);
            endDate = new Date(now.getFullYear() + 1, 0, 1);

        } else {
            startDate = new Date(now.getFullYear(), now.getMonth(), 1);
            endDate = new Date(now.getFullYear(), now.getMonth() + 1, 1);
        }

        // ---------- Filter Expenses ----------

        const filteredExpenses = expenses.filter((expense) => {
            if (!expense.date) return false;

            const [year, month, day] = expense.date.split('-').map(Number);

            const expenseDate = new Date(year, month - 1, day);

            return (
                expenseDate >= startDate &&
                expenseDate < endDate &&
                Number.isFinite(Number(expense.amount))
            );
        });

        const total = filteredExpenses.reduce(
            (sum, expense) => sum + Number(expense.amount),
            0
        );

        // ---------- Spending Trends ----------

        let trendData = [];

        if (period === 'week') {
            trendData = Array.from({ length: 7 }, (_, index) => {
                const date = new Date(startDate);

                date.setDate(startDate.getDate() + index);

                const key = [
                    date.getFullYear(),
                    String(date.getMonth() + 1).padStart(2, '0'),
                    String(date.getDate()).padStart(2, '0')
                ].join('-');

                const amount = filteredExpenses
                    .filter(expense => expense.date === key)
                    .reduce((sum, expense) => {
                        const value = Number(expense.amount);
                        return sum + (value > 0 ? value : 0);
                    }, 0);

                return {
                    key,
                    label: date.toLocaleDateString('en-IN', {
                        weekday: 'short'
                    }),
                    amount,
                    showLabel: true,
                    dateRange: date.toLocaleDateString('en-IN', {
                        day: 'numeric',
                        month: 'short'
                    })
                };
            });

        } else if (period === 'month') {
            const daysInMonth = new Date(
                startDate.getFullYear(),
                startDate.getMonth() + 1,
                0
            ).getDate();

            const weekCount = Math.ceil(daysInMonth / 7);

            trendData = Array.from({ length: weekCount }, (_, index) => {
                const firstDay = index * 7 + 1;
                const lastDay = Math.min(firstDay + 6, daysInMonth);

                const amount = filteredExpenses
                    .filter(expense => {
                        const day = Number(expense.date.split('-')[2]);

                        return day >= firstDay && day <= lastDay;
                    })
                    .reduce((sum, expense) => {
                        const value = Number(expense.amount);
                        return sum + (value > 0 ? value : 0);
                    }, 0);

                return {
                    key: `week-${index + 1}`,
                    label: `Week ${index + 1}`,
                    amount,
                    showLabel: true,
                    dateRange: `${firstDay}–${lastDay} ${startDate.toLocaleDateString('en-IN', {
                        month: 'short'
                    })}`
                };
            });

        } else {
            trendData = Array.from({ length: 12 }, (_, index) => {
                const key = `${startDate.getFullYear()}-${String(index + 1).padStart(2, '0')}`;

                const amount = filteredExpenses
                    .filter(expense => expense.date.startsWith(key))
                    .reduce((sum, expense) => {
                        const value = Number(expense.amount);
                        return sum + (value > 0 ? value : 0);
                    }, 0);

                return {
                    key,
                    label: new Date(
                        startDate.getFullYear(),
                        index,
                        1
                    ).toLocaleDateString('en-IN', {
                        month: 'short'
                    }),
                    amount,
                    showLabel: true,
                    dateRange: new Date(
                        startDate.getFullYear(),
                        index,
                        1
                    ).toLocaleDateString('en-IN', {
                        month: 'long',
                        year: 'numeric'
                    })
                };
            });
        }

        // ---------- Previous Period Comparison ----------

        const previousRange = getPreviousPeriodRange(
            period,
            startDate
        );

        const previousExpenses = expenses.filter((expense) => {
            if (!expense.date) return false;

            const [year, month, day] = expense.date.split('-').map(Number);

            const expenseDate = new Date(year, month - 1, day);

            return (
                expenseDate >= previousRange.startDate &&
                expenseDate < previousRange.endDate &&
                Number.isFinite(Number(expense.amount)) &&
                Number(expense.amount) > 0
            );
        });

        const previousTotal = previousExpenses.reduce(
            (sum, expense) => sum + Number(expense.amount),
            0
        );

        const percentageChange = previousTotal > 0
            ? ((total - previousTotal) / previousTotal) * 100
            : null;

        // ---------- Category Breakdown ----------

        const breakdown = categoryList
            .map((category) => {
                const amount = filteredExpenses
                    .filter((expense) => expense.category === category.name)
                    .reduce(
                        (sum, expense) => sum + Number(expense.amount),
                        0
                    );

                return {
                    ...category,
                    amount,
                    percentage: total > 0
                        ? (amount / total) * 100
                        : 0,
                    style: getCategoryColorStyle(
                        category.name,
                        categories
                    )
                };
            })
            .filter((category) => category.amount > 0)
            .sort((a, b) => b.amount - a.amount);

        return {
            total,
            previousTotal,
            percentageChange,
            breakdown,
            trendData,
            startDate,
            endDate
        };

    }, [expenses, categories, categoryList, period]);

    const formatAmount = (amount) =>
        CURRENCY_FORMATTER.format(amount);

    const periodLabel = period === 'week'
        ? 'This week'
        : period === 'year'
            ? 'This year'
            : new Date().toLocaleDateString('en-IN', {
                month: 'long',
                year: 'numeric'
            });

    return (
        <div className="insights-page">

            <div className="insights-period-filter">
                {['week', 'month', 'year'].map((item) => (
                    <button
                        key={item}
                        className={period === item ? 'active' : ''}
                        onClick={() => setPeriod(item)}
                    >
                        {item.charAt(0).toUpperCase() + item.slice(1)}
                    </button>
                ))}
            </div>

            <section className="insights-overview-card">

                <div className="insights-card-heading">
                    <h3>{periodLabel}</h3>

                    <span className="insights-comparison-label">
                        vs previous {period}
                    </span>
                </div>

                {insights.total > 0 ? (
                    <DoughnutChart
                        breakdown={insights.breakdown}
                        total={insights.total}
                        formatAmount={formatAmount}
                    />
                ) : (
                    <div className="insights-chart-empty">
                        <div className="insights-chart-empty-circle">
                            <span>₹0</span>
                        </div>
                        <p>No expenses recorded for this {period}.</p>
                    </div>
                )}

                {insights.previousTotal > 0 && (
                    <div className="insights-comparison">

                        <div className="insights-comparison-info">
                            <span>
                                {insights.percentageChange <= 0
                                    ? 'Spending decreased'
                                    : 'Spending increased'}
                            </span>

                            <strong
                                className={
                                    insights.percentageChange <= 0
                                        ? 'comparison-positive'
                                        : 'comparison-negative'
                                }
                            >
                                {Math.abs(insights.percentageChange).toFixed(1)}%
                            </strong>
                        </div>

                        <p>
                            Previous {period}: {formatAmount(insights.previousTotal)}
                        </p>

                    </div>
                )}

            </section>

            <section className="insights-category-card">

                {insights.breakdown.length > 0 ? (
                    insights.breakdown.map((category) => (
                        <div
                            className="insights-category-item"
                            key={category.name}
                        >
                            <div className="insights-category-info">
                                <div className="insights-category-name">
                                    <span
                                        className="insights-category-dot"
                                        style={{
                                            backgroundColor: category.style.color
                                        }}
                                    />

                                    <span>{category.name}</span>
                                </div>

                                <div className="insights-category-amount">
                                    <strong>
                                        {formatAmount(category.amount)}
                                    </strong>

                                    <span>
                                        {Math.round(category.percentage)}%
                                    </span>
                                </div>
                            </div>

                            <div className="insights-progress-track">
                                <div
                                    className="insights-progress-fill"
                                    style={{
                                        width: `${category.percentage}%`,
                                        backgroundColor: category.style.color
                                    }}
                                />
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="insights-empty">
                        No category spending to display.
                    </div>
                )}

            </section>

            <SpendingTrendChart
                data={insights.trendData}
                formatAmount={formatAmount}
            />

        </div>
    );
}

export default InsightsPage;