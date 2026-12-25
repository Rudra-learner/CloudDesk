import { Search, RotateCcw, ArrowUpDown } from 'lucide-react';
import {
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
} from '../../utils/constants';

export function TicketFilters({
  search,
  onSearchChange,
  status,
  onStatusChange,
  priority,
  onPriorityChange,
  category,
  onCategoryChange,
  sortOrder,
  onSortOrderChange,
  onReset,
}) {
  const hasActiveFilters = Boolean(search || status || priority || category || sortOrder !== 'desc');

  return (
    <div className="surface-card p-4">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
        <div className="relative md:col-span-4">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by ticket ID, title, or description..."
            className="input-field pl-10"
            aria-label="Search tickets"
          />
        </div>

        <div className="md:col-span-2">
          <select
            value={status}
            onChange={(e) => onStatusChange(e.target.value)}
            className="input-field"
            aria-label="Filter by status"
          >
            <option value="">All Statuses</option>
            {TICKET_STATUSES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <select
            value={priority}
            onChange={(e) => onPriorityChange(e.target.value)}
            className="input-field"
            aria-label="Filter by priority"
          >
            <option value="">All Priorities</option>
            {TICKET_PRIORITIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="md:col-span-2">
          <select
            value={category}
            onChange={(e) => onCategoryChange(e.target.value)}
            className="input-field"
            aria-label="Filter by category"
          >
            <option value="">All Categories</option>
            {TICKET_CATEGORIES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="flex gap-2 md:col-span-2">
          <button
            type="button"
            onClick={() => onSortOrderChange(sortOrder === 'desc' ? 'asc' : 'desc')}
            className="btn-secondary flex-1 px-3 py-2.5 text-xs"
            title={`Sort by creation date (${sortOrder === 'desc' ? 'Newest first' : 'Oldest first'})`}
          >
            <ArrowUpDown className="h-3.5 w-3.5" />
            {sortOrder === 'desc' ? 'Newest' : 'Oldest'}
          </button>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="btn-secondary px-3 py-2.5"
              title="Reset filters"
              aria-label="Reset filters"
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
