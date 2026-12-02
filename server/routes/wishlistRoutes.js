import express from 'express';
import {
  getMyWishlist,
  addToWishlist,
  removeFromWishlist,
} from '../controllers/wishlistController.js';
import { protect } from '../middleware/authMiddleware.js';
import { validate, designParamRules } from '../middleware/validators.js';

const router = express.Router();

router.get('/', protect, getMyWishlist);
router.post('/:designId', protect, designParamRules, validate, addToWishlist);
router.delete('/:designId', protect, designParamRules, validate, removeFromWishlist);

export default router;
