import { Cloud } from 'lucide-react';

export function Logo({ collapsed = false, size = 'md' }) {
  const iconBox = size === 'lg' ? 'h-10 w-10 rounded-xl' : 'h-8 w-8 rounded-lg';
  const iconSize = size === 'lg' ? 'h-5 w-5' : 'h-4 w-4';
  const textSize = size === 'lg' ? 'text-xl' : 'text-base';

  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className={`flex shrink-0 items-center justify-center bg-gradient-to-br from-blue-500 to-violet-600 text-white shadow-sm ${iconBox}`}
      >
        <Cloud className={iconSize} strokeWidth={2.2} />
      </div>
      {!collapsed && (
        <span className={`font-semibold tracking-tight text-slate-900 dark:text-white ${textSize}`}>
          Cloud<span className="text-blue-600 dark:text-blue-400">Desk</span>
        </span>
      )}
    </div>
  );
}
