import { ShieldCheck, BarChart3, Zap } from 'lucide-react';
import { Logo } from '../common/Logo';
import { ThemeToggle } from '../common/ThemeToggle';

const HIGHLIGHTS = [
  {
    icon: Zap,
    title: 'Fast incident triage',
    description: 'Categorize, prioritize, and assign technical issues with full activity tracking.',
  },
  {
    icon: ShieldCheck,
    title: 'Role-based security',
    description: 'JWT authentication, hashed credentials, and strict employee/admin access control.',
  },
  {
    icon: BarChart3,
    title: 'Live analytics',
    description: 'Real-time status and priority breakdowns powered directly by MongoDB aggregations.',
  },
];

export function AuthLayout({ children }) {
  return (
    <div className="relative flex min-h-screen bg-[#f6f8fb] dark:bg-[#080d1a]">
      <div className="absolute right-4 top-4 z-20 sm:right-6 sm:top-6">
        <ThemeToggle />
      </div>

      {/* Left Enterprise Showcase Panel */}
      <div className="relative hidden w-[46%] flex-col justify-between overflow-hidden border-r border-slate-800/80 bg-[#0b1222] p-12 text-white lg:flex">
        <div
          className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-blue-600/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-violet-600/20 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative z-10">
          <div className="flex items-center gap-2.5">
            <Logo size="lg" />
          </div>
          <p className="mt-10 text-xs font-semibold uppercase tracking-[0.2em] text-blue-400">
            Frigga Cloud Labs · IT Operations
          </p>
          <h1 className="mt-3 max-w-md text-3xl font-semibold leading-tight tracking-tight text-white">
            Modern incident management built for reliable cloud teams.
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">
            CloudDesk centralizes technical issue reporting, assignment, resolution notes, and
            live analytics in one focused workspace.
          </p>
        </div>

        <div className="relative z-10 space-y-5">
          {HIGHLIGHTS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="flex items-start gap-3.5">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-700/80 bg-slate-900/80 text-blue-400">
                  <Icon className="h-4 w-4" />
                </div>
                <div>
                  <h2 className="text-sm font-medium text-white">{item.title}</h2>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{item.description}</p>
                </div>
              </div>
            );
          })}
          <p className="border-t border-slate-800/80 pt-5 text-xs text-slate-500">
            Built with React, Express, Node.js, and MongoDB Atlas.
          </p>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="flex flex-1 flex-col items-center justify-center px-5 py-12 sm:px-8">
        <div className="mb-8 lg:hidden">
          <Logo size="lg" />
        </div>
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
