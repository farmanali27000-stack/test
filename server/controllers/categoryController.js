import Category from '../models/Category.js';

// GET /api/categories: public list of all categories, A to Z
export const getCategories = async (req, res) => {
  const categories = await Category.find().sort({ name: 1 });
  res.json({ categories });
};
