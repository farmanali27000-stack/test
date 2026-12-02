import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import Category from '../models/Category.js';
import Design from '../models/Design.js';
import Booking from '../models/Booking.js';
import { artImage } from './artImages.js';

const categories = [
  { name: 'Bridal', description: 'Full hands and feet designs for weddings' },
  { name: 'Khaleeji', description: 'Traditional Gulf style with bold floral patterns' },
  { name: 'Floral', description: 'Soft flowers, vines and leaves' },
  { name: 'Minimal', description: 'Small, simple designs for everyday wear' },
  { name: 'Arabic', description: 'Flowing Arabic-style patterns' },
];

// "category" here is the category NAME; we swap it for the real id below
const designs = [
  {
    category: 'Bridal',
    title: 'Royal Bridal Mandala',
    basePrice: 60,
    occasions: ['wedding'],
    tags: ['mandala', 'full hand', 'detailed'],
  },
  {
    category: 'Bridal',
    title: 'Bridal Peacock',
    basePrice: 55,
    occasions: ['wedding', 'engagement'],
    tags: ['peacock', 'detailed'],
  },
  {
    category: 'Khaleeji',
    title: 'Khaleeji Floral Cuff',
    basePrice: 25,
    occasions: ['eid', 'party'],
    tags: ['floral', 'cuff'],
  },
  {
    category: 'Khaleeji',
    title: 'Gulf Fingertip Dots',
    basePrice: 12,
    occasions: ['eid', 'casual'],
    tags: ['dots', 'fingers'],
  },
  {
    category: 'Floral',
    title: 'Rose Vine Trail',
    basePrice: 20,
    occasions: ['party', 'casual'],
    tags: ['rose', 'vine'],
  },
  {
    category: 'Floral',
    title: 'Jasmine Wrist Band',
    basePrice: 15,
    occasions: ['eid', 'engagement'],
    tags: ['jasmine', 'wrist'],
  },
  {
    category: 'Minimal',
    title: 'Tiny Crescent',
    basePrice: 8,
    occasions: ['casual', 'eid'],
    tags: ['moon', 'small'],
  },
  {
    category: 'Minimal',
    title: 'Single Leaf Line',
    basePrice: 6,
    occasions: ['casual'],
    tags: ['leaf', 'line'],
  },
  {
    category: 'Arabic',
    title: 'Flowing Arabic Side Hand',
    basePrice: 30,
    occasions: ['party', 'eid', 'engagement'],
    tags: ['flowing', 'side hand'],
  },
  {
    category: 'Arabic',
    title: 'Arabic Back Hand Classic',
    basePrice: 35,
    occasions: ['wedding', 'party'],
    tags: ['back hand', 'classic'],
  },
];

const seed = async () => {
  try {
    await connectDB();

    // Seeding deletes every design, which would leave existing bookings pointing at nothing
    const bookingCount = await Booking.countDocuments();
    if (bookingCount > 0 && !process.argv.includes('--force')) {
      console.error(
        `There are ${bookingCount} bookings in this database. Seeding would delete the designs they use.`
      );
      console.error('Use "npm run seed:images" to only refresh the pictures, or add --force.');
      process.exitCode = 1;
      return;
    }

    // WARNING: this clears ALL categories and designs before adding the samples
    await Design.deleteMany({});
    await Category.deleteMany({});

    // Each category shows the art of its first sample design
    const createdCategories = await Category.insertMany(
      await Promise.all(
        categories.map(async (c) => {
          const example = designs.find((d) => d.category === c.name);
          return { ...c, imageUrl: (await artImage(example?.title ?? c.name)).imageUrl };
        })
      )
    );

    // Map: "Bridal" -> its database id
    const idByName = {};
    createdCategories.forEach((c) => {
      idByName[c.name] = c._id;
    });

    await Design.insertMany(
      await Promise.all(
        designs.map(async (d) => ({
          ...d,
          category: idByName[d.category],
          description: `${d.title} - a sample henna design.`,
          ...(await artImage(d.title)),
        }))
      )
    );

    console.log(`Seeded ${createdCategories.length} categories and ${designs.length} designs`);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seed();
