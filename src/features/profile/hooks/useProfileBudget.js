import { useMemo, useState } from 'react';

export function useProfileBudget({ expenses = [], budget, setBudget }) {
  const [budgetModalOpen, setBudgetModalOpen] = useState(false);
  const [budgetInput, setBudgetInput] = useState('');
  const [budgetError, setBudgetError] = useState('');

  const monthlySpent = useMemo(() => {
    const now = new Date();
    const prefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    return expenses
      .filter((expense) => expense?.date?.startsWith(prefix))
      .reduce((total, expense) => total + Number(expense.amount || 0), 0);
  }, [expenses]);

  const budgetRemaining = Number(budget || 0) - monthlySpent;
  const budgetPercentage = Number(budget) > 0
    ? Math.min((monthlySpent / Number(budget)) * 100, 100)
    : 0;
  const budgetMonth = new Date().toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric'
  });

  const budgetTips = useMemo(() => {
    if (budget <= 0) return 'Set a monthly spending limit to start tracking your budget.';
    if (monthlySpent > budget) return 'You have exceeded your monthly budget. Review your recent expenses and consider reducing non-essential spending.';
    if (budgetPercentage >= 80) return 'You have used most of your monthly budget. Keep an eye on your remaining expenses.';
    if (budgetPercentage >= 50) return 'You are halfway through your budget. Continue monitoring your spending to stay on track.';
    return 'Your spending is currently within your budget. Keep maintaining this habit!';
  }, [budget, monthlySpent, budgetPercentage]);

  function openBudgetModal() {
    setBudgetInput(budget > 0 ? String(budget) : '');
    setBudgetError('');
    setBudgetModalOpen(true);
  }

  function handleBudgetSave(event) {
    event.preventDefault();
    const amount = Number(budgetInput);

    if (!Number.isFinite(amount) || amount <= 0) {
      setBudgetError('Please enter a valid budget amount.');
      return;
    }

    setBudget(amount);
    setBudgetModalOpen(false);
    setBudgetError('');
  }

  return {
    budgetModalOpen,
    setBudgetModalOpen,
    budgetInput,
    setBudgetInput,
    budgetError,
    setBudgetError,
    monthlySpent,
    budgetRemaining,
    budgetPercentage,
    budgetMonth,
    budgetTips,
    openBudgetModal,
    handleBudgetSave
  };
}
