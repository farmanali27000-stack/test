import express from 'express';
import { getSlotsForDate, getMonthAvailability } from '../controllers/availabilityController.js';
import { validate, slotDateRules, monthRules } from '../middleware/validators.js';

const router = express.Router();

router.get('/', slotDateRules, validate, getSlotsForDate);
router.get('/month', monthRules, validate, getMonthAvailability);

export default router;
