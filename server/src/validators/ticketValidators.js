const { body, param, query } = require('express-validator');
const {
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  ALLOWED_SORT_FIELDS,
} = require('../utils/constants');

const ticketIdParamValidator = [
  param('id').isMongoId().withMessage('Invalid ticket ID format'),
];

const createTicketValidator = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Ticket title is required')
    .isLength({ min: 3, max: 160 })
    .withMessage('Title must be between 3 and 160 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Ticket description is required')
    .isLength({ min: 10, max: 5000 })
    .withMessage('Description must be between 10 and 5000 characters'),
  body('category')
    .trim()
    .notEmpty()
    .withMessage('Category is required')
    .isIn(TICKET_CATEGORIES)
    .withMessage(`Category must be one of: ${TICKET_CATEGORIES.join(', ')}`),
  body('priority')
    .optional()
    .isIn(TICKET_PRIORITIES)
    .withMessage(`Priority must be one of: ${TICKET_PRIORITIES.join(', ')}`),
];

const updateTicketValidator = [
  ...ticketIdParamValidator,
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 160 })
    .withMessage('Title must be between 3 and 160 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ min: 10, max: 5000 })
    .withMessage('Description must be between 10 and 5000 characters'),
  body('category')
    .optional()
    .isIn(TICKET_CATEGORIES)
    .withMessage(`Category must be one of: ${TICKET_CATEGORIES.join(', ')}`),
  body('priority')
    .optional()
    .isIn(TICKET_PRIORITIES)
    .withMessage(`Priority must be one of: ${TICKET_PRIORITIES.join(', ')}`),
  body('status')
    .optional()
    .isIn(TICKET_STATUSES)
    .withMessage(`Status must be one of: ${TICKET_STATUSES.join(', ')}`),
  body('resolutionNotes')
    .optional()
    .trim()
    .isLength({ max: 3000 })
    .withMessage('Resolution notes cannot exceed 3000 characters'),
  body('assignedTo')
    .optional({ nullable: true })
    .custom((value) => value === null || value === '' || /^[a-f\d]{24}$/i.test(value))
    .withMessage('Invalid assigned user ID format'),
];

const assignTicketValidator = [
  ...ticketIdParamValidator,
  body('assignedTo')
    .custom((value) => value === null || value === '' || /^[a-f\d]{24}$/i.test(value))
    .withMessage('assignedTo must be a valid user ID or null'),
];

const updateStatusValidator = [
  ...ticketIdParamValidator,
  body('status')
    .notEmpty()
    .withMessage('Status is required')
    .isIn(TICKET_STATUSES)
    .withMessage(`Status must be one of: ${TICKET_STATUSES.join(', ')}`),
  body('resolutionNotes')
    .optional()
    .trim()
    .isLength({ max: 3000 })
    .withMessage('Resolution notes cannot exceed 3000 characters'),
];

const addCommentValidator = [
  ...ticketIdParamValidator,
  body('body')
    .trim()
    .notEmpty()
    .withMessage('Comment text is required')
    .isLength({ min: 1, max: 2000 })
    .withMessage('Comment must be between 1 and 2000 characters'),
];

const listTicketsQueryValidator = [
  query('search').optional().trim().isLength({ max: 120 }),
  query('status')
    .optional()
    .custom((v) => v === '' || TICKET_STATUSES.includes(v))
    .withMessage('Invalid status filter'),
  query('priority')
    .optional()
    .custom((v) => v === '' || TICKET_PRIORITIES.includes(v))
    .withMessage('Invalid priority filter'),
  query('category')
    .optional()
    .custom((v) => v === '' || TICKET_CATEGORIES.includes(v))
    .withMessage('Invalid category filter'),
  query('sortBy')
    .optional()
    .isIn(Object.keys(ALLOWED_SORT_FIELDS))
    .withMessage('Invalid sort field'),
  query('sortOrder')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('sortOrder must be asc or desc'),
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be a positive integer').toInt(),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100')
    .toInt(),
];

module.exports = {
  ticketIdParamValidator,
  createTicketValidator,
  updateTicketValidator,
  assignTicketValidator,
  updateStatusValidator,
  addCommentValidator,
  listTicketsQueryValidator,
};
