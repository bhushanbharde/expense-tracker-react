import { useTransactions } from '../features/transactions';
import { formatTransactionCurrency } from '../features/transactions/utils/transactionUtils';
import TransactionDetail from '../features/transactions/components/TransactionDetail';
import TransactionSearchBar from '../features/transactions/components/TransactionSearchBar';
import TransactionHistory from '../features/transactions/components/TransactionHistory';
import TransactionFilterModal from '../features/transactions/components/TransactionFilterModal';
import { SlidersHorizontal } from 'lucide-react';
import './TransactionsPage.css';

export default function TransactionsPage({ theme }) {
  const transactions = useTransactions();
  const {
    expenses, customCategories, accounts, search, selectedExpense, setSelectedExpense,
    visibleCount, setVisibleCount, isSearching, isFilterOpen, setIsFilterOpen,
    draftFilters, setDraftFilters, filterError, setFilterError,
    filteredExpenses, groupedExpenses, totalSpent, allCategories, hasActiveFilters,
    updateSearch, applyFilters, resetDraftFilters, clearFilters
  } = transactions;

  if (selectedExpense) {
    return <TransactionDetail expense={selectedExpense} customCategories={customCategories} accounts={accounts} onBack={() => setSelectedExpense(null)} />;
  }

  return (
    <div className="transactions-page">
      <TransactionSearchBar
        search={search}
        isSearching={isSearching}
        hasActiveFilters={hasActiveFilters}
        onSearchChange={updateSearch}
        onOpenFilters={() => setIsFilterOpen(true)}
      />

      <div className="transaction-summary">
        <div className="transaction-summary-icon">
          {theme === 'onepiece' ? (
            <img src="/images/theme-icons/treasure-chest.png" alt="" className="theme-custom-icon" />
          ) : <SlidersHorizontal size={19} />}
        </div>
        <div><span>Total spent</span><strong>{formatTransactionCurrency(totalSpent)}</strong></div>
        <div className="transaction-summary-count">
          <span>{hasActiveFilters ? 'Showing' : 'Transactions'}</span>
          <strong>{hasActiveFilters ? `${filteredExpenses.length} of ${expenses.length}` : filteredExpenses.length}</strong>
          {hasActiveFilters && <button type="button" className="transaction-clear-filters" onClick={clearFilters}>Clear filters</button>}
        </div>
      </div>

      <TransactionHistory
        filteredExpenses={filteredExpenses}
        groupedExpenses={groupedExpenses}
        visibleCount={visibleCount}
        search={search}
        customCategories={customCategories}
        accounts={accounts}
        onSelectExpense={setSelectedExpense}
        onLoadMore={() => setVisibleCount((count) => count + 50)}
      />

      <TransactionFilterModal
        open={isFilterOpen}
        filters={draftFilters}
        setFilters={setDraftFilters}
        categories={allCategories}
        error={filterError}
        onErrorClear={() => setFilterError('')}
        onClose={() => setIsFilterOpen(false)}
        onReset={resetDraftFilters}
        onApply={applyFilters}
      />
    </div>
  );
}
