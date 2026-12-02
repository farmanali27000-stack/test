import express from 'express';
import { getStats } from '../controllers/statsController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';
import { validate, statsRules } from '../middleware/validators.js';

const router = express.Router();

router.get('/stats', protect, adminOnly, statsRules, validate, getStats);

export default router;
