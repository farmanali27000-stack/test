import Design from '../models/Design.js';
import Category from '../models/Category.js';
import Booking from '../models/Booking.js';
import { uploadToCloudinary, deleteFromCloudinary } from '../utils/cloudinaryUpload.js';

// GET /api/designs
// Optional filters: ?category=<id>&occasion=wedding&minPrice=10&maxPrice=30
export const getDesigns = async (req, res) => {
  const { category, occasion, minPrice, maxPrice } = req.query;

  if (minPrice && maxPrice && Number(minPrice) > Number(maxPrice)) {
    return res.status(400).json({ message: 'minPrice cannot be greater than maxPrice' });
  }

  // Start with the rule that always applies: only active designs
  const filter = { status: 'active' };

  if (category) filter.category = category;
  if (occasion) filter.occasions = occasion; // matches if the list contains it

  if (minPrice || maxPrice) {
    filter.basePrice = {};
    if (minPrice) filter.basePrice.$gte = Number(minPrice); // greater than or equal
    if (maxPrice) filter.basePrice.$lte = Number(maxPrice); // less than or equal
  }

  const designs = await Design.find(filter).populate('category', 'name').sort({ createdAt: -1 });

  res.json({ count: designs.length, designs });
};

// GET /api/designs/:id
export const getDesignById = async (req, res) => {
  const design = await Design.findOne({ _id: req.params.id, status: 'active' }).populate(
    'category',
    'name'
  );

  if (!design) {
    return res.status(404).json({ message: 'Design not found' });
  }

  res.json({ design });
};

// Form fields arrive as text, so "wedding,eid" becomes ['wedding', 'eid']
const toList = (value) => {
  if (value === undefined || value === '') return undefined;
  const list = Array.isArray(value) ? value : String(value).split(',');
  return list.map((v) => v.trim()).filter(Boolean);
};

// POST /api/designs (admin only)
export const createDesign = async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'Image is required' });
  }

  const { title, description, category, basePrice, status } = req.body;

  const categoryExists = await Category.exists({ _id: category });
  if (!categoryExists) {
    return res.status(400).json({ message: 'Category not found' });
  }

  const uploaded = await uploadToCloudinary(req.file.buffer);

  try {
    const design = await Design.create({
      title,
      description,
      category,
      basePrice: Number(basePrice),
      status,
      occasions: toList(req.body.occasions) ?? [],
      tags: toList(req.body.tags) ?? [],
      patternType: toList(req.body.patternType) ?? [],
      density: req.body.density || undefined, // an empty value means "not set"
      placement: toList(req.body.placement) ?? [],
      mood: toList(req.body.mood) ?? [],
      imageUrl: uploaded.secure_url,
      imagePublicId: uploaded.public_id,
    });
    res.status(201).json({ message: 'Design created', design });
  } catch (err) {
    // The database refused the design, so don't leave the picture orphaned
    await deleteFromCloudinary(uploaded.public_id);
    throw err;
  }
};

// GET /api/designs/admin/all (admin only): every design, including drafts
export const getAllDesignsAdmin = async (req, res) => {
  const designs = await Design.find().populate('category', 'name').sort({ createdAt: -1 });
  res.json({ count: designs.length, designs });
};

// PUT /api/designs/:id (admin only)
export const updateDesign = async (req, res) => {
  const design = await Design.findById(req.params.id);
  if (!design) {
    return res.status(404).json({ message: 'Design not found' });
  }

  const { title, description, category, basePrice, status } = req.body;

  if (category) {
    const categoryExists = await Category.exists({ _id: category });
    if (!categoryExists) {
      return res.status(400).json({ message: 'Category not found' });
    }
    design.category = category;
  }

  // Only change what the admin actually sent
  if (title !== undefined) design.title = title;
  if (description !== undefined) design.description = description;
  if (basePrice !== undefined) design.basePrice = Number(basePrice);
  if (status !== undefined) design.status = status;
  if (req.body.occasions !== undefined) design.occasions = toList(req.body.occasions) ?? [];
  if (req.body.tags !== undefined) design.tags = toList(req.body.tags) ?? [];
  if (req.body.patternType !== undefined) design.patternType = toList(req.body.patternType) ?? [];
  if (req.body.density !== undefined) design.density = req.body.density || undefined;
  if (req.body.placement !== undefined) design.placement = toList(req.body.placement) ?? [];
  if (req.body.mood !== undefined) design.mood = toList(req.body.mood) ?? [];

  // A new picture: upload first, delete the old one only after saving works
  const oldPublicId = design.imagePublicId;
  let uploaded;
  if (req.file) {
    uploaded = await uploadToCloudinary(req.file.buffer);
    design.imageUrl = uploaded.secure_url;
    design.imagePublicId = uploaded.public_id;
  }

  try {
    await design.save();
  } catch (err) {
    if (uploaded) await deleteFromCloudinary(uploaded.public_id);
    throw err;
  }

  if (uploaded && oldPublicId) {
    try {
      await deleteFromCloudinary(oldPublicId);
    } catch (err) {
      console.error('Could not delete old image:', err.message);
    }
  }

  res.json({ message: 'Design updated', design });
};

// DELETE /api/designs/:id (admin only)
export const deleteDesign = async (req, res) => {
  const design = await Design.findById(req.params.id);
  if (!design) {
    return res.status(404).json({ message: 'Design not found' });
  }
  const hasBookings = await Booking.exists({ design: design._id });

  if (hasBookings) {
    return res.status(409).json({
      message: 'This design has bookings and cannot be deleted. Set its status to draft instead.',
    });
  }

  await design.deleteOne();

  if (design.imagePublicId) {
    try {
      await deleteFromCloudinary(design.imagePublicId);
    } catch (err) {
      console.error('Could not delete image:', err.message);
    }
  }

  res.json({ message: 'Design deleted' });
};