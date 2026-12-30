import { getDashboardItems, toISO } from '../../../services/expenseService';

export function formatDashboardCurrency(amount) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency', currency: 'INR', maximumFractionDigits: 0
    }).format(amount);
}

export function formatDashboardDate(dateString) {
    const [year, month, day] = dateString.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    const today = toISO(new Date());
    const yesterdayDate = new Date();
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterday = toISO(yesterdayDate);
    if (dateString === today) return 'Today';
    if (dateString === yesterday) return 'Yesterday';
    return date.toLocaleDateString('en-IN', {
        day: 'numeric', month: 'short', year: 'numeric'
    });
}

export function startOfDashboardWeek(date) {
    const result = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const daysSinceMonday = (result.getDay() + 6) % 7;
    result.setDate(result.getDate() - daysSinceMonday);
    return result;
}

export function toDashboardDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

export function getDashboardPeriodRange(period, selectedDate) {
    const date = new Date(selectedDate);
    let start;
    let end;
    let label;

    if (period === 'week') {
        start = startOfDashboardWeek(date);
        end = new Date(start);
        end.setDate(start.getDate() + 6);
        const options = { day: 'numeric', month: 'short' };
        label = `${start.toLocaleDateString('en-IN', options)} – ${end.toLocaleDateString('en-IN', options)}`;
    } else if (period === 'month') {
        start = new Date(date.getFullYear(), date.getMonth(), 1);
        end = new Date(date.getFullYear(), date.getMonth() + 1, 0);
        label = date.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
    } else {
        start = new Date(date.getFullYear(), 0, 1);
        end = new Date(date.getFullYear(), 11, 31);
        label = String(date.getFullYear());
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const effectiveEnd = end > today ? today : end;
    const daysInPeriod = Math.max(1, Math.floor((effectiveEnd - start) / 86400000) + 1);

    return {
        start, end, startKey: toDashboardDateKey(start),
        endKey: toDashboardDateKey(end), label, daysInPeriod
    };
}

export function changeDashboardPeriodDate(period, date, direction) {
    const result = new Date(date);
    if (period === 'week') result.setDate(result.getDate() + direction * 7);
    else if (period === 'month') {
        result.setDate(1);
        result.setMonth(result.getMonth() + direction);
    } else result.setFullYear(result.getFullYear() + direction);
    return result;
}

export function calculateDashboardData(expenses, period, selectedDate) {
    const monthlyExpenses = getDashboardItems(expenses, 'month');
    const totalSpent = monthlyExpenses.reduce((total, expense) => total + expense.amount, 0);
    const selectedPeriodRange = getDashboardPeriodRange(period, selectedDate);
    const selectedPeriodExpenses = expenses.filter(expense =>
        expense.date >= selectedPeriodRange.startKey &&
        expense.date <= selectedPeriodRange.endKey
    );
    const selectedTotalSpent = selectedPeriodExpenses.reduce(
        (sum, expense) => sum + Number(expense.amount || 0), 0
    );
    const selectedTransactionCount = selectedPeriodExpenses.length;
    const dailyAverage = selectedTotalSpent / selectedPeriodRange.daysInPeriod;

    const categoryTotals = {};
    selectedPeriodExpenses.forEach(expense => {
        const category = expense.category || 'Other';
        categoryTotals[category] = (categoryTotals[category] || 0) + Number(expense.amount || 0);
    });
    const [topCategoryName, topCategoryAmount] = Object.entries(categoryTotals)
        .sort((a, b) => b[1] - a[1])[0] || ['No spending yet', 0];

    const categories = Object.entries(categoryTotals)
        .map(([name, amount]) => ({
            name, amount,
            percentage: selectedTotalSpent > 0 ? (amount / selectedTotalSpent) * 100 : 0
        }))
        .sort((a, b) => b.amount - a.amount);

    const transactions = [...expenses]
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, 3)
        .map(expense => ({
            name: expense.note.trim() || expense.category,
            category: expense.category,
            date: formatDashboardDate(expense.date),
            amount: expense.amount,
            id: expense.id
        }));

    return {
        totalSpent, selectedPeriodRange, selectedPeriodExpenses,
        selectedTotalSpent, selectedTransactionCount, dailyAverage,
        topCategory: { category: topCategoryName, amount: topCategoryAmount },
        categories, transactions
    };
}

export function calculateDashboardBudget(monthlyBudget, totalSpent) {
    const remaining = monthlyBudget - totalSpent;
    const budgetPercentage = monthlyBudget > 0 ? (totalSpent / monthlyBudget) * 100 : 0;
    return {
        remaining,
        budgetPercentage,
        progressPercentage: Math.min(100, Math.max(0, budgetPercentage))
    };
}
