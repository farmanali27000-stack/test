// Replaces the old placehold.co sample pictures with henna line art.
// Only designs and categories whose picture is a placehold.co address are changed:
// pictures uploaded by the artist, bookings and reviews are left alone.
// Run with: npm run seed:images
import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import Category from '../models/Category.js';
import Design from '../models/Design.js';
import { artImage } from './artImages.js';

const PLACEHOLDER = /^https:\/\/placehold\.co\//;

const run = async () => {
  try {
    await connectDB();

    const designs = await Design.find({ imageUrl: PLACEHOLDER });
    for (const design of designs) {
      const { imageUrl, imagePublicId } = await artImage(design.title);
      design.imageUrl = imageUrl;
      if (imagePublicId) design.imagePublicId = imagePublicId;
      await design.save();
      console.log(`Design updated: ${design.title}`);
    }

    // A category shows the art of one of its designs (or a mandala if it has none)
    const categories = await Category.find({ imageUrl: PLACEHOLDER });
    for (const category of categories) {
      const example = await Design.findOne({ category: category._id }).sort({ createdAt: 1 });
      category.imageUrl = (await artImage(example?.title ?? category.name)).imageUrl;
      await category.save();
      console.log(`Category updated: ${category.name}`);
    }

    console.log(`Done: ${designs.length} designs and ${categories.length} categories updated`);
  } catch (err) {
    console.error('Replacing pictures failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

run();
