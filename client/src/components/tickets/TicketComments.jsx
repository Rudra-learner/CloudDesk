import { useState } from 'react';
import { MessageSquare, Send } from 'lucide-react';
import { Avatar } from '../common/Avatar';
import { formatDateTime } from '../../utils/formatters';
import { ROLE_LABELS } from '../../utils/constants';

export function TicketComments({ comments = [], onAddComment, submitting = false }) {
  const [body, setBody] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!body.trim()) {
      setError('Please enter a comment before posting.');
      return;
    }
    setError('');
    const success = await onAddComment(body.trim());
    if (success) {
      setBody('');
    }
  };

  return (
    <div className="surface-card p-6">
      <div className="mb-4 flex items-center gap-2">
        <MessageSquare className="h-4 w-4 text-blue-500" />
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
          Comments ({comments.length})
        </h2>
      </div>

      {comments.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-200 bg-slate-50/50 px-4 py-6 text-center text-xs text-slate-500 dark:border-slate-700/80 dark:bg-slate-900/30 dark:text-slate-400">
          No comments yet. Start the conversation below.
        </p>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <div
              key={comment._id}
              className="flex gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-4 dark:border-slate-800/80 dark:bg-slate-900/40"
            >
              <Avatar
                name={comment.author?.name}
                role={comment.author?.role}
                size="sm"
                className="mt-0.5"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-slate-900 dark:text-white">
                    {comment.author?.name || 'Unknown User'}
                  </span>
                  <span className="rounded-md bg-slate-200/70 px-1.5 py-0.5 text-[10px] font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    {ROLE_LABELS[comment.author?.role] || 'User'}
                  </span>
                  <span className="text-[11px] text-slate-400 dark:text-slate-500">
                    {formatDateTime(comment.createdAt)}
                  </span>
                </div>
                <p className="mt-1.5 whitespace-pre-wrap text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {comment.body}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-2.5">
        <label htmlFor="new-comment" className="sr-only">
          Add a comment
        </label>
        <textarea
          id="new-comment"
          rows={3}
          value={body}
          onChange={(e) => {
            setBody(e.target.value);
            if (error) setError('');
          }}
          placeholder="Add an update, question, or diagnostic note..."
          className="input-field resize-y"
          maxLength={2000}
        />
        {error && <p className="text-xs text-rose-500">{error}</p>}
        <div className="flex justify-end">
          <button type="submit" disabled={submitting} className="btn-primary px-4 py-2 text-xs">
            <Send className="h-3.5 w-3.5" />
            {submitting ? 'Posting...' : 'Post comment'}
          </button>
        </div>
      </form>
    </div>
  );
}
