const authService = require('../services/authService');
const asyncHandler = require('../utils/asyncHandler');
const { sendResponse } = require('../utils/apiResponse');

const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const result = await authService.registerUser({ name, email, password });

  return sendResponse(res, {
    statusCode: 201,
    message: 'Account created successfully.',
    data: result,
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const result = await authService.loginUser({ email, password });

  return sendResponse(res, {
    statusCode: 200,
    message: 'Signed in successfully.',
    data: result,
  });
});

const getMe = asyncHandler(async (req, res) => {
  return sendResponse(res, {
    statusCode: 200,
    message: 'User profile fetched successfully.',
    data: { user: req.user.toJSON() },
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const user = await authService.updateProfile(req.user._id, {
    name: req.body.name,
  });

  return sendResponse(res, {
    statusCode: 200,
    message: 'Profile updated successfully.',
    data: { user },
  });
});

const changePassword = asyncHandler(async (req, res) => {
  const result = await authService.changePassword(req.user._id, {
    currentPassword: req.body.currentPassword,
    newPassword: req.body.newPassword,
  });

  return sendResponse(res, {
    statusCode: 200,
    message: result.message,
    data: null,
  });
});

module.exports = {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
};
