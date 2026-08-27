import { Router } from 'express';
import { analyzeIssue } from '../controllers/aiController.js';

const router = Router();

router.post('/analyze', analyzeIssue);

export default router;
