const { validationResult } = require('express-validator');
const ApiError = require('../utils/apiError');

function validateRequest(req, _res, next) {
  const result = validationResult(req);

  if (result.isEmpty()) {
    return next();
  }

  const formattedErrors = result.array({ onlyFirstError: true }).map((err) => ({
    field: err.path || err.param,
    message: err.msg,
  }));

  const primaryMessage = formattedErrors[0]?.message || 'Validation failed.';
  return next(new ApiError(400, primaryMessage, formattedErrors));
}

module.exports = { validateRequest };
