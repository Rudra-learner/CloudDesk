import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Calendar,
  Tag,
  User as UserIcon,
  CheckCircle2,
  Save,
} from 'lucide-react';
import { ticketService } from '../services/ticketService';
import { userService } from '../services/userService';
import { useAuth } from '../hooks/useAuth';
import { StatusBadge } from '../components/tickets/StatusBadge';
import { PriorityBadge } from '../components/tickets/PriorityBadge';
import { TicketComments } from '../components/tickets/TicketComments';
import { ActivityTimeline } from '../components/tickets/ActivityTimeline';
import { TicketFormModal } from '../components/tickets/TicketFormModal';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { Avatar } from '../components/common/Avatar';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { ErrorState } from '../components/common/ErrorState';
import { TICKET_PRIORITIES, TICKET_STATUSES } from '../utils/constants';
import { extractErrorMessage, formatDateTime } from '../utils/formatters';

export function TicketDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAdmin } = useAuth();

  const [ticket, setTicket] = useState(null);
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [usersError, setUsersError] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Admin quick controls
  const [statusInput, setStatusInput] = useState('Open');
  const [priorityInput, setPriorityInput] = useState('Medium');
  const [assigneeInput, setAssigneeInput] = useState('');
  const [resolutionNotesInput, setResolutionNotesInput] = useState('');
  const [savingMeta, setSavingMeta] = useState(false);

  // Actions
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const hydrateControls = (data) => {
    setStatusInput(data.status || 'Open');
    setPriorityInput(data.priority || 'Medium');
    setAssigneeInput(data.assignedTo?._id || '');
    setResolutionNotesInput(data.resolutionNotes || '');
  };

  const fetchTicket = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await ticketService.getById(id);
      setTicket(data);
      hydrateControls(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load ticket details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchTicket();
  }, [fetchTicket]);

  useEffect(() => {
    if (!isAdmin) return undefined;
    let active = true;
    setLoadingUsers(true);
    setUsersError('');

    userService
      .list()
      .then((list) => {
        if (active) setUsers(list);
      })
      .catch(() => {
        if (active) setUsersError('Could not load assignee list.');
      })
      .finally(() => {
        if (active) setLoadingUsers(false);
      });

    return () => {
      active = false;
    };
  }, [isAdmin]);

  const handleAddComment = async (body) => {
    setCommentSubmitting(true);
    try {
      const updated = await ticketService.addComment(id, body);
      setTicket(updated);
      toast.success('Comment posted.');
      return true;
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to post comment.'));
      return false;
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleAdminSaveControls = async () => {
    setSavingMeta(true);
    try {
      const updated = await ticketService.update(id, {
        status: statusInput,
        priority: priorityInput,
        assignedTo: assigneeInput || null,
        resolutionNotes: resolutionNotesInput.trim(),
      });
      setTicket(updated);
      hydrateControls(updated);
      toast.success('Ticket updated successfully.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update ticket.'));
    } finally {
      setSavingMeta(false);
    }
  };

  const handleEditSubmit = async (payload) => {
    setEditSubmitting(true);
    try {
      const updated = await ticketService.update(id, payload);
      setTicket(updated);
      hydrateControls(updated);
      setEditOpen(false);
      toast.success('Ticket details saved.');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to save changes.'));
    } finally {
      setEditSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    setDeleting(true);
    try {
      await ticketService.remove(id);
      toast.success(`Ticket ${ticket.ticketNumber} deleted.`);
      navigate('/tickets', { replace: true });
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to delete ticket.'));
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <LoadingSpinner size="lg" label="Loading ticket details..." />
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="space-y-4">
        <Link to="/tickets" className="btn-secondary inline-flex px-3 py-2 text-xs">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to tickets
        </Link>
        <ErrorState message={error || 'Ticket not found.'} onRetry={fetchTicket} />
      </div>
    );
  }

  const canEdit = isAdmin || !['Resolved', 'Closed'].includes(ticket.status);

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link
          to="/tickets"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to tickets
        </Link>

        <div className="flex items-center gap-2">
          {canEdit && (
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className="btn-secondary py-2 text-xs"
              aria-label={`Edit ticket ${ticket.ticketNumber}`}
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit ticket
            </button>
          )}
          {isAdmin && (
            <button
              type="button"
              onClick={() => setDeleteOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-100 dark:border-rose-500/30 dark:bg-rose-500/10 dark:text-rose-300 dark:hover:bg-rose-500/20"
              aria-label={`Delete ticket ${ticket.ticketNumber}`}
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left Main Content */}
        <div className="space-y-6 lg:col-span-2">
          <div className="surface-card p-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="rounded-lg bg-blue-500/10 px-2.5 py-1 font-mono text-xs font-semibold text-blue-700 dark:bg-blue-500/15 dark:text-blue-300">
                {ticket.ticketNumber}
              </span>
              <StatusBadge status={ticket.status} />
              <PriorityBadge priority={ticket.priority} />
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                <Tag className="h-3 w-3" />
                {ticket.category}
              </span>
            </div>

            <h1 className="mt-4 text-xl font-semibold leading-snug tracking-tight text-slate-900 dark:text-white sm:text-2xl">
              {ticket.title}
            </h1>

            <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800/80 dark:bg-slate-900/40">
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {ticket.description}
              </p>
            </div>

            {ticket.resolutionNotes && (
              <div className="mt-5 rounded-xl border border-emerald-500/25 bg-emerald-500/5 p-4 dark:bg-emerald-500/10">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  Resolution Notes
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                  {ticket.resolutionNotes}
                </p>
              </div>
            )}
          </div>

          <TicketComments
            comments={ticket.comments || []}
            onAddComment={handleAddComment}
            submitting={commentSubmitting}
          />
        </div>

        {/* Right Metadata & Admin Controls */}
        <div className="space-y-6">
          <div className="surface-card p-6 space-y-5">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Ticket Properties
            </h2>

            <dl className="space-y-4 text-xs">
              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                  <UserIcon className="h-3.5 w-3.5" />
                  Reported by
                </dt>
                <dd className="flex items-center gap-2 font-medium text-slate-900 dark:text-white">
                  <Avatar name={ticket.createdBy?.name} role={ticket.createdBy?.role} size="sm" />
                  {ticket.createdBy?.name || 'Unknown'}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                  <UserIcon className="h-3.5 w-3.5" />
                  Assigned to
                </dt>
                <dd className="font-medium text-slate-900 dark:text-white">
                  {ticket.assignedTo ? (
                    <span className="flex items-center gap-2">
                      <Avatar
                        name={ticket.assignedTo.name}
                        role={ticket.assignedTo.role}
                        size="sm"
                      />
                      {ticket.assignedTo.name}
                    </span>
                  ) : (
                    <span className="italic text-slate-400">Unassigned</span>
                  )}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                  <Calendar className="h-3.5 w-3.5" />
                  Created
                </dt>
                <dd className="text-slate-700 dark:text-slate-300">
                  {formatDateTime(ticket.createdAt)}
                </dd>
              </div>

              <div className="flex items-center justify-between gap-2">
                <dt className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                  <Calendar className="h-3.5 w-3.5" />
                  Updated
                </dt>
                <dd className="text-slate-700 dark:text-slate-300">
                  {formatDateTime(ticket.updatedAt)}
                </dd>
              </div>
            </dl>

            {isAdmin && (
              <div className="space-y-3.5 border-t border-slate-200/80 pt-5 dark:border-slate-800/80">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Administrator Controls
                </p>

                <div>
                  <label
                    htmlFor="admin-status"
                    className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    Status
                  </label>
                  <select
                    id="admin-status"
                    value={statusInput}
                    onChange={(e) => setStatusInput(e.target.value)}
                    className="input-field py-2 text-xs"
                  >
                    {TICKET_STATUSES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="admin-priority"
                    className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    Priority
                  </label>
                  <select
                    id="admin-priority"
                    value={priorityInput}
                    onChange={(e) => setPriorityInput(e.target.value)}
                    className="input-field py-2 text-xs"
                  >
                    {TICKET_PRIORITIES.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="admin-assignee"
                    className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    Assign to
                  </label>
                  <select
                    id="admin-assignee"
                    value={assigneeInput}
                    onChange={(e) => setAssigneeInput(e.target.value)}
                    disabled={loadingUsers}
                    className="input-field py-2 text-xs disabled:opacity-60"
                  >
                    <option value="">
                      {loadingUsers ? 'Loading assignees...' : 'Unassigned'}
                    </option>
                    {users.map((u) => (
                      <option key={u._id} value={u._id}>
                        {u.name} ({u.role === 'admin' ? 'Admin' : 'Employee'})
                      </option>
                    ))}
                  </select>
                  {usersError && (
                    <p className="mt-1 text-[11px] text-amber-600 dark:text-amber-400">
                      {usersError}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="admin-resolution"
                    className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    Resolution Notes
                  </label>
                  <textarea
                    id="admin-resolution"
                    rows={3}
                    value={resolutionNotesInput}
                    onChange={(e) => setResolutionNotesInput(e.target.value)}
                    placeholder="Add root cause or resolution summary..."
                    className="input-field resize-y py-2 text-xs"
                    maxLength={3000}
                  />
                </div>

                <button
                  type="button"
                  onClick={handleAdminSaveControls}
                  disabled={savingMeta}
                  className="btn-primary w-full py-2 text-xs"
                >
                  <Save className="h-3.5 w-3.5" />
                  {savingMeta ? 'Saving...' : 'Apply changes'}
                </button>
              </div>
            )}
          </div>

          <ActivityTimeline items={ticket.activityHistory || []} />
        </div>
      </div>

      <TicketFormModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        onSubmit={handleEditSubmit}
        initialTicket={ticket}
        submitting={editSubmitting}
      />

      <ConfirmDialog
        isOpen={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete ticket"
        message={`Are you sure you want to permanently delete ${ticket.ticketNumber}? This cannot be undone.`}
        confirmLabel="Delete ticket"
        loading={deleting}
      />
    </div>
  );
}
