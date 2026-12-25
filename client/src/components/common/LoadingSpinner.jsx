export function LoadingSpinner({ size = 'md', label = 'Loading...', fullScreen = false }) {
  const sizeClass = {
    sm: 'h-4 w-4 border-2',
    md: 'h-7 w-7 border-2',
    lg: 'h-10 w-10 border-[3px]',
  }[size] || 'h-7 w-7 border-2';

  const spinner = (
    <div className="flex flex-col items-center justify-center gap-3" role="status" aria-live="polite">
      <div
        className={`animate-spin rounded-full border-blue-500/25 border-t-blue-600 dark:border-blue-400/25 dark:border-t-blue-400 ${sizeClass}`}
      />
      {label && <span className="text-sm text-slate-500 dark:text-slate-400">{label}</span>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f6f8fb] dark:bg-[#080d1a]">
        {spinner}
      </div>
    );
  }

  return spinner;
}
