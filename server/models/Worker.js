const mongoose = require('mongoose');

const workerSchema = new mongoose.Schema(
  {
    workerId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
      index: true
    },
    workerNumber: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      index: true
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      required: true
    },
    specialization: {
      type: String,
      required: [true, 'Specialization is required'],
      trim: true
    },
    contactNumber: {
      type: String,
      trim: true,
      default: ''
    },
    workingZone: {
      type: String,
      required: [true, 'Working zone is required'],
      trim: true,
      default: 'Ludhiana'
    },
    availabilityStatus: {
      type: String,
      enum: {
        values: ['AVAILABLE', 'ON SITE', 'ON LEAVE'],
        message: '{VALUE} is not a valid worker availability status'
      },
      default: 'AVAILABLE',
      index: true
    },
    currentAssignment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Complaint',
      default: null
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true
    },
    joiningDate: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
  }
);

// Virtual alias to provide 'name' compatibility (displays 'Worker 1', 'Worker 2', etc.)
workerSchema.virtual('name').get(function () {
  return this.workerNumber;
});

// Helper static to get next available worker number and workerId
workerSchema.statics.getNextWorkerDetails = async function () {
  const count = await this.countDocuments();
  const nextNumber = count + 1;
  return {
    workerNumber: `Worker ${nextNumber}`,
    workerId: `WRK-${String(nextNumber).padStart(3, '0')}`
  };
};

const Worker = mongoose.model('Worker', workerSchema);
module.exports = Worker;
