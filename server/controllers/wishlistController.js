import Wishlist from '../models/Wishlist.js';
import Design from '../models/Design.js';

// GET /api/wishlist (logged-in users): my saved designs
export const getMyWishlist = async (req, res) => {
  const wishlist = await Wishlist.findOne({ user: req.user._id }).populate({
    path: 'designs',
    match: { status: 'active' }, // hidden designs are left out of the list
    select: 'title imageUrl basePrice occasions category',
    populate: { path: 'category', select: 'name' },
  });

  const designs = wishlist ? wishlist.designs : [];
  res.json({ count: designs.length, designs });
};

// POST /api/wishlist/:designId
export const addToWishlist = async (req, res) => {
  const design = await Design.findOne({ _id: req.params.designId, status: 'active' }).select('_id');
  if (!design) {
    return res.status(404).json({ message: 'Design not found' });
  }

  // $addToSet adds the id only if it is not already in the list.
  // upsert: true creates the user's wishlist the first time.
  // timestamps: false stops Mongoose from also setting updatedAt on every call,
  // so modifiedCount is above 0 only when the design was really added.
  const addDesign = () =>
    Wishlist.updateOne(
      { user: req.user._id },
      { $addToSet: { designs: design._id } },
      { upsert: true, timestamps: false }
    );

  let result;
  try {
    result = await addDesign();
  } catch (err) {
    // Two first-time requests at once can both try to create the list: the loser retries
    if (err.code !== 11000) throw err;
    result = await addDesign();
  }

  const added = result.upsertedCount > 0 || result.modifiedCount > 0;
  res
    .status(added ? 201 : 200)
    .json({ message: added ? 'Added to wishlist' : 'Already in your wishlist' });
};

// DELETE /api/wishlist/:designId
export const removeFromWishlist = async (req, res) => {
  // The filter only matches the user's own list, and only if it contains this design
  const result = await Wishlist.updateOne(
    { user: req.user._id, designs: req.params.designId },
    { $pull: { designs: req.params.designId } }
  );

  if (result.modifiedCount === 0) {
    return res.status(404).json({ message: 'Design is not in your wishlist' });
  }
  res.json({ message: 'Removed from wishlist' });
};
