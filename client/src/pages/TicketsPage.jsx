import { useCallback, useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Plus, ChevronLeft, ChevronRight } from 'lucide-react';
import { ticketService } from '../services/ticketService';
import { useAuth } from '../hooks/useAuth';
import { useDebounce } from '../hooks/useDebounce';
import { TicketFilters } from '../components/tickets/TicketFilters';
import { TicketTable } from '../components/tickets/TicketTable';
import { TicketFormModal } from '../components/tickets/TicketFormModal';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { TableSkeleton } from '../components/common/Skeleton';
import { ErrorState } from '../components/common/ErrorState';
import { extractErrorMessage } from '../utils/formatters';

export function TicketsPage() {
  const { isAdmin } = useAuth();
  const { ticketRefreshKey } = useOutletContext() || {};

  const [tickets, setTickets] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0, limit: 10 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [category, setCategory] = useState('');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);

  // Modals
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [editingTicket, setEditingTicket] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [deletingTicket, setDeletingTicket] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await ticketService.list({
        search: debouncedSearch,
        status,
        priority,
        category,
        sortBy: 'createdAt',
        sortOrder,
        page,
        limit: 10,
      });
      setTickets(result.tickets);
      setPagination(
        result.pagination || { page: 1, totalPages: 1, total: result.tickets.length, limit: 10 }
      );
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to fetch tickets.'));
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, status, priority, category, sortOrder, page]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets, ticketRefreshKey]);

  // Reset to page 1 when filters change
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, status, priority, category, sortOrder]);

  const handleOpenCreate = () => {
    setEditingTicket(null);
    setFormModalOpen(true);
  };

  const handleOpenEdit = (ticket) => {
    setEditingTicket(ticket);
    setFormModalOpen(true);
  };

  const handleFormSubmit = async (payload) => {
    setSubmitting(true);
    try {
      if (editingTicket) {
        await ticketService.update(editingTicket._id, payload);
        toast.success(`Ticket ${editingTicket.ticketNumber} updated.`);
      } else {
        const created = await ticketService.create(payload);
        toast.success(`Ticket ${created.ticketNumber} created.`);
      }
      setFormModalOpen(false);
      setEditingTicket(null);
      fetchTickets();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save ticket.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingTicket) return;
    setDeleting(true);
    try {
      await ticketService.remove(deletingTicket._id);
      toast.success(`Ticket ${deletingTicket.ticketNumber} deleted.`);
      setDeletingTicket(null);
      fetchTickets();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete ticket.'));
    } finally {
      setDeleting(false);
    }
  };

  const handleResetFilters = () => {
    setSearch('');
    setStatus('');
    setPriority('');
    setCategory('');
    setSortOrder('desc');
    setPage(1);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
            {isAdmin ? 'All Tickets' : 'My Tickets'}
          </h2>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            {pagination.total} {pagination.total === 1 ? 'ticket' : 'tickets'} found
          </p>
        </div>
        <button type="button" onClick={handleOpenCreate} className="btn-primary self-start sm:self-auto">
          <Plus className="h-4 w-4" />
          Create Ticket
        </button>
      </div>

      <TicketFilters
        search={search}
        onSearchChange={setSearch}
        status={status}
        onStatusChange={setStatus}
        priority={priority}
        onPriorityChange={setPriority}
        category={category}
        onCategoryChange={setCategory}
        sortOrder={sortOrder}
        onSortOrderChange={setSortOrder}
        onReset={handleResetFilters}
      />

      {error ? (
        <ErrorState message={error} onRetry={fetchTickets} />
      ) : (
        <div className="surface-card overflow-hidden">
          {loading ? (
            <TableSkeleton rows={6} />
          ) : (
            <TicketTable
              tickets={tickets}
              isAdmin={isAdmin}
              onEdit={handleOpenEdit}
              onDelete={(ticket) => setDeletingTicket(ticket)}
              onCreateNew={handleOpenCreate}
            />
          )}

          {!loading && pagination.total > 0 && (
            <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200/80 px-5 py-3.5 text-xs text-slate-500 dark:border-slate-800/80 dark:text-slate-400 sm:flex-row">
              <span>
                Page <strong className="text-slate-900 dark:text-white">{pagination.page}</strong> of{' '}
                <strong className="text-slate-900 dark:text-white">{pagination.totalPages}</strong> (
                {pagination.total} total)
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={!pagination.hasPrevPage}
                  className="btn-secondary px-3 py-1.5 text-xs"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => setPage((p) => p + 1)}
                  disabled={!pagination.hasNextPage}
                  className="btn-secondary px-3 py-1.5 text-xs"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <TicketFormModal
        isOpen={formModalOpen}
        onClose={() => {
          setFormModalOpen(false);
          setEditingTicket(null);
        }}
        onSubmit={handleFormSubmit}
        initialTicket={editingTicket}
        submitting={submitting}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingTicket)}
        onClose={() => setDeletingTicket(null)}
        onConfirm={handleConfirmDelete}
        title="Delete ticket"
        message={
          deletingTicket
            ? `Are you sure you want to permanently delete ${deletingTicket.ticketNumber} ("${deletingTicket.title}")? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete ticket"
        loading={deleting}
      />
    </div>
  );
}
