const ticketService = require('../services/ticketService');
const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/apiResponse');

const createTicket = asyncHandler(async (req, res) => {
  const ticket = await ticketService.createTicket(req.body, req.user);

  return sendResponse(res, {
    statusCode: 201,
    message: 'Ticket created successfully.',
    data: { ticket },
  });
});

const listTickets = asyncHandler(async (req, res) => {
  const { tickets, pagination } = await ticketService.listTickets(req.query, req.user);

  return sendResponse(res, {
    statusCode: 200,
    message: 'Tickets retrieved successfully.',
    data: { tickets },
    meta: { pagination },
  });
});

const getTicketById = asyncHandler(async (req, res) => {
  const ticket = await ticketService.getTicketById(req.params.id, req.user);

  return sendResponse(res, {
    statusCode: 200,
    message: 'Ticket retrieved successfully.',
    data: { ticket },
  });
});

const updateTicket = asyncHandler(async (req, res) => {
  const ticket = await ticketService.updateTicket(req.params.id, req.body, req.user);

  return sendResponse(res, {
    statusCode: 200,
    message: 'Ticket updated successfully.',
    data: { ticket },
  });
});

const deleteTicket = asyncHandler(async (req, res) => {
  const deleted = await ticketService.deleteTicket(req.params.id, req.user);

  return sendResponse(res, {
    statusCode: 200,
    message: `Ticket ${deleted.ticketNumber} deleted successfully.`,
    data: deleted,
  });
});

const addComment = asyncHandler(async (req, res) => {
  const ticket = await ticketService.addComment(req.params.id, req.body.body, req.user);

  return sendResponse(res, {
    statusCode: 201,
    message: 'Comment added successfully.',
    data: { ticket },
  });
});

const assignTicket = asyncHandler(async (req, res) => {
  const ticket = await ticketService.assignTicket(
    req.params.id,
    req.body.assignedTo,
    req.user
  );

  return sendResponse(res, {
    statusCode: 200,
    message: req.body.assignedTo
      ? 'Ticket assigned successfully.'
      : 'Ticket unassigned successfully.',
    data: { ticket },
  });
});

const updateStatus = asyncHandler(async (req, res) => {
  const ticket = await ticketService.updateTicketStatus(
    req.params.id,
    {
      status: req.body.status,
      resolutionNotes: req.body.resolutionNotes,
    },
    req.user
  );

  return sendResponse(res, {
    statusCode: 200,
    message: 'Ticket status updated successfully.',
    data: { ticket },
  });
});

module.exports = {
  createTicket,
  listTickets,
  getTicketById,
  updateTicket,
  deleteTicket,
  addComment,
  assignTicket,
  updateStatus,
};
