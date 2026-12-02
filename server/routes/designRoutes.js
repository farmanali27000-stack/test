import express from 'express';
import {
  getDesigns,
  getDesignById,
  createDesign,
  updateDesign,
  deleteDesign,
  getAllDesignsAdmin,
} from '../controllers/designController.js';
import {
  validate,
  designFilterRules,
  designIdRules,
  createDesignRules,
  updateDesignRules,
  styleFieldRules,
} from '../middleware/validators.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';
import { uploadImage } from '../middleware/upload.js';

const router = express.Router();

// Public
router.get('/', designFilterRules, validate, getDesigns);

// Admin list. It MUST stay above '/:id', or "admin" would be read as a design id
router.get('/admin/all', protect, adminOnly, getAllDesignsAdmin);

router.get('/:id', designIdRules, validate, getDesignById);

// Admin only
router.post(
  '/',
  protect,
  adminOnly,
  uploadImage,
  createDesignRules,
  styleFieldRules,
  validate,
  createDesign
);
router.put(
  '/:id',
  protect,
  adminOnly,
  uploadImage,
  designIdRules,
  updateDesignRules,
  styleFieldRules,
  validate,
  updateDesign
);
router.delete('/:id', protect, adminOnly, designIdRules, validate, deleteDesign);

export default router;