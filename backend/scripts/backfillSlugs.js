// One-off migration: backfill `slug` for Gallery (blog) and Job (career)
// documents created before the slug field existed. Safe to re-run — skips
// documents that already have one. (Portfolio has its own script:
// backfillPortfolioSlugs.js — kept separate since it predates this one.)
//
// Usage: node scripts/backfillSlugs.js  (run from backend/)

const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.join(__dirname, '../.env') });

const connectDB = require('../config/db');
const Gallery = require('../models/Gallery');
const Job = require('../models/Job');
const { generateUniqueSlug } = require('../utils/slugify');

async function backfill(Model, label) {
  const docs = await Model.find({ $or: [{ slug: { $exists: false } }, { slug: null }, { slug: '' }] });
  console.log(`${label}: found ${docs.length} document(s) without a slug.`);

  for (const doc of docs) {
    const slug = await generateUniqueSlug(Model, doc.title, doc._id);
    doc.slug = slug;
    await doc.save();
    console.log(`  ${doc._id} -> "${slug}"`);
  }
}

async function run() {
  await connectDB();
  await backfill(Gallery, 'Gallery (blog)');
  await backfill(Job, 'Job (career)');
  console.log('Done.');
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
