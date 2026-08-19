// One-off seed: creates (or updates) a "Food Safari" sample Portfolio project
// modeled on https://www.iprismtech.com/mobile-apps/foodsafari-food-delivery-app-development.html
// so the redesigned ProjectDetails page (Header/About/How It Works/App Features/
// Technologies/App Screens) has real data to render against.
//
// Usage: node scripts/seedFoodSafariSample.js  (run from backend/)

const path = require('path');
const dotenv = require('dotenv');
dotenv.config({ path: path.join(__dirname, '../.env') });

const connectDB = require('../config/db');
const Portfolio = require('../models/Portfolio');
const { generateUniqueSlug } = require('../utils/slugify');

const SAMPLE = {
  title: 'Food Safari - Food Delivery App',
  category: 'Mobile App Development',
  description:
    'Food Safari is a full-fledged food ordering and delivery platform built to provide a seamless dining experience for users, restaurants, and delivery partners. The project is designed as an end-to-end ecosystem, ensuring smooth operations across all stakeholders while focusing on speed, reliability, and convenience. The platform connects customers, restaurants, and delivery riders through a single mobile application supported by a strong backend and real-time data synchronization.',
  status: 'completed',
  demoUrl: '',
  color: 'from-orange-500/20 to-red-500/20',
  index: 0,
  image: {
    url: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&q=80&w=1600',
    publicId: ''
  },
  features: [
    'Restaurant discovery with real-time filters',
    'Smart cart with reorder support',
    'Live delivery tracking end-to-end',
    'Multiple secure payment options',
  ],
  results: [
    { value: '30-60min', label: 'Avg. Delivery Time' },
    { value: '4.2★', label: 'Average Rating' },
    { value: '10K+', label: 'Orders Delivered' },
  ],
  technologies: ['PHP', 'Kotlin', 'Swift', 'SQL', 'Java'],
  howItWorks: [
    { title: 'Browse', description: 'Explore restaurants and cuisines nearby with personalized suggestions.' },
    { title: 'Order', description: 'Add meals to your cart, customize, and place your order securely.' },
    { title: 'Track', description: 'Follow your order in real time until it reaches your doorstep.' },
    { title: 'Enjoy', description: 'Receive hot, fresh meals and enjoy with family or friends.' },
  ],
  appFeatures: [
    { icon: 'UtensilsCrossed', title: 'Restaurant Search', description: 'Find nearby restaurants with filters, reviews, and top picks for your taste.' },
    { icon: 'ShoppingCart', title: 'Smart Cart', description: 'Easily manage, customize, and reorder meals with a simple smart cart system.' },
    { icon: 'MapPin', title: 'Live Tracking', description: 'Track your delivery driver in real-time from pickup to your doorstep.' },
    { icon: 'CreditCard', title: 'Multiple Payments', description: 'Pay your way with COD, debit/credit cards, UPI, and secure wallets.' },
    { icon: 'Star', title: 'Personalized Picks', description: 'Get recommendations based on your order history and preferences.' },
    { icon: 'Clock', title: 'Quick Delivery', description: 'Experience fast delivery with optimized routes and a dedicated fleet.' },
    { icon: 'BookOpen', title: 'Order History', description: 'Easily view past orders and reorder your favorites in seconds.' },
    { icon: 'Phone', title: '24/7 Support', description: 'Round-the-clock customer care for order issues and instant help.' },
  ],
  screenshots: [
    { url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&q=80&w=800', publicId: '' },
    { url: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&q=80&w=800', publicId: '' },
    { url: 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&q=80&w=800', publicId: '' },
  ],
};

async function run() {
  await connectDB();

  let portfolio = await Portfolio.findOne({ title: SAMPLE.title });
  if (portfolio) {
    Object.assign(portfolio, SAMPLE);
    portfolio.updatedAt = Date.now();
    await portfolio.save();
    console.log(`Updated existing sample project: ${portfolio._id} -> "${portfolio.slug}"`);
  } else {
    const slug = await generateUniqueSlug(Portfolio, SAMPLE.title);
    portfolio = await Portfolio.create({ ...SAMPLE, slug });
    console.log(`Created sample project: ${portfolio._id} -> "${portfolio.slug}"`);
  }

  console.log(`View it at /projects/${portfolio.slug}`);
  process.exit(0);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
