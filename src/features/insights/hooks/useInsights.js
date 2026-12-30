import { useMemo, useState } from 'react';
import { useExpenseData } from '../../../context/ExpenseDataContext';
import { getAllCategories } from '../../categories/services/categoryService';
import { calculateInsights } from '../utils/insightsUtils';

export function useInsights() {
    const { expenses, categories } = useExpenseData();
    const [period, setPeriod] = useState('month');

    const categoryList = useMemo(
        () => getAllCategories(categories),
        [categories]
    );

    const insights = useMemo(
        () => calculateInsights({ expenses, categories, categoryList, period }),
        [expenses, categories, categoryList, period]
    );

    const periodLabel = period === 'week'
        ? 'This week'
        : period === 'year'
            ? 'This year'
            : new Date().toLocaleDateString('en-IN', {
                month: 'long',
                year: 'numeric'
            });

    return { period, setPeriod, periodLabel, insights };
}
