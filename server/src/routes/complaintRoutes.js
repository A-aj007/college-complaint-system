import express from 'express';
import {
  getComplaints,
  createComplaint,
  getComplaintById,
  updateComplaint,
  deleteComplaint,
  assignComplaint,
  updateStatus,
  updatePriority,
  addComment,
  resolveComplaint,
  closeComplaint,
  submitFeedback,
} from '../controllers/complaintController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/role.js';
import { upload } from '../middleware/upload.js';
import {
  validate,
  complaintValidationRules,
  updateStatusValidationRules,
  addCommentValidationRules,
  feedbackValidationRules,
} from '../middleware/validator.js';

const router = express.Router();

// Base routes (protected)
router
  .route('/')
  .get(protect, getComplaints)
  .post(
    protect,
    upload.array('attachments', 5),
    complaintValidationRules,
    validate,
    createComplaint
  );

router
  .route('/:id')
  .get(protect, getComplaintById)
  .put(protect, upload.array('attachments', 5), updateComplaint)
  .delete(protect, deleteComplaint);

// Action endpoints
router.put('/:id/assign', protect, authorize('admin'), assignComplaint);
router.put(
  '/:id/status',
  protect,
  authorize('admin', 'staff'),
  updateStatusValidationRules,
  validate,
  updateStatus
);
router.put('/:id/priority', protect, authorize('admin'), updatePriority);
router.post(
  '/:id/comments',
  protect,
  addCommentValidationRules,
  validate,
  addComment
);
router.put(
  '/:id/resolve',
  protect,
  authorize('admin', 'staff'),
  upload.array('resolutionProof', 3),
  resolveComplaint
);
router.put('/:id/close', protect, closeComplaint);
router.post(
  '/:id/feedback',
  protect,
  authorize('student'),
  feedbackValidationRules,
  validate,
  submitFeedback
);

export default router;
