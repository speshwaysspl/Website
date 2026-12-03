const mongoose = require('mongoose');

const portfolioSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  slug: {
    type: String,
    unique: true,
    sparse: true,
    index: true
  },
  category: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  status: {
    type: String,
    enum: ['upcoming', 'in_progress', 'completed'],
    default: 'upcoming'
  },
  hideTitle: {
    type: Boolean,
    default: false
  },
  projectType: {
    type: String,
    enum: ['app', 'website'],
    default: 'app'
  },
  demoUrl: {
    type: String,
    default: ''
  },
  videoUrl: {
    type: String,
    default: ''
  },
  playStoreUrl: {
    type: String,
    default: ''
  },
  appStoreUrl: {
    type: String,
    default: ''
  },
  features: [{
    type: String,
    trim: true
  }],
  results: [{
    value: { type: String, trim: true },
    label: { type: String, trim: true }
  }],
  technologies: [{
    type: String,
    trim: true
  }],
  howItWorks: [{
    title: { type: String, trim: true },
    description: { type: String, trim: true }
  }],
  appFeatures: [{
    icon: { type: String, trim: true, default: 'Sparkles' },
    title: { type: String, trim: true },
    description: { type: String, trim: true }
  }],
  color: {
    type: String,
    default: 'from-blue-500/20 to-cyan-500/20'
  },
  index: {
    type: Number,
    default: 0
  },
  image: {
    url: {
      type: String,
      default: ''
    },
    publicId: {
      type: String,
      default: ''
    }
  },
  screenshots: [{
    url: {
      type: String,
      default: ''
    },
    publicId: {
      type: String,
      default: ''
    }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Portfolio', portfolioSchema);

