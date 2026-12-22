const complaintService = require('../services/complaintService');
const duplicateService = require('../services/duplicateService');
const uploadService = require('../services/uploadService');
const Complaint = require('../models/Complaint');
const User = require('../models/User');
const Department = require('../models/Department');
const { successResponse, errorResponse } = require('../utils/responseHandler');
const { normalizeRole, WORKER_ROLES, CITIZEN_ROLES } = require('../utils/roleHelper');

/**
 * @route   POST /api/complaints
 * @desc    Submit a new complaint with optional image uploads
 * @access  Private (Citizen, Admin)
 */
const createComplaint = async (req, res, next) => {
  try {
    let images = [];

    // If files uploaded via multer
    if (req.files && req.files.length > 0) {
      images = await uploadService.uploadMultiple(req.files);
    } else if (req.body.images) {
      images = Array.isArray(req.body.images) ? req.body.images : [req.body.images];
    }

    // Parse location if sent as stringified JSON in form-data
    let location = req.body.location;
    if (typeof location === 'string') {
      try {
        location = JSON.parse(location);
      } catch (e) {
        location = { type: 'Point', coordinates: [75.8573, 30.9010] };
      }
    }

    const complaintData = {
      ...req.body,
      images,
      location
    };

    const complaint = await complaintService.createComplaint(complaintData, req.user);
    return successResponse(res, 201, 'Complaint submitted successfully', complaint);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/complaints/check-duplicate
 * @desc    Check for potential duplicate complaints within geographic proximity
 * @access  Private (Any authenticated)
 */
const checkDuplicate = async (req, res, next) => {
  try {
    const { category, coordinates, title, currentComplaintId } = req.body;
    const result = await duplicateService.checkDuplicate({
      category,
      coordinates,
      title,
      currentComplaintId
    });
    return successResponse(res, 200, 'Duplicate check completed', result);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/complaints
 * @desc    Get all complaints with search, filters & role isolation
 * @access  Private
 */
const getComplaints = async (req, res, next) => {
  try {
    const data = await complaintService.getAllComplaints(req.query, req.user);
    return successResponse(res, 200, 'Complaints retrieved successfully', data);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/complaints/my
 * @desc    Get current user's submitted complaints
 * @access  Private
 */
const getMyComplaints = async (req, res, next) => {
  try {
    const data = await complaintService.getAllComplaints({ ...req.query, myOnly: true }, req.user);
    return successResponse(res, 200, 'User complaints retrieved', data.complaints || data);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/complaints/:id
 * @desc    Get detailed complaint by ID
 * @access  Private
 */
const getComplaintById = async (req, res, next) => {
  try {
    const complaint = await complaintService.getComplaintById(req.params.id, req.user);
    return successResponse(res, 200, 'Complaint details retrieved', complaint);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/complaints/:id/status
 * @desc    Update complaint status (with optional resolution proof upload)
 * @access  Private
 */
const updateStatus = async (req, res, next) => {
  try {
    let resolutionImages = [];
    if (req.files && req.files.length > 0) {
      resolutionImages = await uploadService.uploadMultiple(req.files, 'civix/resolutions');
    } else if (req.body.resolutionImages) {
      resolutionImages = Array.isArray(req.body.resolutionImages)
        ? req.body.resolutionImages
        : [req.body.resolutionImages];
    }

    const payload = {
      ...req.body,
      resolutionImages
    };

    const updated = await complaintService.updateStatus(req.params.id, payload, req.user);
    return successResponse(res, 200, `Complaint status updated to ${updated.status}`, updated);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/complaints/:id/assign
 * @desc    Assign department and/or field worker
 * @access  Private (Admin, Department)
 */
const assignComplaint = async (req, res, next) => {
  try {
    const updated = await complaintService.assignComplaint(req.params.id, req.body, req.user);
    return successResponse(res, 200, 'Complaint successfully assigned', updated);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/complaints/:id/upvote
 * @desc    Toggle upvote for complaint
 * @access  Private
 */
const toggleUpvote = async (req, res, next) => {
  try {
    const result = await complaintService.toggleUpvote(req.params.id, req.user);
    return successResponse(
      res,
      200,
      result.hasUpvoted ? 'Complaint upvoted' : 'Upvote removed',
      result
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/complaints/:id/reopen
 * @desc    Reopen a resolved complaint (Citizen)
 * @access  Private (Citizen)
 */
const reopenComplaint = async (req, res, next) => {
  try {
    const reopened = await complaintService.reopenComplaint(req.params.id, req.body, req.user);
    return successResponse(res, 200, 'Complaint reopened successfully', reopened);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/complaints/:id/internal-notes
 * @desc    Add internal note to complaint
 * @access  Private (Admin, Department, Worker)
 */
const addInternalNote = async (req, res, next) => {
  try {
    const { note } = req.body;
    if (!note) {
      return errorResponse(res, 400, 'Note text is required');
    }
    const updated = await complaintService.addInternalNote(req.params.id, note, req.user);
    return successResponse(res, 200, 'Internal note added', updated);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/complaints/stats
 * @desc    Aggregated platform statistics
 * @access  Private
 */
const getPlatformStats = async (req, res, next) => {
  try {
    let query = {};
    const roleNorm = normalizeRole(req.user.role);
    if (roleNorm === 'government_officer') {
      const dept = await Department.findOne({ contactEmail: req.user.email });
      if (dept) query.assignedDepartment = dept._id;
    } else if (roleNorm === 'field_worker') {
      query.assignedWorker = req.user._id;
    } else if (roleNorm === 'citizen') {
      query.reportedBy = req.user._id;
    }

    const [
      totalCitizens,
      totalComplaints,
      pendingComplaints,
      inProgressComplaints,
      resolvedComplaints,
      totalDepartments,
      totalWorkers
    ] = await Promise.all([
      User.countDocuments({ role: { $in: CITIZEN_ROLES }, isActive: true }),
      Complaint.countDocuments(query),
      Complaint.countDocuments({
        ...query,
        status: { $in: ['Submitted', 'Under Review', 'Assigned', 'pending'] }
      }),
      Complaint.countDocuments({
        ...query,
        status: { $in: ['In Progress', 'in_progress'] }
      }),
      Complaint.countDocuments({
        ...query,
        status: { $in: ['Resolved', 'resolved'] }
      }),
      Department.countDocuments({ isActive: true }),
      User.countDocuments({ role: { $in: WORKER_ROLES }, isActive: true })
    ]);

    const categoryStats = await Complaint.aggregate([
      { $match: query },
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    return successResponse(res, 200, 'Platform statistics', {
      totalCitizens,
      totalComplaints,
      pendingComplaints,
      inProgressComplaints,
      resolvedComplaints,
      totalDepartments,
      totalWorkers,
      categoryStats
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/complaints/:id/priority
 * @desc    Change complaint priority and recalculate SLA (Admin only)
 * @access  Private (Admin)
 */
const updatePriority = async (req, res, next) => {
  try {
    const { priority } = req.body;
    if (!priority) {
      return errorResponse(res, 400, 'Priority is required');
    }
    const complaint = await complaintService.updatePriority(req.params.id, priority, req.user);
    return successResponse(res, 200, 'Complaint priority updated successfully', complaint);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/complaints/public
 * @desc    Get public transparency complaints (Privacy masked, Ludhiana only)
 * @access  Public
 */
const getPublicComplaints = async (req, res, next) => {
  try {
    const { category, status } = req.query;
    const complaints = await complaintService.getPublicComplaints({ category, status });
    return successResponse(res, 200, 'Public complaints fetched', complaints);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createComplaint,
  checkDuplicate,
  getComplaints,
  getMyComplaints,
  getComplaintById,
  updateStatus,
  assignComplaint,
  toggleUpvote,
  reopenComplaint,
  addInternalNote,
  getPlatformStats,
  updatePriority,
  getPublicComplaints
};
