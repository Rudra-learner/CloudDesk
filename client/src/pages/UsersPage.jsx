import { useCallback, useEffect, useState } from 'react';
import { Shield, Users as UsersIcon, Mail, Calendar } from 'lucide-react';
import { userService } from '../services/userService';
import { Avatar } from '../components/common/Avatar';
import { TableSkeleton } from '../components/common/Skeleton';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorState } from '../components/common/ErrorState';
import { ROLE_LABELS } from '../utils/constants';
import { extractErrorMessage, formatDate } from '../utils/formatters';

export function UsersPage() {
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const list = await userService.list(roleFilter ? { role: roleFilter } : {});
      setUsers(list);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load workspace users.'));
    } finally {
      setLoading(false);
    }
  }, [roleFilter]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const adminCount = users.filter((u) => u.role === 'admin').length;

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">
            Registered Users
          </h2>
          <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
            {users.length} total accounts · {adminCount} administrator{adminCount === 1 ? '' : 's'}
          </p>
        </div>

        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="input-field w-full sm:w-48"
          aria-label="Filter users by role"
        >
          <option value="">All Roles</option>
          <option value="admin">Administrators</option>
          <option value="employee">Employees</option>
        </select>
      </div>

      {error ? (
        <ErrorState message={error} onRetry={fetchUsers} />
      ) : (
        <div className="surface-card overflow-hidden">
          {loading ? (
            <TableSkeleton rows={5} />
          ) : users.length === 0 ? (
            <EmptyState
              icon={UsersIcon}
              title="No users found"
              description="No accounts match the selected role filter."
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200/80 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800/80 dark:bg-slate-900/40 dark:text-slate-400">
                    <th className="px-5 py-3.5">User</th>
                    <th className="px-4 py-3.5">Role</th>
                    <th className="px-4 py-3.5 text-center">Tickets Created</th>
                    <th className="px-4 py-3.5 text-center">Tickets Assigned</th>
                    <th className="px-5 py-3.5">Joined</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/70">
                  {users.map((user) => (
                    <tr
                      key={user._id}
                      className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/35"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <Avatar name={user.name} role={user.role} size="md" />
                          <div className="min-w-0">
                            <p className="truncate font-medium text-slate-900 dark:text-white">
                              {user.name}
                            </p>
                            <p className="flex items-center gap-1 truncate text-xs text-slate-500 dark:text-slate-400">
                              <Mail className="h-3 w-3" />
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
                            user.role === 'admin'
                              ? 'bg-violet-500/10 text-violet-700 ring-violet-500/20 dark:bg-violet-500/15 dark:text-violet-300 dark:ring-violet-400/25'
                              : 'bg-blue-500/10 text-blue-700 ring-blue-500/20 dark:bg-blue-500/15 dark:text-blue-300 dark:ring-blue-400/25'
                          }`}
                        >
                          {user.role === 'admin' && <Shield className="h-3 w-3" />}
                          {ROLE_LABELS[user.role] || user.role}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-center font-medium text-slate-700 dark:text-slate-300">
                        {user.ticketsCreated ?? 0}
                      </td>
                      <td className="px-4 py-4 text-center font-medium text-slate-700 dark:text-slate-300">
                        {user.ticketsAssigned ?? 0}
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 text-xs text-slate-500 dark:text-slate-400">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-3.5 w-3.5" />
                          {formatDate(user.createdAt)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
