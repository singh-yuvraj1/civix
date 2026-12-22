const departmentService = require('../services/departmentService');
const { successResponse } = require('../utils/responseHandler');

/**
 * @route   GET /api/departments
 * @desc    Get all active departments
 * @access  Public / Authenticated
 */
const getDepartments = async (req, res, next) => {
  try {
    const departments = await departmentService.getAllDepartments(req.query);
    return successResponse(
      res,
      200,
      'Departments retrieved successfully',
      departments
    );
  } catch (error) {
    next(error);
  }
};

/**
 * @route   GET /api/departments/:id
 * @desc    Get single department details
 * @access  Public / Authenticated
 */
const getDepartmentById = async (req, res, next) => {
  try {
    const department = await departmentService.getDepartmentById(req.params.id);
    return successResponse(res, 200, 'Department details', department);
  } catch (error) {
    next(error);
  }
};

/**
 * @route   POST /api/departments
 * @desc    Admin: Create new department
 * @access  Private (Admin only)
 */
const createDepartment = async (req, res, next) => {
  try {
    const dept = await departmentService.createDepartment(req.body);
    return successResponse(res, 201, 'Department created successfully', dept);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDepartments,
  getDepartmentById,
  createDepartment
};
