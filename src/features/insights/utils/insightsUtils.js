import { getCategoryColorStyle } from '../../categories/services/categoryService';

export const CURRENCY_FORMATTER = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
});

export const CHART_SIZE = 240;
export const CHART_CENTER = CHART_SIZE / 2;
export const CHART_RADIUS = 88;
export const CHART_STROKE = 22;
export const SEGMENT_GAP = 3;

export function formatInsightAmount(amount) {
    return CURRENCY_FORMATTER.format(amount);
}

export function createArcPath(startAngle, endAngle, radius) {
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

export function getInsightsDateRange(period, now = new Date()) {
    let startDate;
    let endDate;

    if (period === 'week') {
        startDate = new Date(now);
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

    return { startDate, endDate };
}

export function getPreviousPeriodRange(period, startDate) {
    if (period === 'week') {
        const endDate = new Date(startDate);
        const previousStart = new Date(startDate);
        previousStart.setDate(previousStart.getDate() - 7);
        return { startDate: previousStart, endDate };
    }

    if (period === 'month') {
        return {
            startDate: new Date(startDate.getFullYear(), startDate.getMonth() - 1, 1),
            endDate: new Date(startDate.getFullYear(), startDate.getMonth(), 1)
        };
    }

    return {
        startDate: new Date(startDate.getFullYear() - 1, 0, 1),
        endDate: new Date(startDate.getFullYear(), 0, 1)
    };
}

function isExpenseInRange(expense, startDate, endDate) {
    if (!expense.date) return false;
    const [year, month, day] = expense.date.split('-').map(Number);
    const expenseDate = new Date(year, month - 1, day);
    return expenseDate >= startDate &&
        expenseDate < endDate &&
        Number.isFinite(Number(expense.amount));
}

function buildTrendData(period, filteredExpenses, startDate) {
    if (period === 'week') {
        return Array.from({ length: 7 }, (_, index) => {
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
                label: date.toLocaleDateString('en-IN', { weekday: 'short' }),
                amount,
                showLabel: true,
                dateRange: date.toLocaleDateString('en-IN', {
                    day: 'numeric', month: 'short'
                })
            };
        });
    }

    if (period === 'month') {
        const daysInMonth = new Date(
            startDate.getFullYear(), startDate.getMonth() + 1, 0
        ).getDate();
        const weekCount = Math.ceil(daysInMonth / 7);

        return Array.from({ length: weekCount }, (_, index) => {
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
                dateRange: `${firstDay}–${lastDay} ${startDate.toLocaleDateString('en-IN', { month: 'short' })}`
            };
        });
    }

    return Array.from({ length: 12 }, (_, index) => {
        const key = `${startDate.getFullYear()}-${String(index + 1).padStart(2, '0')}`;
        const amount = filteredExpenses
            .filter(expense => expense.date.startsWith(key))
            .reduce((sum, expense) => {
                const value = Number(expense.amount);
                return sum + (value > 0 ? value : 0);
            }, 0);
        return {
            key,
            label: new Date(startDate.getFullYear(), index, 1)
                .toLocaleDateString('en-IN', { month: 'short' }),
            amount,
            showLabel: true,
            dateRange: new Date(startDate.getFullYear(), index, 1)
                .toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })
        };
    });
}

export function calculateInsights({ expenses, categories, categoryList, period, now = new Date() }) {
    const { startDate, endDate } = getInsightsDateRange(period, now);
    const filteredExpenses = expenses.filter(expense =>
        isExpenseInRange(expense, startDate, endDate)
    );
    const total = filteredExpenses.reduce(
        (sum, expense) => sum + Number(expense.amount), 0
    );

    const trendData = buildTrendData(period, filteredExpenses, startDate);
    const previousRange = getPreviousPeriodRange(period, startDate);
    const previousExpenses = expenses.filter(expense =>
        isExpenseInRange(expense, previousRange.startDate, previousRange.endDate) &&
        Number(expense.amount) > 0
    );
    const previousTotal = previousExpenses.reduce(
        (sum, expense) => sum + Number(expense.amount), 0
    );
    const percentageChange = previousTotal > 0
        ? ((total - previousTotal) / previousTotal) * 100
        : null;

    const breakdown = categoryList
        .map(category => {
            const amount = filteredExpenses
                .filter(expense => expense.category === category.name)
                .reduce((sum, expense) => sum + Number(expense.amount), 0);
            return {
                ...category,
                amount,
                percentage: total > 0 ? (amount / total) * 100 : 0,
                style: getCategoryColorStyle(category.name, categories)
            };
        })
        .filter(category => category.amount > 0)
        .sort((a, b) => b.amount - a.amount);

    return { total, previousTotal, percentageChange, breakdown, trendData, startDate, endDate };
}
