const Department = require('../models/Department');
const User = require('../models/User');

class DepartmentService {
  /**
   * Get all active departments with populated worker summaries & real-time counts
   */
  async getAllDepartments(filter = {}) {
    const query = { isActive: true, ...filter };
    const departments = await Department.find(query).sort({ name: 1 }).lean();

    const Complaint = require('../models/Complaint');
    const Worker = require('../models/Worker');

    const enriched = await Promise.all(
      departments.map(async (dept) => {
        const [totalWorkers, availableWorkers, workersOnSite, workersOnLeave, totalAssignedComplaints] =
          await Promise.all([
            Worker.countDocuments({ department: dept._id, isActive: true }),
            Worker.countDocuments({ department: dept._id, isActive: true, availabilityStatus: 'AVAILABLE' }),
            Worker.countDocuments({ department: dept._id, isActive: true, availabilityStatus: 'ON SITE' }),
            Worker.countDocuments({ department: dept._id, isActive: true, availabilityStatus: 'ON LEAVE' }),
            Complaint.countDocuments({ assignedDepartment: dept._id })
          ]);

        return {
          ...dept,
          departmentName: dept.name,
          category: dept.category || dept.name,
          totalWorkers,
          availableWorkers,
          workersOnSite,
          workersOnLeave,
          totalAssignedComplaints
        };
      })
    );

    return enriched;
  }

  /**
   * Get single department by ID
   */
  async getDepartmentById(deptId) {
    const department = await Department.findById(deptId);
    if (!department) {
      const error = new Error('Department not found');
      error.statusCode = 404;
      throw error;
    }
    return department;
  }

  /**
   * Create new department (Admin only)
   */
  async createDepartment(data) {
    const existing = await Department.findOne({ name: data.name.trim() });
    if (existing) {
      const error = new Error(`Department '${data.name}' already exists`);
      error.statusCode = 409;
      throw error;
    }

    const department = await Department.create({
      ...data,
      category: data.category || 'General Civic Infrastructure'
    });
    return department;
  }
}

module.exports = new DepartmentService();
