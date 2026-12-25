const User = require('../models/User');
const ApiError = require('../utils/apiError');
const { ROLES } = require('../utils/constants');
const { signToken } = require('../utils/tokenUtils');

async function registerUser({ name, email, password }) {
  const normalizedEmail = email.toLowerCase().trim();
  const existing = await User.findOne({ email: normalizedEmail });

  if (existing) {
    throw new ApiError(409, 'An account with this email address already exists.');
  }

  // Public registration strictly assigns the employee role — never trusts client role input.
  const user = await User.create({
    name: name.trim(),
    email: normalizedEmail,
    password,
    role: ROLES.EMPLOYEE,
  });

  const token = signToken(user);
  return { user: user.toJSON(), token };
}

async function loginUser({ email, password }) {
  const normalizedEmail = email.toLowerCase().trim();
  const user = await User.findOne({ email: normalizedEmail }).select('+password');

  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  const token = signToken(user);
  return { user: user.toJSON(), token };
}

async function updateProfile(userId, { name }) {
  const user = await User.findByIdAndUpdate(
    userId,
    { name: name.trim() },
    { new: true, runValidators: true }
  );

  if (!user) {
    throw new ApiError(404, 'User account not found.');
  }

  return user.toJSON();
}

async function changePassword(userId, { currentPassword, newPassword }) {
  const user = await User.findById(userId).select('+password');

  if (!user) {
    throw new ApiError(404, 'User account not found.');
  }

  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new ApiError(400, 'Current password is incorrect.');
  }

  user.password = newPassword;
  await user.save();

  return { message: 'Password updated successfully.' };
}

module.exports = {
  registerUser,
  loginUser,
  updateProfile,
  changePassword,
};
