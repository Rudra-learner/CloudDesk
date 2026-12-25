import { AlertTriangle, RotateCw } from 'lucide-react';

export function ErrorState({
  title = 'Unable to load data',
  message = 'An unexpected error occurred while fetching this resource.',
  onRetry = null,
}) {
  return (
    <div className="surface-card flex flex-col items-center justify-center px-6 py-12 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h3 className="text-base font-semibold text-slate-900 dark:text-white">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-slate-500 dark:text-slate-400">{message}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-secondary mt-5">
          <RotateCw className="h-4 w-4" />
          Try again
        </button>
      )}
    </div>
  );
}
