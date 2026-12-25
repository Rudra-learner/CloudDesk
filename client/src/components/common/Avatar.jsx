import { getInitials } from '../../utils/formatters';

const SIZE_MAP = {
  sm: 'h-7 w-7 text-[11px]',
  md: 'h-9 w-9 text-xs',
  lg: 'h-12 w-12 text-sm',
  xl: 'h-16 w-16 text-lg',
};

export function Avatar({ name = 'User', role = 'employee', size = 'md', className = '' }) {
  const colorClasses =
    role === 'admin'
      ? 'bg-gradient-to-br from-violet-500 to-blue-600 text-white'
      : 'bg-blue-500/15 text-blue-700 dark:bg-blue-500/20 dark:text-blue-300';

  return (
    <div
      className={`inline-flex shrink-0 items-center justify-center rounded-full font-semibold ring-1 ring-inset ring-black/5 dark:ring-white/10 ${SIZE_MAP[size] || SIZE_MAP.md} ${colorClasses} ${className}`}
      aria-hidden="true"
    >
      {getInitials(name) || 'U'}
    </div>
  );
}
