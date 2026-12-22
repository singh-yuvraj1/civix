const User = require('../models/User');

class UserService {
  /**
   * Get user profile by ID
   */
  async getProfile(userId) {
    const user = await User.findById(userId);
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }
    return user.toJSON();
  }

  /**
   * Update allowed profile fields (name, phone, city, address)
   * Prevents role and isActive tampering
   */
  async updateProfile(userId, updateData) {
    const { name, phone, city, address } = updateData;

    const user = await User.findById(userId);
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    if (name !== undefined) user.name = name;
    if (phone !== undefined) user.phone = phone;
    if (city !== undefined) user.city = city;
    if (address !== undefined) user.address = address;

    await user.save();
    return user.toJSON();
  }

  /**
   * Admin: List users with filters and pagination
   */
  async getAllUsers(filters = {}) {
    const query = {};
    if (filters.role) query.role = filters.role;
    if (filters.city) query.city = new RegExp(filters.city, 'i');
    if (filters.search) {
      query.$or = [
        { name: new RegExp(filters.search, 'i') },
        { email: new RegExp(filters.search, 'i') },
        { phone: new RegExp(filters.search, 'i') }
      ];
    }

    const users = await User.find(query).sort({ createdAt: -1 });
    return users.map((u) => u.toJSON());
  }

  /**
   * Admin: Update user activation status
   */
  async updateUserStatus(userId, isActive, currentAdminId) {
    if (userId.toString() === currentAdminId.toString()) {
      const error = new Error('Cannot change activation status of your own admin account');
      error.statusCode = 400;
      throw error;
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { isActive },
      { new: true, runValidators: true }
    );

    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    return user.toJSON();
  }

  /**
   * Admin: Promote or change user role
   */
  async updateUserRole(userId, newRole, currentAdminId) {
    if (userId.toString() === currentAdminId.toString()) {
      const error = new Error('Cannot change role of your own admin account');
      error.statusCode = 400;
      throw error;
    }

    const user = await User.findByIdAndUpdate(
      userId,
      { role: newRole },
      { new: true, runValidators: true }
    );

    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    return user.toJSON();
  }
}

module.exports = new UserService();
