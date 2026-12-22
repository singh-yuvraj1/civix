const mongoose = require('mongoose');

// Auto-generate reference ID helper
const generateComplaintReferenceId = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let rand = '';
  for (let i = 0; i < 5; i++) {
    rand += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `CVX-${new Date().getFullYear()}-${rand}`;
};

const statusHistorySchema = new mongoose.Schema(
  {
    previousStatus: { type: String, default: null },
    newStatus: { type: String, required: true },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    updatedByName: { type: String, default: 'System' },
    updatedByRole: { type: String, default: 'system' },
    remarks: { type: String, default: '' },
    timestamp: { type: Date, default: Date.now }
  },
  { _id: true }
);

const internalNoteSchema = new mongoose.Schema(
  {
    note: { type: String, required: true, trim: true },
    addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    addedByName: { type: String, required: true },
    addedByRole: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
  },
  { _id: true }
);

const complaintSchema = new mongoose.Schema(
  {
    complaintId: {
      type: String,
      unique: true,
      index: true,
      default: generateComplaintReferenceId
    },
    title: {
      type: String,
      required: [true, 'Complaint title is required'],
      trim: true,
      minlength: [3, 'Title must be at least 3 characters'],
      maxlength: [140, 'Title cannot exceed 140 characters']
    },
    description: {
      type: String,
      required: [true, 'Complaint description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [4000, 'Description cannot exceed 4000 characters']
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: [
          'Road Damage & Potholes',
          'Garbage Collection & Sanitation',
          'Water Leakage & Supply',
          'Streetlight & Electrical Issues',
          'Drainage & Sewage Problems',
          'Public Infrastructure Damage',
          'Other Civic Issues',
          // Shorthand names
          'Road Damage',
          'Garbage Collection',
          'Water Leakage',
          'Streetlight Problems',
          'Drainage Issues',
          'Public Infrastructure',
          'Other',
          'Roads',
          'Waste Management',
          'Water Supply',
          'Electricity',
          'Drainage'
        ],
        message: '{VALUE} is not a supported category'
      }
    },
    images: [
      {
        type: String,
        trim: true
      }
    ],
    // Primary single image for backward compatibility
    image: {
      type: String,
      default: null
    },
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
        required: true
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
        default: [75.8573, 30.9010] // Default Ludhiana coordinates
      }
    },
    address: {
      type: String,
      required: [true, 'Incident address is required'],
      trim: true
    },
    landmark: {
      type: String,
      trim: true,
      default: ''
    },
    city: {
      type: String,
      required: [true, 'City is required'],
      trim: true,
      default: 'Ludhiana'
    },
    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    citizenId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    assignedDepartment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      default: null
    },
    assignedWorker: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Worker',
      default: null
    },
    submittedAt: {
      type: Date,
      default: Date.now
    },
    resolvedAt: {
      type: Date,
      default: null
    },
    status: {
      type: String,
      enum: {
        values: [
          'Submitted',
          'Under Review',
          'Assigned',
          'In Progress',
          'Resolved',
          'Rejected',
          'Reopened',
          // Legacy mappings
          'pending',
          'in_progress',
          'resolved',
          'rejected'
        ],
        message: '{VALUE} is not a valid status'
      },
      default: 'Submitted'
    },
    priority: {
      type: String,
      enum: {
        values: ['Low', 'Medium', 'High', 'Critical', 'low', 'medium', 'high', 'urgent'],
        message: '{VALUE} is not a valid priority level'
      },
      default: 'Medium'
    },
    upvotes: {
      type: Number,
      default: 0,
      min: 0
    },
    upvoters: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }
    ],
    resolutionImages: [
      {
        type: String,
        trim: true
      }
    ],
    resolutionNotes: {
      type: String,
      default: '',
      trim: true
    },
    rejectionReason: {
      type: String,
      default: '',
      trim: true
    },
    reopenReason: {
      type: String,
      default: '',
      trim: true
    },
    internalNotes: [internalNoteSchema],
    statusHistory: [statusHistorySchema],
    slaDeadline: {
      type: Date,
      index: true
    },
    isEscalated: {
      type: Boolean,
      default: false,
      index: true
    },
    escalationHistory: [
      {
        escalatedAt: { type: Date, default: Date.now },
        reason: { type: String, default: 'SLA Breached' },
        previousPriority: { type: String },
        newPriority: { type: String }
      }
    ]
  },
  {
    timestamps: true
  }
);

// Helper to calculate SLA deadline based on priority
const calculateSlaDeadline = (priority, fromDate = new Date()) => {
  const normalized = (priority || 'medium').toLowerCase();
  const date = new Date(fromDate);
  if (normalized === 'critical' || normalized === 'urgent') {
    date.setHours(date.getHours() + 24);
  } else if (normalized === 'high') {
    date.setHours(date.getHours() + 48);
  } else if (normalized === 'medium') {
    date.setDate(date.getDate() + 5);
  } else {
    // low or default
    date.setDate(date.getDate() + 7);
  }
  return date;
};

// GeoJSON Spatial 2dsphere index for duplicate detection & distance queries
complaintSchema.index({ location: '2dsphere' });

// Compound and search indexes
complaintSchema.index({ status: 1, city: 1 });
complaintSchema.index({ reportedBy: 1, createdAt: -1 });
complaintSchema.index({ assignedDepartment: 1, status: 1 });
complaintSchema.index({ assignedWorker: 1, status: 1 });
complaintSchema.index({ category: 1, createdAt: -1 });
complaintSchema.index({ upvotes: -1 });
complaintSchema.index({ createdAt: -1 });
complaintSchema.index({ slaDeadline: 1, status: 1, isEscalated: 1 });

// Virtual for evidenceImages
complaintSchema.virtual('evidenceImages').get(function () {
  return this.images || [];
});

// Ensure unique reference ID and initial status history on creation
complaintSchema.pre('save', function (next) {
  if (!this.complaintId) {
    this.complaintId = generateComplaintReferenceId();
  }
  if (!this.citizenId && this.reportedBy) {
    this.citizenId = this.reportedBy;
  }
  if (!this.slaDeadline) {
    this.slaDeadline = calculateSlaDeadline(this.priority, this.createdAt || new Date());
  }
  // Synchronize legacy image field if images array provided
  if (this.images && this.images.length > 0 && !this.image) {
    this.image = this.images[0];
  }
  next();
});

complaintSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.__v;
  return obj;
};

const Complaint = mongoose.model('Complaint', complaintSchema);
module.exports = Complaint;
