import { Router } from 'express';
import * as dashboardController from '../controllers/dashboard.controller';
import { authenticate } from '../middleware/auth';
import { requireRole } from '../middleware/rbac';

const router = Router();

router.use(authenticate);

router.get('/admin', requireRole(['ADMIN']), dashboardController.getAdminDashboard);
router.get('/agent', requireRole(['AGENT', 'ADMIN']), dashboardController.getAgentDashboard);

export default router;
