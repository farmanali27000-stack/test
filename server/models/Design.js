import mongoose from 'mongoose';
import { PATTERN_TYPES, DENSITIES, PLACEMENTS, MOODS, OCCASIONS } from '../utils/styleOptions.js';

const designSchema = new mongoose.Schema(
  {
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    title: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    imageUrl: { type: String, required: true },
    imagePublicId: { type: String },
    basePrice: { type: Number, required: true, min: 0 },
    occasions: [{ type: String, enum: OCCASIONS }],
    patternType: [{ type: String, enum: PATTERN_TYPES }],
    density: { type: String, enum: DENSITIES },
    placement: [{ type: String, enum: PLACEMENTS }],
    mood: [{ type: String, enum: MOODS }],
    tags: [{ type: String, lowercase: true, trim: true }],
    status: { type: String, enum: ['active', 'draft'], default: 'active' },
  },
  { timestamps: true }
);

export default mongoose.model('Design', designSchema);
