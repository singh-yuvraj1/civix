const userService = require('../services/userService');
const User = require('../models/User');
const Complaint = require('../models/Complaint');
const Department = require('../models/Department');
const Worker = require('../models/Worker');
const { successResponse, errorResponse } = require('../utils/responseHandler');
const {
  normalizeRole,
  WORKER_ROLES,
  CITIZEN_ROLES,
  ADMIN_ROLES,
  GOV_ROLES
} = require('../utils/roleHelper');

/**
 * @route   GET /api/users/profile
 * @desc    Get current user profile
 * @access  Private
 */
const getProfile = async (req, res, next) => {
  try {
    const profile = await userService.getProfile(req.user._id);
    return successResponse(res, 200, 'Profile retrieved', profile);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/users/profile
 * @desc    Update current user profile (name, phone, city, address)
 * @access  Private
 */
const updateProfile = async (req, res, next) => {
  try {
    const updated = await userService.updateProfile(req.user._id, req.body);
    return successResponse(res, 200, 'Profile updated successfully', updated);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/users
 * @desc    Admin: Get all users with filters
 * @access  Private (Admin only)
 */
const getAllUsers = async (req, res, next) => {
  try {
    const users = await userService.getAllUsers(req.query);
    return successResponse(res, 200, 'Users list retrieved', users);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/users/:id/status
 * @desc    Admin: Activate or deactivate user
 * @access  Private (Admin only)
 */
const updateUserStatus = async (req, res, next) => {
  try {
    const { isActive } = req.body;
    const updated = await userService.updateUserStatus(
      req.params.id,
      isActive,
      req.user._id
    );
    return successResponse(res, 200, 'User status updated', updated);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/users/:id/role
 * @desc    Admin: Change user role
 * @access  Private (Admin only)
 */
const updateUserRole = async (req, res, next) => {
  try {
    const { role } = req.body;
    const updated = await userService.updateUserRole(
      req.params.id,
      role,
      req.user._id
    );
    return successResponse(res, 200, 'User role updated', updated);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/users/staff
 * @desc    Admin: Create verified Department or Field Worker account
 * @access  Private (Admin only)
 */
const createStaffAccount = async (req, res, next) => {
  try {
    const {
      name,
      email,
      phone,
      password,
      role,
      city,
      address,
      departmentId,
      employeeId,
      specialization,
      workingArea
    } = req.body;

    const allowedRoles = ['department', 'field_worker', 'admin', 'SUPER_ADMIN', 'GOVERNMENT_OFFICER', 'FIELD_WORKER'];
    if (!allowedRoles.includes(role)) {
      return errorResponse(res, 400, `Role must be one of: ${allowedRoles.join(', ')}`);
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return errorResponse(res, 409, 'An account with this email already exists');
    }

    const newUser = await User.create({
      name,
      email: email.toLowerCase(),
      phone,
      password: password || 'CivixStaff@2026',
      role,
      city: city || 'Ludhiana',
      address: address || 'Municipal Administrative Office',
      department: departmentId || null,
      employeeId: employeeId ? employeeId.toUpperCase() : undefined,
      specialization: specialization || null,
      workingArea: workingArea || 'Model Town',
      availabilityStatus: 'Available',
      isActive: true
    });

    // If departmentId provided and user is field worker, add to department's assignedWorkers
    if (departmentId && WORKER_ROLES.includes(role)) {
      await Department.findByIdAndUpdate(departmentId, {
        $addToSet: { assignedWorkers: newUser._id }
      });
    }

    return successResponse(res, 201, `${role} account created successfully`, newUser);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/users/workers
 * @desc    Get active field workers list with filters (department, specialization, availability)
 * @access  Private (Admin, Department)
 */
const getWorkers = async (req, res, next) => {
  try {
    const { department, specialization, availabilityStatus, search } = req.query;
    const query = { role: { $in: WORKER_ROLES }, isActive: true };

    if (department && department !== 'all') {
      query.department = department;
    }
    if (specialization && specialization !== 'all') {
      query.specialization = specialization;
    }
    if (availabilityStatus && availabilityStatus !== 'all') {
      query.availabilityStatus = availabilityStatus;
    }
    if (search) {
      query.$or = [
        { name: new RegExp(search, 'i') },
        { employeeId: new RegExp(search, 'i') },
        { phone: new RegExp(search, 'i') }
      ];
    }

    const workers = await User.find(query)
      .populate('department', 'name code')
      .select('name email phone city address employeeId specialization workingArea availabilityStatus joiningDate department isActive')
      .sort({ name: 1 });

    return successResponse(res, 200, 'Field workers retrieved', workers);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/users/workers/:id/availability
 * @desc    Update worker availability status
 * @access  Private (Field Worker self, Admin, Department)
 */
const updateWorkerAvailability = async (req, res, next) => {
  try {
    const { availabilityStatus } = req.body;
    if (!['Available', 'On Assignment', 'On Leave'].includes(availabilityStatus)) {
      return errorResponse(res, 400, 'Invalid availability status');
    }

    const isWorker = WORKER_ROLES.includes(req.user.role) || normalizeRole(req.user.role) === 'field_worker';
    const targetUserId = isWorker ? req.user._id : req.params.id;
    const updated = await User.findByIdAndUpdate(
      targetUserId,
      { availabilityStatus },
      { new: true }
    ).select('name email phone employeeId specialization workingArea availabilityStatus');

    return successResponse(res, 200, 'Worker availability updated', updated);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/admin/analytics
 * @desc    Detailed administrative analytics with real aggregations
 * @access  Private (Admin only)
 */
const getAdminAnalytics = async (req, res, next) => {
  try {
    const now = new Date();

    const [
      totalCitizens,
      totalComplaints,
      pendingComplaints,
      inProgressComplaints,
      resolvedComplaints,
      overdueComplaints,
      escalatedComplaints,
      totalDepartments,
      totalWorkers,
      categoryStats,
      statusStats,
      localityStats,
      recentMonthlyTrends,
      topWorkersAgg
    ] = await Promise.all([
      User.countDocuments({ role: { $in: CITIZEN_ROLES }, isActive: true }),
      Complaint.countDocuments(),
      Complaint.countDocuments({ status: { $in: ['Submitted', 'Under Review', 'Assigned', 'pending'] } }),
      Complaint.countDocuments({ status: { $in: ['In Progress', 'in_progress'] } }),
      Complaint.countDocuments({ status: { $in: ['Resolved', 'resolved'] } }),
      Complaint.countDocuments({
        slaDeadline: { $lt: now },
        status: { $nin: ['Resolved', 'resolved', 'Rejected', 'rejected'] }
      }),
      Complaint.countDocuments({ isEscalated: true }),
      Department.countDocuments({ isActive: true }),
      User.countDocuments({ role: { $in: WORKER_ROLES }, isActive: true }),
      Complaint.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
      Complaint.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Complaint.aggregate([
        { $group: { _id: { $ifNull: ['$landmark', '$address'] }, count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 8 }
      ]),
      Complaint.aggregate([
        {
          $group: {
            _id: {
              year: { $year: '$createdAt' },
              month: { $month: '$createdAt' }
            },
            count: { $sum: 1 },
            resolved: {
              $sum: {
                $cond: [{ $in: ['$status', ['Resolved', 'resolved']] }, 1, 0]
              }
            }
          }
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
        { $limit: 6 }
      ]),
      Complaint.aggregate([
        { $match: { assignedWorker: { $ne: null }, status: { $in: ['Resolved', 'resolved'] } } },
        { $group: { _id: '$assignedWorker', resolvedCount: { $sum: 1 } } },
        { $sort: { resolvedCount: -1 } },
        { $limit: 5 }
      ])
    ]);

    // Populate top worker details
    const topWorkerIds = topWorkersAgg.map((w) => w._id);
    const workerUsers = await User.find({ _id: { $in: topWorkerIds } })
      .select('name employeeId specialization')
      .populate('department', 'name');

    const workerLeaderboard = topWorkersAgg.map((item) => {
      const worker = workerUsers.find((u) => u._id.toString() === item._id.toString());
      return {
        _id: item._id,
        name: worker ? worker.name : 'Field Worker',
        employeeId: worker?.employeeId || 'N/A',
        specialization: worker?.specialization || 'General',
        department: worker?.department?.name || 'Municipal Staff',
        resolvedCount: item.resolvedCount
      };
    });

    // Dynamic Worker status counts from MongoDB
    const [workerDocsCount, availableCount, onSiteCount, onLeaveCount] = await Promise.all([
      Worker.countDocuments({ isActive: true }),
      Worker.countDocuments({ isActive: true, availabilityStatus: 'AVAILABLE' }),
      Worker.countDocuments({ isActive: true, availabilityStatus: 'ON SITE' }),
      Worker.countDocuments({ isActive: true, availabilityStatus: 'ON LEAVE' })
    ]);

    const finalTotalWorkers = workerDocsCount > 0 ? workerDocsCount : totalWorkers;
    const availableWorkers = workerDocsCount > 0 ? availableCount : await User.countDocuments({ role: { $in: WORKER_ROLES }, availabilityStatus: 'Available', isActive: true });
    const workersOnSite = workerDocsCount > 0 ? onSiteCount : await User.countDocuments({ role: { $in: WORKER_ROLES }, availabilityStatus: 'On Assignment', isActive: true });
    const workersOnLeave = workerDocsCount > 0 ? onLeaveCount : await User.countDocuments({ role: { $in: WORKER_ROLES }, availabilityStatus: 'On Leave', isActive: true });

    const resolutionRate = totalComplaints > 0
      ? Math.round((resolvedComplaints / totalComplaints) * 100)
      : 0;

    return successResponse(res, 200, 'Admin analytics retrieved', {
      totalCitizens,
      totalComplaints,
      pendingComplaints,
      inProgressComplaints,
      resolvedComplaints,
      overdueComplaints,
      escalatedComplaints,
      resolutionRate,
      totalDepartments,
      totalWorkers: finalTotalWorkers,
      availableWorkers,
      workersOnSite,
      workersOnLeave,
      categoryStats,
      statusStats,
      localityStats,
      monthlyTrends: recentMonthlyTrends,
      workerLeaderboard
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfile,
  updateProfile,
  getAllUsers,
  updateUserStatus,
  updateUserRole,
  createStaffAccount,
  getWorkers,
  updateWorkerAvailability,
  getAdminAnalytics
};
