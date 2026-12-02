import Design from '../models/Design.js';
import { calculateEstimate } from '../utils/pricing.js';

// GET /api/pricing/estimate?design=<id>&hennaType=black (public)
export const getEstimate = async (req, res) => {
  const { design: designId, hennaType } = req.query;

  // Only active designs can be booked, so only they get an estimate
  const design = await Design.findOne({ _id: designId, status: 'active' }).select(
    'title basePrice'
  );
  if (!design) {
    return res.status(404).json({ message: 'Design not found' });
  }

  const estimate = calculateEstimate(design.basePrice, hennaType);

  res.json({ design: { id: design._id, title: design.title }, ...estimate });
};
