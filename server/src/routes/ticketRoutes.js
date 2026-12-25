const express = require('express');
const ticketController = require('../controllers/ticketController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { validateRequest } = require('../middleware/validationMiddleware');
const { ROLES } = require('../utils/constants');
const {
  ticketIdParamValidator,
  createTicketValidator,
  updateTicketValidator,
  assignTicketValidator,
  updateStatusValidator,
  addCommentValidator,
  listTicketsQueryValidator,
} = require('../validators/ticketValidators');

const router = express.Router();

router.use(protect);

router
  .route('/')
  .post(createTicketValidator, validateRequest, ticketController.createTicket)
  .get(listTicketsQueryValidator, validateRequest, ticketController.listTickets);

router
  .route('/:id')
  .get(ticketIdParamValidator, validateRequest, ticketController.getTicketById)
  .patch(updateTicketValidator, validateRequest, ticketController.updateTicket)
  .delete(
    authorize(ROLES.ADMIN),
    ticketIdParamValidator,
    validateRequest,
    ticketController.deleteTicket
  );

router.post(
  '/:id/comments',
  addCommentValidator,
  validateRequest,
  ticketController.addComment
);

router.patch(
  '/:id/assign',
  authorize(ROLES.ADMIN),
  assignTicketValidator,
  validateRequest,
  ticketController.assignTicket
);

router.patch(
  '/:id/status',
  authorize(ROLES.ADMIN),
  updateStatusValidator,
  validateRequest,
  ticketController.updateStatus
);

module.exports = router;
