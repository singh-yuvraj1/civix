const User = require('../models/User');
const { generateToken } = require('../utils/generateToken');
const { normalizeRole } = require('../utils/roleHelper');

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

    if (!user.password && user.authProvider && user.authProvider !== 'local') {
      const providerLabel = user.authProvider.charAt(0).toUpperCase() + user.authProvider.slice(1);
      const error = new Error(`This account uses ${providerLabel} Sign-In. Please continue with ${providerLabel}.`);
      error.statusCode = 401;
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

  /**
   * Authenticate or register a Citizen via verified OAuth profile.
   * STRICT SECURITY: Public OAuth is restricted strictly to Citizen accounts.
   */
  async loginWithOAuth(oauthProfile) {
    const { provider, providerId, name, email, avatar } = oauthProfile;
    if (provider !== 'google') {
      const error = new Error(`Unsupported OAuth provider: ${provider}`);
      error.statusCode = 400;
      throw error;
    }

    let user = await User.findOne({
      $or: [{ googleId: providerId }, { email: email.toLowerCase() }]
    });

    if (user) {
      if (!user.isActive) {
        const error = new Error('Your account has been deactivated. Please contact support.');
        error.statusCode = 403;
        throw error;
      }

      if (normalizeRole(user.role) !== 'citizen') {
        const error = new Error(
          'Staff and administrator accounts must sign in using their portal email and password.'
        );
        error.statusCode = 403;
        throw error;
      }

      let modified = false;
      if (!user.googleId) {
        user.googleId = providerId;
        modified = true;
      }
      if (!user.avatar && avatar) {
        user.avatar = avatar;
        modified = true;
      }
      if (modified) {
        await user.save();
      }
    } else {
      user = await User.create({
        name: (name || email.split('@')[0]).slice(0, 80),
        email: email.toLowerCase(),
        role: 'CITIZEN',
        authProvider: 'google',
        googleId: providerId,
        avatar: avatar || null,
        city: 'Ludhiana',
        isActive: true,
        mustChangePassword: false
      });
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
}

module.exports = new AuthService();
