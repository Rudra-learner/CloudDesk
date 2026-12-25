import { Link } from 'react-router-dom';
import { ArrowRight, Ticket } from 'lucide-react';
import { StatusBadge } from '../tickets/StatusBadge';
import { PriorityBadge } from '../tickets/PriorityBadge';
import { EmptyState } from '../common/EmptyState';
import { formatRelativeTime } from '../../utils/formatters';

export function RecentTickets({ tickets = [], onQuickCreate }) {
  return (
    <div className="surface-card overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-200/80 px-6 py-4 dark:border-slate-800/80">
        <div>
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Recent Tickets
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Latest incidents reported in your workspace
          </p>
        </div>
        <Link
          to="/tickets"
          className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 transition-colors hover:text-blue-500 dark:text-blue-400 dark:hover:text-blue-300"
        >
          View all
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {tickets.length === 0 ? (
        <EmptyState
          icon={Ticket}
          title="No tickets yet"
          description="Submit an incident report to start tracking issues in CloudDesk."
          action={
            onQuickCreate && (
              <button type="button" onClick={onQuickCreate} className="btn-primary">
                Create your first ticket
              </button>
            )
          }
        />
      ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-800/70">
          {tickets.map((ticket) => (
            <Link
              key={ticket._id}
              to={`/tickets/${ticket._id}`}
              className="flex flex-col gap-3 px-6 py-4 transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2.5">
                  <span className="font-mono text-xs font-medium text-blue-600 dark:text-blue-400">
                    {ticket.ticketNumber}
                  </span>
                  <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {ticket.category}
                  </span>
                </div>
                <p className="mt-1 truncate text-sm font-medium text-slate-900 dark:text-white">
                  {ticket.title}
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  By {ticket.createdBy?.name || 'Unknown'} · {formatRelativeTime(ticket.createdAt)}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-2">
                <PriorityBadge priority={ticket.priority} />
                <StatusBadge status={ticket.status} />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
