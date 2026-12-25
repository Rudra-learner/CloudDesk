import { Menu, Plus, LogOut } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ThemeToggle } from '../common/ThemeToggle';
import { Avatar } from '../common/Avatar';
import { useAuth } from '../../hooks/useAuth';
import { ROLE_LABELS } from '../../utils/constants';

const PAGE_TITLES = [
  { match: '/dashboard', title: 'Dashboard', subtitle: 'Real-time incident metrics and activity' },
  { match: '/tickets/', title: 'Ticket Details', subtitle: 'Inspect, update, and collaborate on this incident' },
  { match: '/tickets', title: 'Tickets', subtitle: 'Track, filter, and manage IT incidents' },
  { match: '/users', title: 'User Management', subtitle: 'View workspace members and ticket workload' },
  { match: '/profile', title: 'Profile & Security', subtitle: 'Manage your account details and password' },
];

export function Navbar({ onOpenMobile, onQuickCreate }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const currentMeta =
    PAGE_TITLES.find((item) => location.pathname.startsWith(item.match)) || {
      title: 'CloudDesk',
      subtitle: 'IT Incident & Ticket Management',
    };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/85 px-4 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#080d1a]/85 sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobile}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700/80 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold text-slate-900 dark:text-white sm:text-lg">
            {currentMeta.title}
          </h1>
          <p className="hidden truncate text-xs text-slate-500 dark:text-slate-400 sm:block">
            {currentMeta.subtitle}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2.5">
        {onQuickCreate && (
          <button
            type="button"
            onClick={onQuickCreate}
            className="btn-primary px-3 py-2 text-xs sm:px-4 sm:text-sm"
          >
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">New Ticket</span>
          </button>
        )}

        <ThemeToggle />

        <div className="hidden h-6 w-px bg-slate-200 dark:bg-slate-800 sm:block" />

        <button
          type="button"
          onClick={() => navigate('/profile')}
          className="hidden items-center gap-2.5 rounded-xl px-2 py-1.5 text-left transition-colors hover:bg-slate-100 dark:hover:bg-slate-800/70 sm:flex"
          title="View profile"
        >
          <Avatar name={user?.name} role={user?.role} size="sm" />
          <div className="hidden md:block">
            <p className="max-w-[140px] truncate text-xs font-semibold text-slate-900 dark:text-white">
              {user?.name}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {ROLE_LABELS[user?.role] || user?.role}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={handleLogout}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700/80 dark:bg-[#111a2e] dark:text-slate-400 dark:hover:border-rose-500/30 dark:hover:bg-rose-500/10 dark:hover:text-rose-400 sm:hidden"
          aria-label="Sign out"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}
