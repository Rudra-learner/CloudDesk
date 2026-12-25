const ROLES = Object.freeze({
  EMPLOYEE: 'employee',
  ADMIN: 'admin',
});

const ROLE_VALUES = Object.freeze(Object.values(ROLES));

const TICKET_CATEGORIES = Object.freeze([
  'Hardware',
  'Software',
  'Network',
  'Cloud',
  'Security',
  'Other',
]);

const TICKET_PRIORITIES = Object.freeze(['Low', 'Medium', 'High', 'Critical']);

const TICKET_STATUSES = Object.freeze([
  'Open',
  'In Progress',
  'Resolved',
  'Closed',
]);

const ALLOWED_SORT_FIELDS = Object.freeze({
  createdAt: 'createdAt',
  updatedAt: 'updatedAt',
  priority: 'priority',
  status: 'status',
  ticketNumber: 'ticketNumber',
});

const PRIORITY_RANK = Object.freeze({
  Low: 1,
  Medium: 2,
  High: 3,
  Critical: 4,
});

module.exports = {
  ROLES,
  ROLE_VALUES,
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  ALLOWED_SORT_FIELDS,
  PRIORITY_RANK,
};
