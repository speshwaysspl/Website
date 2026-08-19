const mongoose = require('mongoose');
const Job = require('../models/Job');
const { generateUniqueSlug } = require('../utils/slugify');

// @desc    Get all jobs (optionally only open)
// @route   GET /api/jobs
// @access  Public
const getJobs = async (req, res) => {
  try {
    const { status } = req.query;
    const query = {};
    if (status) query.status = status;
    const jobs = await Job.find(query).sort({ index: 1, postedAt: -1 });
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single job
// @route   GET /api/jobs/:id
// @access  Public
const getJob = async (req, res) => {
  try {
    const param = req.params.id;
    let job = await Job.findOne({ slug: param });
    if (!job && mongoose.isValidObjectId(param)) {
      job = await Job.findById(param);
    }
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    if (job.jobNumber == null || !job.slug) {
      try {
        if (job.jobNumber == null) {
          const last = await Job.findOne().sort({ jobNumber: -1 }).select('jobNumber');
          job.jobNumber = (last?.jobNumber || 0) + 1;
        }
        if (!job.slug) {
          job.slug = await generateUniqueSlug(Job, job.title, job._id);
        }
        await job.save();
      } catch (e) {}
    }
    res.json(job);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create job
// @route   POST /api/jobs
// @access  Private/Admin
const createJob = async (req, res) => {
  try {
    const last = await Job.findOne().sort({ jobNumber: -1 }).select('jobNumber');
    const nextNumber = (last?.jobNumber || 0) + 1;

    const job = new Job({
      ...req.body,
      jobNumber: nextNumber,
      slug: await generateUniqueSlug(Job, req.body.title),
      postedAt: Date.now(),
      updatedAt: Date.now(),
    });
    const createdJob = await job.save();
    res.status(201).json(createdJob);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Update job
// @route   PUT /api/jobs/:id
// @access  Private/Admin
const updateJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    Object.assign(job, req.body);
    if (!job.slug) {
      job.slug = await generateUniqueSlug(Job, job.title, job._id);
    }
    job.updatedAt = Date.now();
    const updatedJob = await job.save();
    res.json(updatedJob);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Delete job
// @route   DELETE /api/jobs/:id
// @access  Private/Admin
const deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    await job.deleteOne();
    res.json({ message: 'Job removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  getJobs,
  getJob,
  createJob,
  updateJob,
  deleteJob,
};
