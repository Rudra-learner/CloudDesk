const Ticket = require('../models/Ticket');
const User = require('../models/User');
const ApiError = require('../utils/apiError');
const { ROLES, ALLOWED_SORT_FIELDS } = require('../utils/constants');
const { escapeRegex } = require('../utils/tokenUtils');

const TICKET_POPULATE = [
  { path: 'createdBy', select: 'name email role' },
  { path: 'assignedTo', select: 'name email role' },
  { path: 'comments.author', select: 'name email role' },
  { path: 'activityHistory.performedBy', select: 'name email role' },
];

function isAdmin(user) {
  return user.role === ROLES.ADMIN;
}

function assertTicketAccess(ticket, user) {
  if (isAdmin(user)) return;

  const ownerId = ticket.createdBy?._id?.toString() || ticket.createdBy?.toString();
  if (!ownerId || ownerId !== user._id.toString()) {
    throw new ApiError(403, 'You do not have permission to access this ticket.');
  }
}

async function findPopulatedTicketById(id) {
  const ticket = await Ticket.findById(id).populate(TICKET_POPULATE);
  if (!ticket) {
    throw new ApiError(404, 'Ticket not found.');
  }
  return ticket;
}

async function createTicket({ title, description, category, priority }, user) {
  const ticket = await Ticket.create({
    title,
    description,
    category,
    priority: priority || 'Medium',
    status: 'Open',
    createdBy: user._id,
    activityHistory: [
      {
        action: 'created',
        description: `Ticket created by ${user.name}`,
        performedBy: user._id,
      },
    ],
  });

  return findPopulatedTicketById(ticket._id);
}

async function listTickets(queryParams, user) {
  const {
    search = '',
    status = '',
    priority = '',
    category = '',
    assignedTo = '',
    sortBy = 'createdAt',
    sortOrder = 'desc',
    page = 1,
    limit = 10,
  } = queryParams;

  const filter = {};

  // Employees can only list their own tickets
  if (!isAdmin(user)) {
    filter.createdBy = user._id;
  }

  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (category) filter.category = category;

  if (isAdmin(user) && assignedTo) {
    if (assignedTo === 'unassigned') {
      filter.assignedTo = null;
    } else if (/^[a-f\d]{24}$/i.test(assignedTo)) {
      filter.assignedTo = assignedTo;
    }
  }

  if (search && search.trim()) {
    const safeRegex = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [
      { ticketNumber: safeRegex },
      { title: safeRegex },
      { description: safeRegex },
    ];
  }

  const sortField = ALLOWED_SORT_FIELDS[sortBy] || 'createdAt';
  const sortDirection = sortOrder === 'asc' ? 1 : -1;
  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 10));
  const skip = (pageNum - 1) * limitNum;

  const [tickets, total] = await Promise.all([
    Ticket.find(filter)
      .populate('createdBy', 'name email role')
      .populate('assignedTo', 'name email role')
      .sort({ [sortField]: sortDirection })
      .skip(skip)
      .limit(limitNum)
      .lean(),
    Ticket.countDocuments(filter),
  ]);

  // Normalize id field for lean documents
  const normalizedTickets = tickets.map((t) => ({
    ...t,
    id: t._id,
    commentsCount: Array.isArray(t.comments) ? t.comments.length : 0,
  }));

  return {
    tickets: normalizedTickets,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
      hasNextPage: pageNum * limitNum < total,
      hasPrevPage: pageNum > 1,
    },
  };
}

async function getTicketById(ticketId, user) {
  const ticket = await findPopulatedTicketById(ticketId);
  assertTicketAccess(ticket, user);
  return ticket;
}

async function updateTicket(ticketId, updates, user) {
  const ticket = await Ticket.findById(ticketId);
  if (!ticket) {
    throw new ApiError(404, 'Ticket not found.');
  }

  assertTicketAccess(ticket, user);

  const changes = [];

  if (!isAdmin(user)) {
    // Employees may only edit title/description/category on non-closed/non-resolved tickets
    if (['Resolved', 'Closed'].includes(ticket.status)) {
      throw new ApiError(
        403,
        'Resolved or closed tickets can no longer be edited by employees.'
      );
    }

    const forbiddenAttempt = ['status', 'priority', 'assignedTo', 'resolutionNotes'].some(
      (field) => updates[field] !== undefined
    );
    if (forbiddenAttempt) {
      throw new ApiError(
        403,
        'Only administrators can change ticket status, priority, assignment, or resolution notes.'
      );
    }
  }

  const editableBasicFields = ['title', 'description', 'category'];
  for (const field of editableBasicFields) {
    if (updates[field] !== undefined && updates[field] !== ticket[field]) {
      const previous = ticket[field];
      ticket[field] = updates[field];
      if (field === 'category') {
        changes.push(`changed category from ${previous} to ${updates[field]}`);
      } else {
        changes.push(`updated ${field}`);
      }
    }
  }

  if (isAdmin(user)) {
    if (updates.priority !== undefined && updates.priority !== ticket.priority) {
      changes.push(`changed priority from ${ticket.priority} to ${updates.priority}`);
      ticket.priority = updates.priority;
    }

    if (updates.status !== undefined && updates.status !== ticket.status) {
      changes.push(`changed status from ${ticket.status} to ${updates.status}`);
      ticket.status = updates.status;
    }

    if (
      updates.resolutionNotes !== undefined &&
      updates.resolutionNotes !== ticket.resolutionNotes
    ) {
      ticket.resolutionNotes = updates.resolutionNotes;
      changes.push('updated resolution notes');
    }

    if (updates.assignedTo !== undefined) {
      const nextAssignee = updates.assignedTo === '' ? null : updates.assignedTo;
      const currentAssignee = ticket.assignedTo ? ticket.assignedTo.toString() : null;

      if (nextAssignee !== currentAssignee) {
        if (nextAssignee === null) {
          ticket.assignedTo = null;
          changes.push('unassigned ticket');
        } else {
          const assignee = await User.findById(nextAssignee).select('name email role');
          if (!assignee) {
            throw new ApiError(404, 'Assigned user not found.');
          }
          ticket.assignedTo = assignee._id;
          changes.push(`assigned ticket to ${assignee.name}`);
        }
      }
    }
  }

  if (changes.length > 0) {
    ticket.activityHistory.push({
      action: 'updated',
      description: `${user.name} ${changes.join(', ')}`,
      performedBy: user._id,
    });
    await ticket.save();
  }

  return findPopulatedTicketById(ticket._id);
}

async function deleteTicket(ticketId, user) {
  if (!isAdmin(user)) {
    throw new ApiError(403, 'Only administrators can delete tickets.');
  }

  const ticket = await Ticket.findByIdAndDelete(ticketId);
  if (!ticket) {
    throw new ApiError(404, 'Ticket not found.');
  }

  return { id: ticket._id, ticketNumber: ticket.ticketNumber };
}

async function addComment(ticketId, body, user) {
  const ticket = await Ticket.findById(ticketId);
  if (!ticket) {
    throw new ApiError(404, 'Ticket not found.');
  }

  assertTicketAccess(ticket, user);

  ticket.comments.push({
    author: user._id,
    body,
  });

  ticket.activityHistory.push({
    action: 'commented',
    description: `${user.name} added a comment`,
    performedBy: user._id,
  });

  await ticket.save();
  return findPopulatedTicketById(ticket._id);
}

async function assignTicket(ticketId, assignedTo, adminUser) {
  if (!isAdmin(adminUser)) {
    throw new ApiError(403, 'Only administrators can assign tickets.');
  }

  const ticket = await Ticket.findById(ticketId);
  if (!ticket) {
    throw new ApiError(404, 'Ticket not found.');
  }

  const nextAssigneeId = assignedTo === '' ? null : assignedTo;
  const currentAssigneeId = ticket.assignedTo ? ticket.assignedTo.toString() : null;

  // Skip no-op updates to keep the activity audit trail clean
  if (nextAssigneeId === currentAssigneeId) {
    return findPopulatedTicketById(ticket._id);
  }

  if (nextAssigneeId === null) {
    ticket.assignedTo = null;
    ticket.activityHistory.push({
      action: 'unassigned',
      description: `${adminUser.name} unassigned this ticket`,
      performedBy: adminUser._id,
    });
  } else {
    const assignee = await User.findById(nextAssigneeId).select('name email role');
    if (!assignee) {
      throw new ApiError(404, 'Target user for assignment was not found.');
    }

    ticket.assignedTo = assignee._id;
    ticket.activityHistory.push({
      action: 'assigned',
      description: `${adminUser.name} assigned this ticket to ${assignee.name}`,
      performedBy: adminUser._id,
      meta: { assignedTo: assignee._id, assignedToName: assignee.name },
    });
  }

  await ticket.save();
  return findPopulatedTicketById(ticket._id);
}

async function updateTicketStatus(ticketId, { status, resolutionNotes }, adminUser) {
  if (!isAdmin(adminUser)) {
    throw new ApiError(403, 'Only administrators can update ticket status.');
  }

  const ticket = await Ticket.findById(ticketId);
  if (!ticket) {
    throw new ApiError(404, 'Ticket not found.');
  }

  const previousStatus = ticket.status;
  const statusChanged = previousStatus !== status;
  const notesChanged =
    resolutionNotes !== undefined && resolutionNotes !== ticket.resolutionNotes;

  if (!statusChanged && !notesChanged) {
    return findPopulatedTicketById(ticket._id);
  }

  if (statusChanged) {
    ticket.status = status;
  }
  if (notesChanged) {
    ticket.resolutionNotes = resolutionNotes;
  }

  if (statusChanged) {
    ticket.activityHistory.push({
      action: 'status_changed',
      description: `${adminUser.name} changed status from ${previousStatus} to ${status}`,
      performedBy: adminUser._id,
      meta: { from: previousStatus, to: status },
    });
  } else {
    ticket.activityHistory.push({
      action: 'updated',
      description: `${adminUser.name} updated resolution notes`,
      performedBy: adminUser._id,
    });
  }

  await ticket.save();
  return findPopulatedTicketById(ticket._id);
}

module.exports = {
  createTicket,
  listTickets,
  getTicketById,
  updateTicket,
  deleteTicket,
  addComment,
  assignTicket,
  updateTicketStatus,
};
