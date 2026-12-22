const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Notification recipient is required'],
      index: true
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null
    },
    complaint: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Complaint',
      default: null,
      index: true
    },
    type: {
      type: String,
      enum: [
        'complaint_submitted',
        'complaint_under_review',
        'complaint_assigned',
        'worker_assigned',
        'task_in_progress',
        'status_changed',
        'complaint_resolved',
        'complaint_rejected',
        'complaint_reopened',
        'complaint_upvoted',
        'internal_note',
        'general'
      ],
      default: 'general'
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    message: {
      type: String,
      required: true,
      trim: true
    },
    link: {
      type: String,
      default: ''
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true
    }
  },
  {
    timestamps: true
  }
);

notificationSchema.virtual('userId').get(function () {
  return this.recipient;
});

notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });

notificationSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.__v;
  return obj;
};

const Notification = mongoose.model('Notification', notificationSchema);
module.exports = Notification;
