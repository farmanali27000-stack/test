import express from 'express';
import { getEstimate } from '../controllers/pricingController.js';
import { validate, estimateRules } from '../middleware/validators.js';

const router = express.Router();

router.get('/estimate', estimateRules, validate, getEstimate);

export default router;
