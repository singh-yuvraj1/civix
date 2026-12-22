const Complaint = require('../models/Complaint');
const ComplaintHistory = require('../models/ComplaintHistory');
const Department = require('../models/Department');
const User = require('../models/User');
const Worker = require('../models/Worker');
const notificationService = require('./notificationService');
const cityConfig = require('../config/cityConfig');
const {
  normalizeRole,
  ADMIN_ROLES,
  GOV_ROLES,
  WORKER_ROLES,
  CITIZEN_ROLES
} = require('../utils/roleHelper');

class ComplaintService {
  /**
   * Submit a new civic complaint (Citizen)
   */
  async createComplaint(data, user) {
    const {
      title,
      description,
      category,
      images = [],
      location,
      address,
      landmark = '',
      city = 'Ludhiana',
      priority = 'Medium'
    } = data;

    // Default coordinates if missing
    const coordinates = location?.coordinates || [75.8573, 30.9010];
    const [lng, lat] = coordinates;

    // Validate geofence boundaries (Ludhiana metropolitan area)
    if (!cityConfig.isWithinServiceArea(lng, lat)) {
      const err = new Error(
        'CIVIX currently operates exclusively within the municipal boundaries of Ludhiana, Punjab. The provided location is outside the service area.'
      );
      err.statusCode = 400;
      throw err;
    }

    const complaint = new Complaint({
      title,
      description,
      category,
      images: Array.isArray(images) ? images : [images].filter(Boolean),
      image: images?.[0] || null,
      location: {
        type: 'Point',
        coordinates: coordinates.map(Number)
      },
      address,
      landmark,
      city,
      priority,
      status: 'Submitted',
      reportedBy: user._id,
      statusHistory: [
        {
          previousStatus: null,
          newStatus: 'Submitted',
          updatedBy: user._id,
          updatedByName: user.name,
          updatedByRole: user.role,
          remarks: 'Complaint filed by citizen',
          timestamp: new Date()
        }
      ]
    });

    await complaint.save();

    // Create audit history entry
    await ComplaintHistory.create({
      complaint: complaint._id,
      previousStatus: null,
      newStatus: 'Submitted',
      updatedBy: user._id,
      updatedByName: user.name,
      updatedByRole: user.role,
      remarks: 'Complaint filed by citizen'
    });

    // Notify administrators
    const admins = await User.find({ role: { $in: ADMIN_ROLES }, isActive: true });
    for (const admin of admins) {
      await notificationService.createNotification({
        recipient: admin._id,
        sender: user._id,
        complaint: complaint._id,
        type: 'complaint_submitted',
        title: 'New Complaint Submitted',
        message: `[${complaint.complaintId}] ${complaint.title} reported in ${complaint.city}.`,
        link: `/dashboard/admin#complaints`
      });
    }

    return complaint;
  }

  /**
   * Get single complaint with full populated details and role verification
   */
  async getComplaintById(id, user) {
    const complaint = await Complaint.findById(id)
      .populate('reportedBy', 'name email phone city address')
      .populate('assignedDepartment', 'name category contactEmail contactPhone city')
      .populate('assignedWorker', 'workerId workerNumber specialization workingZone availabilityStatus contactNumber name email phone')
      .populate('statusHistory.updatedBy', 'name role')
      .populate('internalNotes.addedBy', 'name role');

    if (!complaint) {
      const err = new Error('Complaint not found');
      err.statusCode = 404;
      throw err;
    }

    // Role-based visibility enforcement
    const roleNorm = normalizeRole(user.role);
    if (roleNorm === 'citizen') {
      const citizenId = complaint.reportedBy?._id || complaint.reportedBy;
      if (!citizenId || citizenId.toString() !== user._id.toString()) {
        const err = new Error('Access forbidden: A citizen can only view complaints submitted by their own account.');
        err.statusCode = 403;
        throw err;
      }
    } else if (roleNorm === 'government_officer') {
      // Find current user's department if specifically bound
      const userDept = await Department.findOne({ contactEmail: user.email });
      if (
        userDept &&
        complaint.assignedDepartment &&
        complaint.assignedDepartment._id.toString() !== userDept._id.toString()
      ) {
        const err = new Error('Access forbidden: This complaint is assigned to another municipal department.');
        err.statusCode = 403;
        throw err;
      }
    }

    return complaint;
  }

  /**
   * List complaints with filters, search, and role isolation
   */
  async getAllComplaints(filters = {}, user) {
    const query = {};
    const roleNorm = normalizeRole(user.role);

    // Role-based isolation
    if (roleNorm === 'citizen') {
      // Strict privacy rule: citizens can only ever view their own complaints
      query.reportedBy = user._id;
    } else if (roleNorm === 'government_officer') {
      const dept = await Department.findOne({ contactEmail: user.email });
      if (dept) {
        query.assignedDepartment = dept._id;
      } else {
        // Government Head Officer oversees Ludhiana city complaints
        query.city = 'Ludhiana';
      }
    } else if (roleNorm === 'field_worker') {
      query.assignedWorker = user._id;
    }

    // Filters
    if (filters.status && filters.status !== 'all') {
      query.status = filters.status;
    }
    if (filters.category && filters.category !== 'all') {
      query.category = new RegExp(filters.category.split(' ')[0], 'i');
    }
    if (filters.priority && filters.priority !== 'all') {
      query.priority = new RegExp(filters.priority, 'i');
    }
    if (filters.city) {
      query.city = new RegExp(filters.city, 'i');
    }
    if (filters.search) {
      const searchRegex = new RegExp(filters.search, 'i');
      query.$or = [
        { title: searchRegex },
        { address: searchRegex },
        { complaintId: searchRegex }
      ];
    }

    // Overdue filter: created > 48 hours ago and not resolved/rejected
    if (filters.overdue === 'true') {
      const twoDaysAgo = new Date(Date.now() - 48 * 60 * 60 * 1000);
      query.createdAt = { $lte: twoDaysAgo };
      query.status = { $nin: ['Resolved', 'resolved', 'Rejected', 'rejected'] };
    }

    // Sorting
    let sort = { createdAt: -1 };
    if (filters.sort === 'most_supported') {
      sort = { upvotes: -1, createdAt: -1 };
    } else if (filters.sort === 'oldest') {
      sort = { createdAt: 1 };
    }

    // Pagination
    const page = parseInt(filters.page, 10) || 1;
    const limit = parseInt(filters.limit, 10) || 15;
    const skip = (page - 1) * limit;

    const [complaints, total] = await Promise.all([
      Complaint.find(query)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .populate('reportedBy', 'name phone email')
        .populate('assignedDepartment', 'name')
        .populate('assignedWorker', 'name phone'),
      Complaint.countDocuments(query)
    ]);

    return {
      complaints,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    };
  }

  /**
   * Update complaint status with strict authorized workflow transitions
   */
  async updateStatus(complaintId, { status: newStatus, remarks = '', resolutionNotes = '', resolutionImages = [], rejectionReason = '' }, user) {
    const complaint = await Complaint.findById(complaintId);
    if (!complaint) {
      const err = new Error('Complaint not found');
      err.statusCode = 404;
      throw err;
    }

    const currentStatus = complaint.status;

    // Define allowed transitions per role
    const validateTransition = () => {
      const roleNorm = normalizeRole(user.role);
      // Admin has full authorized supervisory control
      if (roleNorm === 'super_admin') return true;

      if (roleNorm === 'field_worker') {
        if (complaint.assignedWorker?.toString() !== user._id.toString()) {
          throw new Error('Forbidden: You can only update tasks assigned to you.');
        }
        if (newStatus === 'In Progress' && ['Assigned', 'Under Review'].includes(currentStatus)) {
          return true;
        }
        if (newStatus === 'Resolved' && currentStatus === 'In Progress') {
          return true;
        }
        throw new Error(`Invalid status transition from '${currentStatus}' to '${newStatus}' for Field Worker.`);
      }

      if (roleNorm === 'government_officer') {
        // Government Officer / Department can transition Under Review -> Assigned, In Progress, Resolved, Rejected
        if (['Under Review', 'Assigned', 'In Progress'].includes(currentStatus)) {
          if (['Assigned', 'In Progress', 'Resolved', 'Rejected'].includes(newStatus)) {
            return true;
          }
        }
        throw new Error(`Invalid status transition from '${currentStatus}' to '${newStatus}' for Government Officer.`);
      }

      if (roleNorm === 'citizen') {
        if (complaint.reportedBy.toString() !== user._id.toString()) {
          throw new Error('Forbidden: You can only update your own complaints.');
        }
        if (newStatus === 'Reopened' && ['Resolved', 'resolved'].includes(currentStatus)) {
          return true;
        }
        throw new Error('Citizens can only reopen resolved complaints.');
      }

      throw new Error('Unauthorized role for status transition.');
    };

    validateTransition();

    // Apply updates
    complaint.status = newStatus;

    if (resolutionNotes) {
      complaint.resolutionNotes = resolutionNotes;
    }
    if (resolutionImages && resolutionImages.length > 0) {
      complaint.resolutionImages = [...complaint.resolutionImages, ...resolutionImages];
    }
    if (rejectionReason) {
      complaint.rejectionReason = rejectionReason;
    }

    // Append to status history
    complaint.statusHistory.push({
      previousStatus: currentStatus,
      newStatus,
      updatedBy: user._id,
      updatedByName: user.name,
      updatedByRole: user.role,
      remarks: remarks || resolutionNotes || rejectionReason || `Status changed to ${newStatus}`,
      timestamp: new Date()
    });

    await complaint.save();

    // Release worker back to 'AVAILABLE' when task resolved
    if (['Resolved', 'resolved'].includes(newStatus)) {
      complaint.resolvedAt = new Date();
      if (complaint.assignedWorker) {
        await Worker.findByIdAndUpdate(complaint.assignedWorker, {
          availabilityStatus: 'AVAILABLE',
          currentAssignment: null
        });
        await User.findByIdAndUpdate(complaint.assignedWorker, {
          availabilityStatus: 'Available'
        });
      }
    }

    // Create stand-alone ComplaintHistory record
    await ComplaintHistory.create({
      complaint: complaint._id,
      previousStatus: currentStatus,
      newStatus,
      updatedBy: user._id,
      updatedByName: user.name,
      updatedByRole: user.role,
      remarks: remarks || resolutionNotes || rejectionReason || `Status changed to ${newStatus}`
    });

    // Notify citizen about status update
    await notificationService.createNotification({
      recipient: complaint.reportedBy,
      sender: user._id,
      complaint: complaint._id,
      type: newStatus === 'Resolved' ? 'complaint_resolved' : newStatus === 'Rejected' ? 'complaint_rejected' : 'status_changed',
      title: `Complaint Status: ${newStatus}`,
      message: `Your report [${complaint.complaintId}] has been updated to "${newStatus}". Remarks: ${remarks || 'In review.'}`,
      link: `/complaints/${complaint._id}`
    });

    return complaint;
  }

  /**
   * Assign department and/or field worker
   */
  async assignComplaint(complaintId, { departmentId, workerId, remarks = '' }, user) {
    const complaint = await Complaint.findById(complaintId);
    if (!complaint) {
      const err = new Error('Complaint not found');
      err.statusCode = 404;
      throw err;
    }

    const userRoleNorm = normalizeRole(user.role);
    if (!['super_admin', 'admin', 'government_officer'].includes(userRoleNorm)) {
      const err = new Error('Forbidden: Only Administrators and Department Officers can assign tasks.');
      err.statusCode = 403;
      throw err;
    }

    const previousStatus = complaint.status;

    if (departmentId) {
      const dept = await Department.findById(departmentId);
      if (!dept) {
        const err = new Error('Selected department does not exist');
        err.statusCode = 400;
        throw err;
      }
      complaint.assignedDepartment = dept._id;
    }

    if (workerId) {
      let worker = await Worker.findById(workerId);
      if (worker) {
        if (worker.availabilityStatus !== 'AVAILABLE') {
          const err = new Error(`Worker cannot be assigned: Worker is currently "${worker.availabilityStatus}". Only AVAILABLE workers can receive assignments.`);
          err.statusCode = 400;
          throw err;
        }
        complaint.assignedWorker = worker._id;
        complaint.status = 'In Progress';
        worker.availabilityStatus = 'ON SITE';
        worker.currentAssignment = complaint._id;
        await worker.save();
      } else {
        const userWorker = await User.findById(workerId);
        if (!userWorker) {
          const err = new Error('Selected worker not found');
          err.statusCode = 404;
          throw err;
        }
        if (userWorker.availabilityStatus !== 'Available' && userWorker.availabilityStatus !== 'AVAILABLE') {
          const err = new Error('Worker cannot be assigned: Currently ' + userWorker.availabilityStatus);
          err.statusCode = 400;
          throw err;
        }
        complaint.assignedWorker = userWorker._id;
        complaint.status = 'In Progress';
        userWorker.availabilityStatus = 'On Assignment';
        await userWorker.save();
      }
    } else if (['Submitted', 'Under Review', 'pending'].includes(complaint.status)) {
      complaint.status = 'Assigned';
    }

    const newStatus = complaint.status;

    complaint.statusHistory.push({
      previousStatus,
      newStatus,
      updatedBy: user._id,
      updatedByName: user.name,
      updatedByRole: user.role,
      remarks: remarks || `Department / Worker assigned by ${user.name}`,
      timestamp: new Date()
    });

    await complaint.save();

    // Create history record
    await ComplaintHistory.create({
      complaint: complaint._id,
      previousStatus,
      newStatus,
      updatedBy: user._id,
      updatedByName: user.name,
      updatedByRole: user.role,
      remarks: remarks || `Assigned by ${user.name}`
    });

    // Notify assigned worker
    if (workerId) {
      await notificationService.createNotification({
        recipient: workerId,
        sender: user._id,
        complaint: complaint._id,
        type: 'worker_assigned',
        title: 'New Incident Task Dispatched',
        message: `You have been assigned to incident [${complaint.complaintId}] at ${complaint.address}.`,
        link: `/dashboard/worker#tasks`
      });
    }

    // Notify citizen
    await notificationService.createNotification({
      recipient: complaint.reportedBy,
      sender: user._id,
      complaint: complaint._id,
      type: 'complaint_assigned',
      title: 'Complaint Assigned',
      message: `Your complaint [${complaint.complaintId}] has been assigned to municipal divisions for resolution.`,
      link: `/complaints/${complaint._id}`
    });

    return complaint;
  }

  /**
   * Atomic toggle upvote for a complaint
   */
  async toggleUpvote(complaintId, user) {
    const complaint = await Complaint.findById(complaintId);
    if (!complaint) {
      const err = new Error('Complaint not found');
      err.statusCode = 404;
      throw err;
    }

    const userIdStr = user._id.toString();
    const hasUpvoted = complaint.upvoters.some(
      (id) => id.toString() === userIdStr
    );

    let updated;
    if (hasUpvoted) {
      // Remove upvote atomically
      updated = await Complaint.findByIdAndUpdate(
        complaintId,
        {
          $pull: { upvoters: user._id },
          $inc: { upvotes: -1 }
        },
        { new: true }
      );
    } else {
      // Add upvote atomically
      updated = await Complaint.findByIdAndUpdate(
        complaintId,
        {
          $addToSet: { upvoters: user._id },
          $inc: { upvotes: 1 }
        },
        { new: true }
      );

      // Notify complaint author
      if (complaint.reportedBy.toString() !== userIdStr) {
        await notificationService.createNotification({
          recipient: complaint.reportedBy,
          sender: user._id,
          complaint: complaint._id,
          type: 'complaint_upvoted',
          title: 'Citizen Supported Your Report',
          message: `${user.name} upvoted your civic report "${complaint.title}".`,
          link: `/complaints/${complaint._id}`
        });
      }
    }

    // Ensure non-negative upvotes
    if (updated.upvotes < 0) {
      updated.upvotes = 0;
      await updated.save();
    }

    return {
      complaintId: updated._id,
      upvotes: updated.upvotes,
      hasUpvoted: !hasUpvoted
    };
  }

  /**
   * Reopen a resolved complaint (Citizen)
   */
  async reopenComplaint(complaintId, { reason }, user) {
    const complaint = await Complaint.findById(complaintId);
    if (!complaint) {
      const err = new Error('Complaint not found');
      err.statusCode = 404;
      throw err;
    }

    if (complaint.reportedBy.toString() !== user._id.toString()) {
      const err = new Error('Forbidden: You can only reopen complaints that you personally reported.');
      err.statusCode = 403;
      throw err;
    }

    if (!['Resolved', 'resolved'].includes(complaint.status)) {
      const err = new Error('Only resolved complaints can be reopened.');
      err.statusCode = 400;
      throw err;
    }

    const previousStatus = complaint.status;
    complaint.status = 'Reopened';
    complaint.reopenReason = reason || 'Issue was not adequately resolved on-site.';

    complaint.statusHistory.push({
      previousStatus,
      newStatus: 'Reopened',
      updatedBy: user._id,
      updatedByName: user.name,
      updatedByRole: user.role,
      remarks: reason || 'Citizen reopened resolved issue',
      timestamp: new Date()
    });

    await complaint.save();

    await ComplaintHistory.create({
      complaint: complaint._id,
      previousStatus,
      newStatus: 'Reopened',
      updatedBy: user._id,
      updatedByName: user.name,
      updatedByRole: user.role,
      remarks: reason || 'Citizen reopened issue'
    });

    // Notify assigned department or admin
    if (complaint.assignedDepartment) {
      const dept = await Department.findById(complaint.assignedDepartment);
      if (dept) {
        const deptUser = await User.findOne({ email: dept.contactEmail });
        if (deptUser) {
          await notificationService.createNotification({
            recipient: deptUser._id,
            sender: user._id,
            complaint: complaint._id,
            type: 'complaint_reopened',
            title: 'Complaint Reopened by Citizen',
            message: `[${complaint.complaintId}] Reopened: "${complaint.title}". Reason: ${reason}`,
            link: `/dashboard/department#complaints`
          });
        }
      }
    }

    return complaint;
  }

  /**
   * Add internal departmental note
   */
  async addInternalNote(complaintId, noteText, user) {
    if (normalizeRole(user.role) === 'citizen') {
      const err = new Error('Citizens cannot post internal municipal notes');
      err.statusCode = 403;
      throw err;
    }

    const complaint = await Complaint.findById(complaintId);
    if (!complaint) {
      const err = new Error('Complaint not found');
      err.statusCode = 404;
      throw err;
    }

    complaint.internalNotes.push({
      note: noteText,
      addedBy: user._id,
      addedByName: user.name,
      addedByRole: user.role,
      createdAt: new Date()
    });

    await complaint.save();
    return complaint;
  }

  /**
   * Update complaint priority and recalculate SLA deadline (Admin only)
   */
  async updatePriority(complaintId, priority, user) {
    if (!['super_admin', 'admin'].includes(normalizeRole(user.role))) {
      const err = new Error('Forbidden: Only Administrators can modify complaint priority.');
      err.statusCode = 403;
      throw err;
    }

    const complaint = await Complaint.findById(complaintId);
    if (!complaint) {
      const err = new Error('Complaint not found');
      err.statusCode = 404;
      throw err;
    }

    const prevPriority = complaint.priority;
    complaint.priority = priority;

    // Recalculate SLA deadline based on updated priority
    const normalized = (priority || 'medium').toLowerCase();
    const newDeadline = new Date(complaint.createdAt || new Date());
    if (normalized === 'critical' || normalized === 'urgent') {
      newDeadline.setHours(newDeadline.getHours() + 24);
    } else if (normalized === 'high') {
      newDeadline.setHours(newDeadline.getHours() + 48);
    } else if (normalized === 'medium') {
      newDeadline.setDate(newDeadline.getDate() + 5);
    } else {
      newDeadline.setDate(newDeadline.getDate() + 7);
    }
    complaint.slaDeadline = newDeadline;

    complaint.statusHistory.push({
      previousStatus: complaint.status,
      newStatus: complaint.status,
      updatedBy: user._id,
      updatedByName: user.name,
      updatedByRole: user.role,
      remarks: `Priority changed from ${prevPriority} to ${priority}`,
      timestamp: new Date()
    });

    await complaint.save();

    await ComplaintHistory.create({
      complaint: complaint._id,
      previousStatus: complaint.status,
      newStatus: complaint.status,
      updatedBy: user._id,
      updatedByName: user.name,
      updatedByRole: user.role,
      remarks: `Priority adjusted to ${priority} by ${user.name}`
    });

    return complaint;
  }

  /**
   * Public transparency data query (Privacy protected)
   */
  async getPublicComplaints(filters = {}) {
    const query = { city: 'Ludhiana' };

    if (filters.category && filters.category !== 'all') {
      query.category = filters.category;
    }
    if (filters.status && filters.status !== 'all') {
      query.status = filters.status;
    }

    const complaints = await Complaint.find(query)
      .select('complaintId title category status priority location address landmark images resolutionImages upvotes createdAt updatedAt slaDeadline isEscalated')
      .populate('assignedDepartment', 'name')
      .sort({ createdAt: -1 })
      .limit(150);

    return complaints;
  }
}

module.exports = new ComplaintService();
