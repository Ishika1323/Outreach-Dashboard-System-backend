import { Router } from 'express';
import * as callController from '../controllers/call.controller';
import { authenticate } from '../middleware/auth';

const router = Router();

router.use(authenticate);

router.get('/', callController.getCalls);
router.post('/', callController.createCall);
router.put('/:id/status', callController.updateCallStatus);

export default router;
