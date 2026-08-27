import { Router } from 'express';
import { getOfficerIssues, startWork, submitResolution } from '../controllers/officerController.js';
import { authenticate, authorizeRoles } from '../middleware/auth.js';

const router = Router();

// Protect officer routes
router.use(authenticate, authorizeRoles('officer', 'admin'));

router.get('/issues', getOfficerIssues);
router.put('/issues/:id/start', startWork);
router.put('/issues/:id/resolve', submitResolution);

export default router;
