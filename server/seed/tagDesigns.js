import 'dotenv/config';
import mongoose from 'mongoose';
import connectDB from '../config/db.js';
import Design from '../models/Design.js';

// Approved tags, matched by exact title. Nothing here deletes data.
const TAGS = {
  'Royal Bridal Mandala': { patternType: ['mandala'], density: 'heavy', placement: ['full-hand'], mood: ['elegant', 'traditional'] },
  'Bridal Peacock': { patternType: ['peacock', 'mandala'], density: 'heavy', placement: ['full-hand'], mood: ['elegant', 'traditional'] },
  'Khaleeji Floral Cuff': { patternType: ['floral'], density: 'medium', placement: ['back-hand', 'wrist'], mood: ['bold', 'traditional'] },
  'Gulf Fingertip Dots': { patternType: ['geometric'], density: 'light', placement: ['fingers'], mood: ['playful', 'traditional'] },
  'Rose Vine Trail': { patternType: ['floral'], density: 'light', placement: ['back-hand'], mood: ['elegant', 'playful'] },
  'Jasmine Wrist Band': { patternType: ['floral'], density: 'light', placement: ['wrist'], mood: ['elegant'] },
  'Tiny Crescent': { patternType: ['minimal'], density: 'light', placement: ['back-hand'], mood: ['modern', 'elegant'] },
  'Single Leaf Line': { patternType: ['minimal'], density: 'light', placement: ['fingers', 'back-hand'], mood: ['modern'] },
  'Flowing Arabic Side Hand': { patternType: ['arabic', 'floral'], density: 'medium', placement: ['back-hand'], mood: ['elegant', 'traditional'] },
  'Arabic Back Hand Classic': { patternType: ['arabic', 'floral'], density: 'medium', placement: ['back-hand', 'wrist'], mood: ['traditional', 'elegant'] },
  floral: { patternType: ['floral', 'arabic'], density: 'medium', placement: ['back-hand'], mood: ['elegant', 'traditional'] },
};

const apply = process.argv.includes('--apply');

const run = async () => {
  try {
    await connectDB();
    const ready = [];
    const problems = [];

    for (const [title, tags] of Object.entries(TAGS)) {
      const docs = await Design.find({ title });
      if (docs.length !== 1) {
        problems.push(`"${title}": found ${docs.length} designs (expected exactly 1)`);
        continue;
      }
      const doc = docs[0];
      doc.set(tags);
      try {
        await doc.validate();
      } catch (err) {
         problems.push(`"${title}": invalid -> ${Object.keys(err.errors ?? {}).join(', ') || err.message}`);
         continue;
      }
      console.log(`OK  ${title}: ${JSON.stringify(tags)}`);
      ready.push(doc);
    }

    const total = await Design.countDocuments();
    const untouched = total - Object.keys(TAGS).length;
    if (untouched > 0) console.log(`NOTE: ${untouched} design(s) in the database are not in the list and will be left alone.`);

    if (problems.length > 0) {
      problems.forEach((p) => console.error(`PROBLEM ${p}`));
      console.error('Nothing was written. Fix the problems above and run again.');
      process.exitCode = 1;
      return;
    }

    if (!apply) {
      console.log(`DRY RUN: ${ready.length} designs would be updated. Add --apply to write.`);
      return;
    }

    for (const doc of ready) await doc.save();
    console.log(`DONE: updated ${ready.length} designs.`);
  } catch (err) {
    console.error('Tagging failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

run();