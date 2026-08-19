// One-off migration: backfill `slug` for Portfolio documents created before
// the slug field existed. Safe to re-run — skips documents that already have one.
//
// Usage: node scripts/backfillPortfolioSlugs.js  (run from backend/)

const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.join(__dirname, '../.env') });

const connectDB = require('../config/db');
const Portfolio = require('../models/Portfolio');
const { generateUniqueSlug } = require('../utils/slugify');

async function run() {
  await connectDB();

  const portfolios = await Portfolio.find({ $or: [{ slug: { $exists: false } }, { slug: null }, { slug: '' }] });
  console.log(`Found ${portfolios.length} portfolio(s) without a slug.`);

  for (const portfolio of portfolios) {
    const slug = await generateUniqueSlug(Portfolio, portfolio.title, portfolio._id);
    portfolio.slug = slug;
    await portfolio.save();
    console.log(`  ${portfolio._id} -> "${slug}"`);
  }

  console.log('Done.');
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
