const userService = require('../services/userService');
const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/apiResponse');

const getUsers = asyncHandler(async (req, res) => {
  const users = await userService.listUsers({ role: req.query.role });

  return sendResponse(res, {
    statusCode: 200,
    message: 'Users retrieved successfully.',
    data: { users },
  });
});

module.exports = { getUsers };
