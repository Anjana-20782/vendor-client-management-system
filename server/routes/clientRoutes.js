import express from 'express';
import { 
  getClients, 
  getClientById, 
  createClient, 
  updateClient, 
  deleteClient 
} from '../controllers/clientController.js';
import { authenticate, authorize, injectScopeFilter } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication and scoping injection
router.use(authenticate, injectScopeFilter);

// Read actions are open to Super Admins, Admins, and Vendors (scoped)
router.get('/', getClients);
router.get('/:id', getClientById);

// Write actions (Create, Edit, Delete) are restricted to Vendors only
router.post('/', authorize('vendor'), createClient);
router.put('/:id', authorize('vendor'), updateClient);
router.delete('/:id', authorize('vendor'), deleteClient);

export default router;
