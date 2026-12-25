import { useEffect, useState } from 'react';
import { Modal } from '../common/Modal';
import {
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
} from '../../utils/constants';
import { useAuth } from '../../hooks/useAuth';

const INITIAL_FORM = {
  title: '',
  description: '',
  category: 'Cloud',
  priority: 'Medium',
  status: 'Open',
  resolutionNotes: '',
};

export function TicketFormModal({
  isOpen,
  onClose,
  onSubmit,
  initialTicket = null,
  submitting = false,
}) {
  const { isAdmin } = useAuth();
  const isEditing = Boolean(initialTicket);
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      if (initialTicket) {
        setForm({
          title: initialTicket.title || '',
          description: initialTicket.description || '',
          category: initialTicket.category || 'Cloud',
          priority: initialTicket.priority || 'Medium',
          status: initialTicket.status || 'Open',
          resolutionNotes: initialTicket.resolutionNotes || '',
        });
      } else {
        setForm(INITIAL_FORM);
      }
      setErrors({});
    }
  }, [isOpen, initialTicket]);

  const validate = () => {
    const nextErrors = {};
    if (form.title.trim().length < 3) {
      nextErrors.title = 'Title must be at least 3 characters.';
    }
    if (form.description.trim().length < 10) {
      nextErrors.description = 'Description must be at least 10 characters.';
    }
    if (!form.category) {
      nextErrors.category = 'Please select a category.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) return;

    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      category: form.category,
    };

    if (!isEditing) {
      payload.priority = form.priority;
    } else if (isAdmin) {
      payload.priority = form.priority;
      payload.status = form.status;
      payload.resolutionNotes = form.resolutionNotes.trim();
    }

    onSubmit(payload);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? `Edit ${initialTicket.ticketNumber}` : 'Create New Ticket'}
      subtitle={
        isEditing
          ? 'Update incident details below.'
          : 'Describe the technical issue so the IT team can triage it quickly.'
      }
      size="lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label
            htmlFor="ticket-title"
            className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Title <span className="text-rose-500">*</span>
          </label>
          <input
            id="ticket-title"
            type="text"
            value={form.title}
            onChange={handleChange('title')}
            placeholder="e.g., Production VPN gateway timing out"
            className="input-field"
            aria-invalid={Boolean(errors.title)}
            maxLength={160}
          />
          {errors.title && <p className="mt-1 text-xs text-rose-500">{errors.title}</p>}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="ticket-category"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Category <span className="text-rose-500">*</span>
            </label>
            <select
              id="ticket-category"
              value={form.category}
              onChange={handleChange('category')}
              className="input-field"
            >
              {TICKET_CATEGORIES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
            {errors.category && <p className="mt-1 text-xs text-rose-500">{errors.category}</p>}
          </div>

          {(!isEditing || isAdmin) && (
            <div>
              <label
                htmlFor="ticket-priority"
                className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Priority
              </label>
              <select
                id="ticket-priority"
                value={form.priority}
                onChange={handleChange('priority')}
                className="input-field"
              >
                {TICKET_PRIORITIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {isEditing && isAdmin && (
          <div>
            <label
              htmlFor="ticket-status"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Status
            </label>
            <select
              id="ticket-status"
              value={form.status}
              onChange={handleChange('status')}
              className="input-field"
            >
              {TICKET_STATUSES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        )}

        <div>
          <label
            htmlFor="ticket-description"
            className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
          >
            Description <span className="text-rose-500">*</span>
          </label>
          <textarea
            id="ticket-description"
            rows={5}
            value={form.description}
            onChange={handleChange('description')}
            placeholder="Include steps to reproduce, affected systems, and any error messages..."
            className="input-field resize-y"
            aria-invalid={Boolean(errors.description)}
            maxLength={5000}
          />
          {errors.description && (
            <p className="mt-1 text-xs text-rose-500">{errors.description}</p>
          )}
        </div>

        {isEditing && isAdmin && (
          <div>
            <label
              htmlFor="ticket-resolution-notes"
              className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Resolution Notes
            </label>
            <textarea
              id="ticket-resolution-notes"
              rows={3}
              value={form.resolutionNotes}
              onChange={handleChange('resolutionNotes')}
              placeholder="Document the root cause and steps taken to resolve this ticket..."
              className="input-field resize-y"
              maxLength={3000}
            />
          </div>
        )}

        <div className="flex items-center justify-end gap-2.5 border-t border-slate-200/80 pt-4 dark:border-slate-800/80">
          <button type="button" onClick={onClose} disabled={submitting} className="btn-secondary">
            Cancel
          </button>
          <button type="submit" disabled={submitting} className="btn-primary">
            {submitting
              ? isEditing
                ? 'Saving...'
                : 'Creating...'
              : isEditing
                ? 'Save changes'
                : 'Create ticket'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
