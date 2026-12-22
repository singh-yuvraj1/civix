const express = require('express');
const router = express.Router();

const departmentController = require('../controllers/departmentController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Get all active departments (Public / Accessible)
router.get('/', departmentController.getDepartments);
router.get('/:id', departmentController.getDepartmentById);

// Admin only: create department
router.post('/', protect, authorize('admin'), departmentController.createDepartment);

module.exports = router;
