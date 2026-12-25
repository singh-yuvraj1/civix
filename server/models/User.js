const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide your full name'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name cannot exceed 80 characters']
    },
    email: {
      type: String,
      required: [true, 'Please provide an email address'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        'Please provide a valid email address'
      ]
    },
    phone: {
      type: String,
      required: function () {
        return this.authProvider === 'local';
      },
      trim: true,
      default: '',
      validate: {
        validator: function (v) {
          if (!v) return this.authProvider !== 'local';
          return /^[0-9+\s\-()]{7,20}$/.test(v);
        },
        message: 'Please provide a valid phone number'
      }
    },
    password: {
      type: String,
      required: function () {
        return this.authProvider === 'local';
      },
      minlength: [6, 'Password must be at least 6 characters'],
      select: false
    },
    authProvider: {
      type: String,
      enum: ['local', 'google'],
      default: 'local'
    },
    googleId: {
      type: String,
      sparse: true,
      unique: true
    },
    avatar: {
      type: String,
      default: null
    },
    role: {
      type: String,
      enum: {
        values: [
          'SUPER_ADMIN',
          'GOVERNMENT_OFFICER',
          'FIELD_WORKER',
          'CITIZEN',
          // Aliases for backwards compatibility
          'admin',
          'department',
          'field_worker',
          'citizen'
        ],
        message: '{VALUE} is not a valid CIVIX role'
      },
      default: 'CITIZEN'
    },
    mustChangePassword: {
      type: Boolean,
      default: false
    },
    city: {
      type: String,
      required: [true, 'Please specify your city'],
      trim: true,
      default: 'Ludhiana'
    },
    address: {
      type: String,
      required: function () {
        return this.authProvider === 'local';
      },
      trim: true,
      default: '',
      maxlength: [200, 'Address cannot exceed 200 characters']
    },
    isActive: {
      type: Boolean,
      default: true
    },
    // Worker specific fields
    employeeId: {
      type: String,
      sparse: true,
      unique: true,
      trim: true,
      uppercase: true
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Department',
      default: null
    },
    specialization: {
      type: String,
      trim: true,
      default: null
    },
    assignedCity: {
      type: String,
      trim: true,
      default: 'Ludhiana'
    },
    workingArea: {
      type: String,
      trim: true,
      default: 'Model Town'
    },
    availabilityStatus: {
      type: String,
      enum: {
        values: ['Available', 'On Assignment', 'On Leave'],
        message: '{VALUE} is not a valid worker status'
      },
      default: 'Available'
    },
    joiningDate: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

// Indexes
userSchema.index({ role: 1, city: 1 });
userSchema.index({ role: 1, department: 1, availabilityStatus: 1 });
userSchema.index({ isActive: 1 });

// Password hashing pre-save hook
userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) {
    return next();
  }

  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function (enteredPassword) {
  if (!this.password) return false;
  return await bcrypt.compare(enteredPassword, this.password);
};

// Safe JSON serialization (strip password)
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.__v;
  return obj;
};

const User = mongoose.model('User', userSchema);
module.exports = User;
