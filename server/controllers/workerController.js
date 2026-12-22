const Worker = require('../models/Worker');
const Department = require('../models/Department');
const Complaint = require('../models/Complaint');
const { successResponse, errorResponse } = require('../utils/responseHandler');

/**
 * @route   GET /api/workers
 * @desc    Get all workers with search, department & availability filters
 * @access  Private (Admin / Super Admin / Department)
 */
const getWorkers = async (req, res, next) => {
  try {
    const { department, specialization, availabilityStatus, search, isActive } = req.query;
    const query = {};

    if (isActive !== undefined) {
      query.isActive = isActive === 'true' || isActive === true;
    } else {
      query.isActive = true;
    }

    if (department && department !== 'all') {
      query.department = department;
    }

    if (specialization && specialization !== 'all') {
      query.specialization = specialization;
    }

    if (availabilityStatus && availabilityStatus !== 'all') {
      query.availabilityStatus = availabilityStatus.toUpperCase();
    }

    if (search) {
      const searchRegex = new RegExp(search, 'i');
      query.$or = [
        { workerNumber: searchRegex },
        { workerId: searchRegex },
        { specialization: searchRegex },
        { workingZone: searchRegex },
        { contactNumber: searchRegex }
      ];
    }

    const workers = await Worker.find(query)
      .populate('department', 'name category city')
      .populate('currentAssignment', 'complaintId title status priority address')
      .sort({ createdAt: 1 });

    return successResponse(res, 200, 'Workers retrieved successfully', workers);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/workers/next-number
 * @desc    Get next auto-incremented worker number and ID
 * @access  Private (Admin)
 */
const getNextWorkerNumber = async (req, res, next) => {
  try {
    const nextDetails = await Worker.getNextWorkerDetails();
    return successResponse(res, 200, 'Next worker details', nextDetails);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/workers
 * @desc    Add a new worker
 * @access  Private (Admin / Super Admin)
 */
const createWorker = async (req, res, next) => {
  try {
    const { department, departmentId, specialization, workingZone, contactNumber, availabilityStatus } = req.body;
    const deptId = departmentId || department;

    if (!deptId) {
      return errorResponse(res, 400, 'Department is required');
    }

    if (!specialization || !specialization.trim()) {
      return errorResponse(res, 400, 'Specialization is required');
    }

    // Verify department exists
    const dept = await Department.findById(deptId);
    if (!dept) {
      return errorResponse(res, 404, 'Department not found');
    }

    // Compute next worker number and ID
    const nextDetails = await Worker.getNextWorkerDetails();

    const worker = await Worker.create({
      workerId: nextDetails.workerId,
      workerNumber: nextDetails.workerNumber,
      department: dept._id,
      specialization: specialization.trim(),
      workingZone: workingZone?.trim() || 'Ludhiana',
      contactNumber: contactNumber?.trim() || '',
      availabilityStatus: availabilityStatus ? availabilityStatus.toUpperCase() : 'AVAILABLE',
      isActive: true
    });

    // Also link to department
    await Department.findByIdAndUpdate(dept._id, {
      $addToSet: { assignedWorkers: worker._id }
    });

    const populatedWorker = await Worker.findById(worker._id)
      .populate('department', 'name category city');

    return successResponse(res, 201, 'Worker added successfully', populatedWorker);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/workers/:id
 * @desc    Update worker details
 * @access  Private (Admin)
 */
const updateWorker = async (req, res, next) => {
  try {
    const { department, departmentId, specialization, workingZone, contactNumber, availabilityStatus } = req.body;
    const updateData = {};

    if (department || departmentId) {
      updateData.department = departmentId || department;
    }
    if (specialization) updateData.specialization = specialization.trim();
    if (workingZone) updateData.workingZone = workingZone.trim();
    if (contactNumber !== undefined) updateData.contactNumber = contactNumber.trim();
    if (availabilityStatus) {
      const valid = ['AVAILABLE', 'ON SITE', 'ON LEAVE'];
      const normalized = availabilityStatus.toUpperCase();
      if (!valid.includes(normalized)) {
        return errorResponse(res, 400, 'Invalid availability status');
      }
      updateData.availabilityStatus = normalized;
    }

    const worker = await Worker.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
      runValidators: true
    })
      .populate('department', 'name category city')
      .populate('currentAssignment', 'complaintId title status priority');

    if (!worker) {
      return errorResponse(res, 404, 'Worker not found');
    }

    return successResponse(res, 200, 'Worker updated successfully', worker);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   PATCH /api/workers/:id/availability
 * @desc    Update worker availability status (AVAILABLE, ON SITE, ON LEAVE)
 * @access  Private (Admin / Super Admin)
 */
const updateAvailability = async (req, res, next) => {
  try {
    const { availabilityStatus } = req.body;
    if (!availabilityStatus) {
      return errorResponse(res, 400, 'Availability status is required');
    }

    const normalized = availabilityStatus.toUpperCase();
    if (!['AVAILABLE', 'ON SITE', 'ON LEAVE'].includes(normalized)) {
      return errorResponse(res, 400, 'Availability status must be AVAILABLE, ON SITE, or ON LEAVE');
    }

    const worker = await Worker.findById(req.params.id);
    if (!worker) {
      return errorResponse(res, 404, 'Worker not found');
    }

    worker.availabilityStatus = normalized;
    // Business rule: If marked ON LEAVE or AVAILABLE manually, keep currentAssignment if present unless unassigned
    await worker.save();

    const updated = await Worker.findById(worker._id)
      .populate('department', 'name category city')
      .populate('currentAssignment', 'complaintId title status priority');

    return successResponse(res, 200, 'Worker availability updated', updated);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   DELETE /api/workers/:id
 * @desc    Deactivate or remove worker
 * @access  Private (Admin)
 */
const deleteWorker = async (req, res, next) => {
  try {
    const worker = await Worker.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );

    if (!worker) {
      return errorResponse(res, 404, 'Worker not found');
    }

    return successResponse(res, 200, 'Worker deactivated successfully', worker);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getWorkers,
  getNextWorkerNumber,
  createWorker,
  updateWorker,
  updateAvailability,
  deleteWorker
};
