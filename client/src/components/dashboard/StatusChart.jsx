import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts';
import { PieChart as PieIcon } from 'lucide-react';
import { STATUS_COLORS } from '../../utils/constants';
import { EmptyState } from '../common/EmptyState';
import { useTheme } from '../../hooks/useTheme';

export function StatusChart({ data = [] }) {
  const { isDark } = useTheme();
  const total = data.reduce((sum, item) => sum + item.value, 0);
  const nonZero = data.filter((item) => item.value > 0);

  return (
    <div className="surface-card p-6">
      <div className="mb-4">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
          Status Distribution
        </h2>
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          Current breakdown across lifecycle stages
        </p>
      </div>

      {total === 0 ? (
        <EmptyState
          icon={PieIcon}
          title="No ticket data yet"
          description="Create your first ticket to visualize status distribution."
        />
      ) : (
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={nonZero}
                cx="50%"
                cy="48%"
                innerRadius={58}
                outerRadius={88}
                paddingAngle={3}
                dataKey="value"
                nameKey="name"
                stroke="none"
              >
                {nonZero.map((entry) => (
                  <Cell key={entry.name} fill={STATUS_COLORS[entry.name] || '#3b82f6'} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? '#0f172a' : '#ffffff',
                  borderColor: isDark ? '#334155' : '#e2e8f0',
                  borderRadius: '12px',
                  fontSize: '12px',
                  color: isDark ? '#f8fafc' : '#0f172a',
                }}
              />
              <Legend
                verticalAlign="bottom"
                height={32}
                iconType="circle"
                wrapperStyle={{ fontSize: '12px' }}
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
