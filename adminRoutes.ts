import { Router } from 'express';
import {
  getAdminAnalytics,
  verifyIssue,
  rejectIssue,
  assignIssue,
  markResolvedByAdmin,
  getUsers,
  updateUserRole,
  getDepartments,
  createDepartment,
} from '../controllers/adminController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = Router();

// Protect all admin routes with authentication and admin role check
router.use(authenticate, authorizeRoles('admin'));

router.get('/analytics', getAdminAnalytics);
router.put('/issues/:id/verify', verifyIssue);
router.put('/issues/:id/reject', rejectIssue);
router.put('/issues/:id/assign', assignIssue);
router.put('/issues/:id/resolve', markResolvedByAdmin);
router.get('/users', getUsers);
router.put('/users/:id/role', updateUserRole);
router.get('/departments', getDepartments);
router.post('/departments', createDepartment);

export default router;
