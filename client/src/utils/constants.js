export const TICKET_CATEGORIES = [
  'Hardware',
  'Software',
  'Network',
  'Cloud',
  'Security',
  'Other',
];

export const TICKET_PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];

export const TICKET_STATUSES = ['Open', 'In Progress', 'Resolved', 'Closed'];

export const STATUS_COLORS = {
  Open: '#3b82f6',
  'In Progress': '#f59e0b',
  Resolved: '#10b981',
  Closed: '#64748b',
};

export const PRIORITY_COLORS = {
  Low: '#64748b',
  Medium: '#3b82f6',
  High: '#f97316',
  Critical: '#ef4444',
};

export const ROLES = {
  ADMIN: 'admin',
  EMPLOYEE: 'employee',
};

export const ROLE_LABELS = {
  admin: 'Administrator',
  employee: 'Employee',
};
