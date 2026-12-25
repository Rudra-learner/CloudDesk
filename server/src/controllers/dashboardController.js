const dashboardService = require('../services/dashboardService');
const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/apiResponse');

const getStats = asyncHandler(async (req, res) => {
  const stats = await dashboardService.getDashboardStats(req.user);

  return sendResponse(res, {
    statusCode: 200,
    message: 'Dashboard statistics retrieved successfully.',
    data: stats,
  });
});

module.exports = { getStats };
