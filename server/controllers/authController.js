const authService = require('../services/authService');
const { sendTokenCookie, clearTokenCookie } = require('../utils/generateToken');
const { successResponse } = require('../utils/responseHandler');

/**
 * @route   POST /api/auth/register
 * @desc    Register a new citizen account
 * @access  Public
 */
const register = async (req, res, next) => {
  try {
    const { user, token } = await authService.register(req.body);
    sendTokenCookie(res, token);
    return successResponse(
      res,
      201,
      'Registration successful. Welcome to CIVIX!',
      { user, token }
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate user & get token cookie
 * @access  Public
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const { user, token } = await authService.login(email, password);
    sendTokenCookie(res, token);
    return successResponse(
      res,
      200,
      `Welcome back, ${user.name}!`,
      { user, token }
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/auth/logout
 * @desc    Clear auth cookie & log out
 * @access  Private / Authenticated
 */
const logout = async (req, res) => {
  clearTokenCookie(res);
  return successResponse(res, 200, 'Logged out successfully');
};

/**
 * @route   GET /api/auth/me
 * @desc    Get currently authenticated user details
 * @access  Private / Authenticated
 */
const getCurrentUser = async (req, res, next) => {
  try {
    const user = await authService.getCurrentUser(req.user._id);
    return successResponse(res, 200, 'User profile retrieved successfully', user);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/auth/change-password
 * @desc    Change password (used for initial password change and profile password updates)
 * @access  Private / Authenticated
 */
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const updatedUser = await authService.changePassword(
      req.user._id,
      currentPassword,
      newPassword
    );
    return successResponse(res, 200, 'Password updated successfully', {
      ...updatedUser,
      user: updatedUser
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  logout,
  getCurrentUser,
  changePassword
};
