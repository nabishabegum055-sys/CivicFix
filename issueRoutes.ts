import { Router } from 'express';
import {
  getIssues,
  getIssueById,
  createIssue,
  checkNearbyDuplicates,
  toggleUpvote,
  toggleFollow,
  addComment,
} from '../controllers/issueController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/nearby', checkNearbyDuplicates);
router.get('/', getIssues);
router.get('/:id', getIssueById);
router.post('/', authenticate, createIssue);
router.post('/:id/upvote', authenticate, toggleUpvote);
router.post('/:id/follow', authenticate, toggleFollow);
router.post('/:id/comments', authenticate, addComment);

export default router;
