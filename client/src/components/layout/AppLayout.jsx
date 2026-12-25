import { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { TicketFormModal } from '../tickets/TicketFormModal';
import { ticketService } from '../../services/ticketService';
import { extractErrorMessage } from '../../utils/formatters';

export function AppLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [quickCreateOpen, setQuickCreateOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [ticketRefreshKey, setTicketRefreshKey] = useState(0);
  const navigate = useNavigate();

  const handleQuickCreateSubmit = async (formValues) => {
    setSubmitting(true);
    try {
      const created = await ticketService.create(formValues);
      toast.success(`Ticket ${created.ticketNumber} created.`);
      setQuickCreateOpen(false);
      setTicketRefreshKey((prev) => prev + 1);
      navigate(`/tickets/${created._id}`);
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Failed to create ticket.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#f6f8fb] text-slate-900 dark:bg-[#080d1a] dark:text-slate-100">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <Navbar
          onOpenMobile={() => setMobileMenuOpen(true)}
          onQuickCreate={() => setQuickCreateOpen(true)}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <Outlet context={{ openQuickCreate: () => setQuickCreateOpen(true), ticketRefreshKey }} />
        </main>
      </div>

      <TicketFormModal
        isOpen={quickCreateOpen}
        onClose={() => setQuickCreateOpen(false)}
        onSubmit={handleQuickCreateSubmit}
        submitting={submitting}
      />
    </div>
  );
}
