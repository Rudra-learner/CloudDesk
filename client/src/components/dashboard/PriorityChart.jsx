import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts';
import { BarChart3 } from 'lucide-react';
import { PRIORITY_COLORS } from '../../utils/constants';
import { EmptyState } from '../common/EmptyState';
import { useTheme } from '../../hooks/useTheme';

export function PriorityChart({ data = [] }) {
  const { isDark } = useTheme();
  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="surface-card p-6">
      <div className="mb-4">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
          Priority Distribution
        </h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Ticket volume grouped by severity level
        </p>
      </div>

      {total === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No priority metrics yet"
          description="Priority insights appear automatically once tickets are logged."
        />
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 10, right: 16, left: -16, bottom: 4 }}>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke={isDark ? '#1e293b' : '#e2e8f0'}
              />
              <XAxis
                dataKey="name"
                axisLine={false}
                tickLine={false}
                tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 12 }}
              />
              <YAxis
                allowDecimals={false}
                axisLine={false}
                tickLine={false}
                tick={{ fill: isDark ? '#94a3b8' : '#64748b', fontSize: 12 }}
              />
              <Tooltip
                cursor={{ fill: isDark ? 'rgba(51, 65, 85, 0.25)' : 'rgba(226, 232, 240, 0.5)' }}
                contentStyle={{
                  backgroundColor: isDark ? '#0f172a' : '#ffffff',
                  borderColor: isDark ? '#334155' : '#e2e8f0',
                  borderRadius: '12px',
                  fontSize: '12px',
                  color: isDark ? '#f8fafc' : '#0f172a',
                }}
              />
              <Bar dataKey="value" radius={[8, 8, 0, 0]} maxBarSize={48}>
                {data.map((entry) => (
                  <Cell key={entry.name} fill={PRIORITY_COLORS[entry.name] || '#3b82f6'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
