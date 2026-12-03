const express = require('express');
const router = express.Router();
const {
  submitContact,
  getSubmissions,
  getSubmission,
  updateSubmissionStatus,
  replyToSubmission,
  deleteSubmission,
  deleteAllSubmissions,
  upload,
  replyUpload
} = require('../controllers/contactController');
const { protect, admin } = require('../middleware/authMiddleware');

// Public routes
router.post('/submit', upload.single('resume'), submitContact);

// Admin routes (protected)
router.get('/submissions', protect, admin, getSubmissions);
router.get('/submission/:id', protect, admin, getSubmission);
router.put('/submission/:id/status', protect, admin, updateSubmissionStatus);
router.post('/submission/:id/reply', protect, admin, (req, res, next) => {
  replyUpload.single('attachment')(req, res, (err) => {
    if (err) return res.status(400).json({ success: false, message: err.code === 'LIMIT_FILE_SIZE' ? 'PDF must be 10 MB or smaller' : err.message });
    next();
  });
}, replyToSubmission);
router.delete('/submission/:id', protect, admin, deleteSubmission);
router.delete('/submissions', protect, admin, deleteAllSubmissions);

module.exports = router;