import { useMemo, useState } from 'react';
import { useExpenseData } from '../../../context/ExpenseDataContext';
import {
    calculateDashboardBudget, calculateDashboardData,
    changeDashboardPeriodDate, getDashboardPeriodRange
} from '../utils/dashboardUtils';

export function useDashboard() {
    const { expenses, budget: monthlyBudget, categories: customCategories, deleteExpense, undoDeleteExpense } = useExpenseData();
    const [selectedPeriod, setSelectedPeriod] = useState('month');
    const [selectedPeriodDate, setSelectedPeriodDate] = useState(() => new Date());

    const data = useMemo(
        () => calculateDashboardData(expenses, selectedPeriod, selectedPeriodDate),
        [expenses, selectedPeriod, selectedPeriodDate]
    );
    const budget = useMemo(
        () => calculateDashboardBudget(monthlyBudget, data.totalSpent),
        [monthlyBudget, data.totalSpent]
    );

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const nextPeriodDate = changeDashboardPeriodDate(selectedPeriod, selectedPeriodDate, 1);
    const canGoNext = getDashboardPeriodRange(selectedPeriod, nextPeriodDate).start <= today;

    const handlePeriodNavigation = direction => {
        const nextDate = changeDashboardPeriodDate(selectedPeriod, selectedPeriodDate, direction);
        if (direction > 0 && getDashboardPeriodRange(selectedPeriod, nextDate).start > today) return;
        setSelectedPeriodDate(nextDate);
    };
    const handlePeriodChange = period => {
        setSelectedPeriod(period);
        setSelectedPeriodDate(new Date());
    };

    return {
        expenses, monthlyBudget, customCategories, deleteExpense, undoDeleteExpense,
        selectedPeriod, selectedPeriodDate, setSelectedPeriodDate,
        handlePeriodChange, handlePeriodNavigation, canGoNext,
        ...data, ...budget
    };
}
