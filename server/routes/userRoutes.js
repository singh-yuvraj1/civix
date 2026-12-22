const express = require('express');
const router = express.Router();

const userController = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');
const validate = require('../middleware/validateMiddleware');
const {
  updateProfileSchema,
  updateUserRoleSchema,
  updateUserStatusSchema
} = require('../validators/userValidators');

router.use(protect);

// Current user profile
router.get('/profile', userController.getProfile);
router.patch('/profile', validate(updateProfileSchema), userController.updateProfile);

// Field worker list (Admin & Department)
router.get('/workers', authorize('admin', 'department'), userController.getWorkers);
router.patch('/workers/:id/availability', authorize('admin', 'department', 'field_worker'), userController.updateWorkerAvailability);
router.patch('/worker-availability', authorize('field_worker'), userController.updateWorkerAvailability);

// Admin Analytics
router.get('/admin/analytics', authorize('admin'), userController.getAdminAnalytics);

// Admin User Management
router.get('/', authorize('admin'), userController.getAllUsers);
router.post('/staff', authorize('admin'), userController.createStaffAccount);

router.patch(
  '/:id/status',
  authorize('admin'),
  validate(updateUserStatusSchema),
  userController.updateUserStatus
);

router.patch(
  '/:id/role',
  authorize('admin'),
  validate(updateUserRoleSchema),
  userController.updateUserRole
);

module.exports = router;
