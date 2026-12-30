import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import ExpenseForm from '../components/expenses/ExpenseForm';
import PeriodSpendingSummary from '../features/dashboard/components/PeriodSpendingSummary';
import DashboardQuickActions from '../features/dashboard/components/DashboardQuickActions';
import MonthlyBudgetCard from '../features/dashboard/components/MonthlyBudgetCard';
import DashboardSpendingInsights from '../features/dashboard/components/DashboardSpendingInsights';
import SpendingByCategory from '../features/dashboard/components/SpendingByCategory';
import RecentTransactions from '../features/dashboard/components/RecentTransactions';
import { useDashboard } from '../features/dashboard/hooks/useDashboard';
import './HomePage.css';

export default function HomePage({ onNavigate, onOpenBudget, onOpenCategories, theme }) {
    const dashboard = useDashboard();
    const {
        expenses, monthlyBudget, customCategories, deleteExpense, undoDeleteExpense,
        selectedPeriod, selectedPeriodRange, selectedTotalSpent,
        selectedTransactionCount, dailyAverage, topCategory, categories, transactions,
        totalSpent, remaining, budgetPercentage, progressPercentage,
        handlePeriodChange, handlePeriodNavigation, canGoNext
    } = dashboard;

    const [isExpenseFormOpen, setIsExpenseFormOpen] = useState(false);
    const [selectedExpense, setSelectedExpense] = useState(null);
    const [expenseToDelete, setExpenseToDelete] = useState(null);
    const [deletedExpense, setDeletedExpense] = useState(null);
    const undoTimerRef = useRef(null);

    function openAddExpense() {
        setSelectedExpense(null);
        setIsExpenseFormOpen(true);
    }

    function openEditExpense(id) {
        const expense = expenses.find(item => String(item.id) === String(id));
        if (!expense) return;
        setSelectedExpense(expense);
        setIsExpenseFormOpen(true);
    }

    function handleDeleteExpense() {
        if (!expenseToDelete) return;
        try {
            const deleted = deleteExpense(expenseToDelete.id);
            setDeletedExpense(deleted);
            setExpenseToDelete(null);
            if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
            undoTimerRef.current = setTimeout(() => {
                setDeletedExpense(null);
                undoTimerRef.current = null;
            }, 5000);
        } catch (error) {
            console.error('Unable to delete expense:', error);
        }
    }

    function handleUndoDelete() {
        if (!deletedExpense) return;
        try {
            undoDeleteExpense(deletedExpense);
            clearTimeout(undoTimerRef.current);
            undoTimerRef.current = null;
            setDeletedExpense(null);
        } catch (error) {
            console.error('Unable to restore expense:', error);
        }
    }

    useEffect(() => () => {
        if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    }, []);

    return (
        <div className="home-page">
            <PeriodSpendingSummary
                period={selectedPeriod}
                periodRange={selectedPeriodRange}
                totalSpent={selectedTotalSpent}
                transactionCount={selectedTransactionCount}
                canGoNext={canGoNext}
                onPeriodChange={handlePeriodChange}
                onNavigate={handlePeriodNavigation}
            />
            <DashboardQuickActions
                theme={theme}
                onAddExpense={openAddExpense}
                onOpenBudget={onOpenBudget}
                onOpenCategories={onOpenCategories}
            />
            <MonthlyBudgetCard
                monthlyBudget={monthlyBudget}
                totalSpent={totalSpent}
                remaining={remaining}
                budgetPercentage={budgetPercentage}
                progressPercentage={progressPercentage}
                onOpenBudget={onOpenBudget}
            />
            <DashboardSpendingInsights topCategory={topCategory} dailyAverage={dailyAverage} />
            <SpendingByCategory
                categories={categories}
                customCategories={customCategories}
                selectedPeriod={selectedPeriod}
            />
            <RecentTransactions
                transactions={transactions}
                customCategories={customCategories}
                onNavigate={onNavigate}
                onEditExpense={openEditExpense}
                onDeleteExpense={setExpenseToDelete}
            />

            {expenseToDelete && createPortal(
                <div className="expense-confirm-overlay">
                    <div className="expense-confirm-dialog" role="dialog" aria-modal="true"
                        aria-labelledby="delete-expense-title">
                        <h3 id="delete-expense-title">Delete expense?</h3>
                        <p>Are you sure you want to delete {expenseToDelete.name}?</p>
                        <div className="expense-confirm-actions">
                            <button type="button" onClick={() => setExpenseToDelete(null)}>Cancel</button>
                            <button type="button" className="delete-confirm-button" onClick={handleDeleteExpense}>Delete</button>
                        </div>
                    </div>
                </div>,
                document.body
            )}

            {deletedExpense && (
                <div className="expense-undo-notice">
                    <span>Expense deleted</span>
                    <button type="button" onClick={handleUndoDelete}>Undo</button>
                </div>
            )}

            {isExpenseFormOpen && createPortal(
                <ExpenseForm
                  key={`${isExpenseFormOpen ? 'open' : 'closed'}-${selectedExpense?.id ?? 'new'}`}
                    isOpen={isExpenseFormOpen}
                    onClose={() => {
                        setIsExpenseFormOpen(false);
                        setSelectedExpense(null);
                    }}
                    initialExpense={selectedExpense}
                />,
                document.body
            )}
        </div>
    );
}
