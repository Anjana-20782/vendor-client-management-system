import express from 'express';
import { getDashboardSummary, getActivityLogs } from '../controllers/dashboardController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

router.get('/summary', getDashboardSummary);
router.get('/activity-logs', getActivityLogs);

export default router;
