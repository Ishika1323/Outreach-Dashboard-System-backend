import { Router } from 'express';
import * as contactController from '../controllers/contact.controller';
import { authenticate } from '../middleware/auth';
import { requireRole } from '../middleware/rbac';
import { upload } from '../middleware/upload';

const router = Router();

router.use(authenticate);

router.get('/', contactController.getContacts);
router.post('/', requireRole(['ADMIN']), contactController.createContact);
router.post('/upload', requireRole(['ADMIN']), upload.single('file'), contactController.uploadContacts);
router.put('/:id', contactController.updateContact);
router.delete('/:id', requireRole(['ADMIN']), contactController.deleteContact);

export default router;
