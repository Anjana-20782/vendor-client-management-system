import express from 'express';
import { updateProfile, updatePassword } from '../controllers/userController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

router.put('/profile', updateProfile);
router.put('/password', updatePassword);

export default router;
