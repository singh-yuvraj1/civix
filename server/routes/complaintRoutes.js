const express = require('express');
const router = express.Router();

const complaintController = require('../controllers/complaintController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

// Public transparency endpoint (no auth required)
router.get('/public', complaintController.getPublicComplaints);

router.use(protect);

// Pre-submission duplicate check
router.post('/check-duplicate', complaintController.checkDuplicate);

// Overall stats
router.get('/stats', complaintController.getPlatformStats);

// Citizen personal complaints
router.get('/my', complaintController.getMyComplaints);

// List & search complaints (role-filtered in service)
router.get('/', complaintController.getComplaints);

// Single complaint details
router.get('/:id', complaintController.getComplaintById);

// Submit new complaint (with optional image uploads)
router.post('/', upload.array('images', 5), complaintController.createComplaint);

// Update status (with optional resolution proof images)
router.patch(
  '/:id/status',
  upload.array('resolutionImages', 5),
  complaintController.updateStatus
);

// Assign department and/or worker
router.patch(
  '/:id/assign',
  authorize('admin', 'department'),
  complaintController.assignComplaint
);

// Update priority (Admin only)
router.patch(
  '/:id/priority',
  authorize('admin'),
  complaintController.updatePriority
);

// Citizen upvote toggle
router.post('/:id/upvote', complaintController.toggleUpvote);

// Citizen reopen complaint
router.post('/:id/reopen', authorize('citizen', 'admin'), complaintController.reopenComplaint);

// Internal notes
router.post(
  '/:id/internal-notes',
  authorize('admin', 'department', 'field_worker'),
  complaintController.addInternalNote
);

module.exports = router;
