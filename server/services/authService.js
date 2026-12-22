const User = require('../models/User');
const { generateToken } = require('../utils/generateToken');

class AuthService {
  /**
   * Register a new citizen user.
   * STRICT SECURITY: Public registration is always restricted to 'citizen' role.
   */
  async register(userData) {
    const { name, email, phone, password, city, address } = userData;

    // Check if email already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      const error = new Error('An account with this email address already exists');
      error.statusCode = 409;
      throw error;
    }

    // Force role to CITIZEN regardless of any payload
    const user = await User.create({
      name,
      email: email.toLowerCase(),
      phone,
      password,
      role: 'CITIZEN',
      city,
      address,
      isActive: true
    });

    const token = generateToken({
      id: user._id,
      email: user.email,
      role: user.role
    });

    return {
      user: user.toJSON(),
      token
    };
  }

  /**
   * Authenticate user with email and password
   */
  async login(email, password) {
    // Explicitly select password
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    if (!user) {
      const error = new Error('Invalid email or password');
      error.statusCode = 401;
      throw error;
    }

    if (!user.isActive) {
      const error = new Error('Your account has been deactivated. Please contact support.');
      error.statusCode = 403;
      throw error;
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      const error = new Error('Invalid email or password');
      error.statusCode = 401;
      throw error;
    }

    const token = generateToken({
      id: user._id,
      email: user.email,
      role: user.role
    });

    return {
      user: user.toJSON(),
      token
    };
  }

  /**
   * Get authenticated user details
   */
  async getCurrentUser(userId) {
    const user = await User.findById(userId);
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    return user.toJSON();
  }

  /**
   * Update password (handles first login password change as well)
   */
  async changePassword(userId, currentPassword, newPassword) {
    const user = await User.findById(userId).select('+password');
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      const error = new Error('Current password is incorrect');
      error.statusCode = 400;
      throw error;
    }

    user.password = newPassword;
    user.mustChangePassword = false;
    await user.save();

    return user.toJSON();
  }
}

module.exports = new AuthService();
