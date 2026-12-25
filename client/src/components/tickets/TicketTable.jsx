import { Link } from 'react-router-dom';
import { Eye, Pencil, Trash2, Ticket } from 'lucide-react';
import { StatusBadge } from './StatusBadge';
import { PriorityBadge } from './PriorityBadge';
import { EmptyState } from '../common/EmptyState';
import { Avatar } from '../common/Avatar';
import { formatDate } from '../../utils/formatters';

export function TicketTable({
  tickets = [],
  isAdmin = false,
  onEdit,
  onDelete,
  onCreateNew,
}) {
  if (tickets.length === 0) {
    return (
      <EmptyState
        icon={Ticket}
        title="No matching tickets"
        description="Try adjusting your search or filter criteria, or create a new support ticket."
        action={
          onCreateNew && (
            <button type="button" onClick={onCreateNew} className="btn-primary">
              Create ticket
            </button>
          )
        }
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[820px] text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200/80 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800/80 dark:bg-slate-900/40 dark:text-slate-400">
            <th className="px-5 py-3.5">Ticket</th>
            <th className="px-4 py-3.5">Category</th>
            <th className="px-4 py-3.5">Priority</th>
            <th className="px-4 py-3.5">Status</th>
            <th className="px-4 py-3.5">Assigned To</th>
            <th className="px-4 py-3.5">Created</th>
            <th className="px-5 py-3.5 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
          {tickets.map((ticket) => {
            const canEdit =
              isAdmin || !['Resolved', 'Closed'].includes(ticket.status);

            return (
              <tr
                key={ticket._id}
                className="group transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/35"
              >
                <td className="px-5 py-4">
                  <Link to={`/tickets/${ticket._id}`} className="block max-w-xs">
                    <span className="font-mono text-xs font-medium text-blue-600 dark:text-blue-400">
                      {ticket.ticketNumber}
                    </span>
                    <p className="mt-0.5 truncate font-medium text-slate-900 group-hover:text-blue-600 dark:text-white dark:group-hover:text-blue-400">
                      {ticket.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      By {ticket.createdBy?.name || 'Unknown'}
                    </p>
                  </Link>
                </td>
                <td className="px-4 py-4">
                  <span className="inline-flex rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                    {ticket.category}
                  </span>
                </td>
                <td className="px-4 py-4">
                  <PriorityBadge priority={ticket.priority} />
                </td>
                <td className="px-4 py-4">
                  <StatusBadge status={ticket.status} />
                </td>
                <td className="px-4 py-4">
                  {ticket.assignedTo ? (
                    <div className="flex items-center gap-2">
                      <Avatar
                        name={ticket.assignedTo.name}
                        role={ticket.assignedTo.role}
                        size="sm"
                      />
                      <span className="truncate text-xs font-medium text-slate-700 dark:text-slate-300">
                        {ticket.assignedTo.name}
                      </span>
                    </div>
                  ) : (
                    <span className="text-xs italic text-slate-400 dark:text-slate-500">
                      Unassigned
                    </span>
                  )}
                </td>
                <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-500 dark:text-slate-400">
                  {formatDate(ticket.createdAt)}
                </td>
                <td className="px-5 py-4">
                  <div className="flex items-center justify-end gap-1">
                    <Link
                      to={`/tickets/${ticket._id}`}
                      className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-blue-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-blue-400"
                      title="View ticket"
                      aria-label={`View ticket ${ticket.ticketNumber}`}
                    >
                      <Eye className="h-4 w-4" />
                    </Link>

                    {canEdit && onEdit && (
                      <button
                        type="button"
                        onClick={() => onEdit(ticket)}
                        className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-amber-600 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-amber-400"
                        title="Edit ticket"
                        aria-label={`Edit ticket ${ticket.ticketNumber}`}
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                    )}

                    {isAdmin && onDelete && (
                      <button
                        type="button"
                        onClick={() => onDelete(ticket)}
                        className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-slate-400 dark:hover:bg-rose-500/10 dark:hover:text-rose-400"
                        title="Delete ticket"
                        aria-label={`Delete ticket ${ticket.ticketNumber}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
