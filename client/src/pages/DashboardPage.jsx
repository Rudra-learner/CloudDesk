import { useCallback, useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Ticket,
  FolderOpen,
  Clock,
  CheckCircle2,
  Flame,
  Plus,
} from 'lucide-react';
import { dashboardService } from '../services/dashboardService';
import { useAuth } from '../hooks/useAuth';
import { DashboardCard } from '../components/dashboard/DashboardCard';
import { StatusChart } from '../components/dashboard/StatusChart';
import { PriorityChart } from '../components/dashboard/PriorityChart';
import { RecentTickets } from '../components/dashboard/RecentTickets';
import { DashboardSkeleton } from '../components/common/Skeleton';
import { ErrorState } from '../components/common/ErrorState';
import { extractErrorMessage } from '../utils/formatters';

export function DashboardPage() {
  const { user, isAdmin } = useAuth();
  const { openQuickCreate, ticketRefreshKey } = useOutletContext() || {};
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await dashboardService.getStats();
      setStats(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load dashboard analytics.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchStats();
  }, [fetchStats, ticketRefreshKey]);

  if (loading) return <DashboardSkeleton />;
  if (error) return <ErrorState message={error} onRetry={fetchStats} />;

  const summary = stats?.summary || {
    totalTickets: 0,
    openTickets: 0,
    inProgressTickets: 0,
    resolvedTickets: 0,
    closedTickets: 0,
    highPriorityTickets: 0,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Welcome back, {user?.name?.split(' ')[0]}
          </h2>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            {isAdmin
              ? `Global workspace overview${summary.totalUsers ? ` across ${summary.totalUsers} registered users` : ''}.`
              : 'Live summary of the support tickets you have submitted.'}
          </p>
        </div>
        {openQuickCreate && (
          <button type="button" onClick={openQuickCreate} className="btn-primary self-start sm:self-auto">
            <Plus className="h-4 w-4" />
            Quick Create Ticket
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <DashboardCard
          label="Total Tickets"
          value={summary.totalTickets}
          subtitle={`${summary.closedTickets} closed`}
          icon={Ticket}
          accent="blue"
        />
        <DashboardCard
          label="Open"
          value={summary.openTickets}
          subtitle="Awaiting triage"
          icon={FolderOpen}
          accent="violet"
        />
        <DashboardCard
          label="In Progress"
          value={summary.inProgressTickets}
          subtitle="Actively worked"
          icon={Clock}
          accent="amber"
        />
        <DashboardCard
          label="Resolved"
          value={summary.resolvedTickets}
          subtitle="Fixes delivered"
          icon={CheckCircle2}
          accent="emerald"
        />
        <DashboardCard
          label="High Priority"
          value={summary.highPriorityTickets}
          subtitle="High & critical"
          icon={Flame}
          accent="rose"
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <StatusChart data={stats?.statusDistribution || []} />
        <PriorityChart data={stats?.priorityDistribution || []} />
      </div>

      <RecentTickets
        tickets={stats?.recentTickets || []}
        onQuickCreate={openQuickCreate}
      />
    </div>
  );
}
