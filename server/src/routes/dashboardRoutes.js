import express from 'express';
import {
  getStudentDashboard,
  getAdminDashboard,
  getStaffDashboard,
} from '../controllers/dashboardController.js';
import { protect } from '../middleware/auth.js';
import { authorize } from '../middleware/role.js';

const router = express.Router();

router.get('/student', protect, authorize('student'), getStudentDashboard);
router.get('/admin', protect, authorize('admin'), getAdminDashboard);
router.get('/staff', protect, authorize('staff'), getStaffDashboard);

export default router;
