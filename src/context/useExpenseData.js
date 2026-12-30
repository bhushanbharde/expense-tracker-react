import { useContext } from 'react';
import { ExpenseDataContext } from './ExpenseDataContextValue';

export function useExpenseData() {
  const context = useContext(ExpenseDataContext);

  if (!context) {
    throw new Error('useExpenseData must be used inside ExpenseDataProvider.');
  }

  return context;
}
