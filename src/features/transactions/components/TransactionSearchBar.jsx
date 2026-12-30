import { LoaderCircle, Search, SlidersHorizontal, X } from 'lucide-react';

export default function TransactionSearchBar({ search, isSearching, hasActiveFilters, onSearchChange, onOpenFilters }) {
  return (
    <div className="transaction-search-row">
      <div className="transaction-search">
        {isSearching ? <LoaderCircle size={20} className="transaction-search-loader" /> : <Search size={20} />}
        <input type="text" placeholder="Search transactions" value={search} onChange={(event) => onSearchChange(event.target.value)} />
        {search && <button type="button" onClick={() => onSearchChange('')} aria-label="Clear search"><X size={17} /></button>}
      </div>
      <button type="button" className="transaction-filter-button" onClick={onOpenFilters} aria-label="Open transaction filters">
        <SlidersHorizontal size={20} />
        {hasActiveFilters && <span className="transaction-filter-indicator" />}
      </button>
    </div>
  );
}
