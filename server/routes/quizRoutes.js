import express from 'express';
import { getQuestions, recommend } from '../controllers/quizController.js';
import { validate, quizAnswerRules } from '../middleware/validators.js';
import { protect } from '../middleware/authMiddleware.js';
import { quizLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// Both routes need a logged-in user, and both are rate limited
router.get('/questions', quizLimiter, protect, getQuestions);
router.post('/recommend', quizLimiter, protect, quizAnswerRules, validate, recommend);

export default router;