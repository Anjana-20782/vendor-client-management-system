import express from 'express';
import { 
  getVendors, 
  createVendor, 
  updateVendor, 
  deleteVendor, 
  toggleVendorStatus 
} from '../controllers/vendorController.js';
import { authenticate, authorize, injectScopeFilter } from '../middleware/auth.js';

const router = express.Router();

// Secured and restricted to Super Admins & Admins with scoping filters
router.use(authenticate, authorize('superadmin', 'admin'), injectScopeFilter);

router.get('/', getVendors);
router.post('/', createVendor);
router.put('/:id', updateVendor);
router.delete('/:id', deleteVendor);
router.patch('/:id/status', toggleVendorStatus);

export default router;
