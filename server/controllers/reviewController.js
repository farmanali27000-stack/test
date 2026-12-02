import mongoose from 'mongoose';
import Review from '../models/Review.js';
import Booking from '../models/Booking.js';

// POST /api/reviews (logged-in users): review one of MY completed bookings
export const createReview = async (req, res) => {
  const { booking: bookingId, rating, comment } = req.body;

  // Searching by id AND owner means someone else's booking looks "not found"
  const booking = await Booking.findOne({ _id: bookingId, user: req.user._id });
  if (!booking) {
    return res.status(404).json({ message: 'Booking not found' });
  }
  if (booking.status !== 'completed') {
    return res.status(400).json({ message: 'You can only review a completed appointment' });
  }

  try {
    // isApproved is not set here, so the model's default (false) applies
    const review = await Review.create({
      user: req.user._id,
      design: booking.design,
      booking: booking._id,
      rating: Number(rating),
      comment,
    });
    await review.populate('design', 'title');
    res.status(201).json({
      message: 'Review submitted. It will appear after the artist approves it.',
      review,
    });
  } catch (err) {
    // The unique index on "booking" says this appointment already has a review
    if (err.code === 11000 && err.keyPattern?.booking) {
      return res.status(409).json({ message: 'You have already reviewed this appointment' });
    }
    throw err;
  }
};

// GET /api/reviews/design/:designId (public): APPROVED reviews of one design plus the average
export const getDesignReviews = async (req, res) => {
  const { designId } = req.params;

  const [reviews, stats] = await Promise.all([
    Review.find({ design: designId, isApproved: true })
      .populate('user', 'name') // the reviewer's name only, never the email
      .select('rating comment createdAt user')
      .sort({ createdAt: -1 })
      .limit(50),
    Review.aggregate([
      // aggregate() does not convert ids by itself, so we do it
      { $match: { design: new mongoose.Types.ObjectId(designId), isApproved: true } },
      { $group: { _id: null, average: { $avg: '$rating' }, count: { $sum: 1 } } },
    ]),
  ]);

  const summary = stats[0]
    ? { averageRating: Math.round(stats[0].average * 10) / 10, reviewCount: stats[0].count }
    : { averageRating: 0, reviewCount: 0 };

  res.json({ summary, reviews });
};

// GET /api/reviews/mine (logged-in users): the reviews I have written, with their approval status
export const getMyReviews = async (req, res) => {
  const reviews = await Review.find({ user: req.user._id })
    .populate('design', 'title imageUrl')
    .sort({ createdAt: -1 });

  res.json({ count: reviews.length, reviews });
};

// GET /api/reviews (admin only): all reviews. Optional filter: ?approved=false
export const getAllReviewsAdmin = async (req, res) => {
  const filter = {};
  if (req.query.approved !== undefined) {
    filter.isApproved = req.query.approved === 'true';
  }

  const reviews = await Review.find(filter)
    .populate('user', 'name email')
    .populate('design', 'title')
    .sort({ createdAt: -1 })
    .limit(100);

  res.json({ count: reviews.length, reviews });
};

// PATCH /api/reviews/:id/approve (admin only)
export const approveReview = async (req, res) => {
  const review = await Review.findByIdAndUpdate(
    req.params.id,
    { isApproved: true },
    { returnDocument: 'after' } // reply with the updated review
  );
  if (!review) {
    return res.status(404).json({ message: 'Review not found' });
  }
  res.json({ message: 'Review approved', review });
};

// DELETE /api/reviews/:id (admin only): remove an inappropriate review
export const deleteReview = async (req, res) => {
  const review = await Review.findByIdAndDelete(req.params.id);
  if (!review) {
    return res.status(404).json({ message: 'Review not found' });
  }
  res.json({ message: 'Review deleted' });
};
