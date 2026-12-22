const Notification = require('../models/Notification');
const { emitToUser } = require('../socket');

class NotificationService {
  /**
   * Create an in-app notification and emit real-time socket event
   */
  async createNotification({
    recipient,
    sender = null,
    complaint = null,
    type = 'general',
    title,
    message,
    link = ''
  }) {
    if (!recipient) return null;
    try {
      const notification = await Notification.create({
        recipient,
        sender,
        complaint,
        type,
        title,
        message,
        link,
        isRead: false
      });

      // Dispatch real-time websocket event
      try {
        emitToUser(recipient, 'new_notification', {
          _id: notification._id,
          title: notification.title,
          message: notification.message,
          type: notification.type,
          link: notification.link,
          createdAt: notification.createdAt,
          isRead: false
        });
      } catch (sockErr) {
        // Soft error if socket is not connected
      }

      return notification;
    } catch (err) {
      console.error('[NotificationService] Error creating notification:', err.message);
      return null;
    }
  }

  /**
   * Get paginated notifications for user
   */
  async getUserNotifications(userId, limit = 20) {
    return await Notification.find({ recipient: userId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('complaint', 'complaintId title status category');
  }

  /**
   * Get unread notification count
   */
  async getUnreadCount(userId) {
    return await Notification.countDocuments({
      recipient: userId,
      isRead: false
    });
  }

  /**
   * Mark a notification as read
   */
  async markAsRead(notificationId, userId) {
    return await Notification.findOneAndUpdate(
      { _id: notificationId, recipient: userId },
      { isRead: true },
      { new: true }
    );
  }

  /**
   * Mark all notifications as read for a user
   */
  async markAllAsRead(userId) {
    return await Notification.updateMany(
      { recipient: userId, isRead: false },
      { isRead: true }
    );
  }
}

module.exports = new NotificationService();
