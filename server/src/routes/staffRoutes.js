import express from 'express';
import {
  getStaffList,
  createStaff,
  updateStaff,
} from '../controllers/staffController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/role.js';

const router = express.Router();

router
  .route('/')
  .get(protect, authorize('admin', 'staff'), getStaffList)
  .post(protect, authorize('admin'), createStaff);

router
  .route('/:id')
  .put(protect, authorize('admin'), updateStaff);

export default router;
