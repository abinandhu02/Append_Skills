import { Router } from 'express';
import { requireAdmin } from '../middleware/adminAuth.js';
import { adminLogin, list, update, remove } from '../controllers/adminController.js';

const router = Router();
router.post('/login', adminLogin);
router.use(requireAdmin);
router.get('/registrations', list);
router.patch('/registrations/:id', update);
router.delete('/registrations/:id', remove);
export default router;
