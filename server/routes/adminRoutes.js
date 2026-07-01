import express from 'express';
import { 
  getAdmins, 
  createAdmin, 
  updateAdmin, 
  deleteAdmin, 
  toggleAdminStatus 
} from '../controllers/adminController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// All routes are secured and restricted to Super Admin role
router.use(authenticate, authorize('superadmin'));

router.get('/', getAdmins);
router.post('/', createAdmin);
router.put('/:id', updateAdmin);
router.delete('/:id', deleteAdmin);
router.patch('/:id/status', toggleAdminStatus);

export default router;
