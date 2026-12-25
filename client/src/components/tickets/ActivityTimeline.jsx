import { History, PlusCircle, MessageSquare, UserCheck, RefreshCw, Edit3 } from 'lucide-react';
import { formatDateTime } from '../../utils/formatters';

const ACTION_ICON_MAP = {
  created: { icon: PlusCircle, color: 'text-blue-500 bg-blue-500/10' },
  commented: { icon: MessageSquare, color: 'text-violet-500 bg-violet-500/10' },
  assigned: { icon: UserCheck, color: 'text-emerald-500 bg-emerald-500/10' },
  unassigned: { icon: UserCheck, color: 'text-slate-500 bg-slate-500/10' },
  status_changed: { icon: RefreshCw, color: 'text-amber-500 bg-amber-500/10' },
  updated: { icon: Edit3, color: 'text-sky-500 bg-sky-500/10' },
};

export function ActivityTimeline({ items = [] }) {
  const ordered = [...items].reverse();

  return (
    <div className="surface-card p-6">
      <div className="mb-4 flex items-center gap-2">
        <History className="h-4 w-4 text-violet-500" />
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
          Activity History
        </h2>
      </div>

      {ordered.length === 0 ? (
        <p className="text-xs text-slate-500 dark:text-slate-400">No activity recorded yet.</p>
      ) : (
        <ol className="relative space-y-4">
          {ordered.map((entry, idx) => {
            const meta = ACTION_ICON_MAP[entry.action] || ACTION_ICON_MAP.updated;
            const Icon = meta.icon;
            return (
              <li key={entry._id || idx} className="relative flex gap-3">
                <div
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${meta.color}`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0 flex-1 pt-0.5">
                  <p className="text-xs font-medium leading-relaxed text-slate-700 dark:text-slate-200">
                    {entry.description}
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-400 dark:text-slate-500">
                    {formatDateTime(entry.createdAt)}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </div>
  );
}
