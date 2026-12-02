import express from 'express';
import {
  createReview,
  getDesignReviews,
  getMyReviews,
  getAllReviewsAdmin,
  approveReview,
  deleteReview,
} from '../controllers/reviewController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';
import {
  validate,
  createReviewRules,
  designParamRules,
  reviewIdRules,
  reviewFilterRules,
} from '../middleware/validators.js';

const router = express.Router();

// Clients
router.post('/', protect, createReviewRules, validate, createReview);
router.get('/mine', protect, getMyReviews);

// Public
router.get('/design/:designId', designParamRules, validate, getDesignReviews);

// Admin only
router.get('/', protect, adminOnly, reviewFilterRules, validate, getAllReviewsAdmin);
router.patch('/:id/approve', protect, adminOnly, reviewIdRules, validate, approveReview);
router.delete('/:id', protect, adminOnly, reviewIdRules, validate, deleteReview);

export default router;
