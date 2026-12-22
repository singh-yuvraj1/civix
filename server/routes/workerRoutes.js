const express = require('express');
const router = express.Router();
const workerController = require('../controllers/workerController');
const { protect, authorize } = require('../middleware/authMiddleware');

router.use(protect);

// Worker listing & next worker number
router.get('/', authorize('admin', 'SUPER_ADMIN', 'department', 'GOVERNMENT_OFFICER'), workerController.getWorkers);
router.get('/next-number', authorize('admin', 'SUPER_ADMIN'), workerController.getNextWorkerNumber);

// Add worker
router.post('/', authorize('admin', 'SUPER_ADMIN'), workerController.createWorker);

// Update worker details
router.patch('/:id', authorize('admin', 'SUPER_ADMIN'), workerController.updateWorker);

// Update availability status
router.patch('/:id/availability', authorize('admin', 'SUPER_ADMIN', 'department', 'GOVERNMENT_OFFICER'), workerController.updateAvailability);

// Deactivate worker
router.delete('/:id', authorize('admin', 'SUPER_ADMIN'), workerController.deleteWorker);

module.exports = router;
