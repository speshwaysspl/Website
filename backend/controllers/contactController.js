const Contact = require('../models/Contact');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const sendEmail = require('../utils/email');
const { layout, infoTable, messageBlock, esc, nl2br, SITE } = require('../utils/emailTemplate');

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  // Accept only PDF, DOC, DOCX files
  const allowedTypes = /pdf|doc|docx/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (mimetype && extname) {
    return cb(null, true);
  } else {
    cb(new Error('Only PDF, DOC, and DOCX files are allowed for resume uploads'));
  }
};

// Reply attachments: one PDF, kept in memory and emailed (never written to disk).
const replyUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf' && /\.pdf$/i.test(file.originalname)) return cb(null, true);
    cb(new Error('Only PDF files can be attached'));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: fileFilter
});

// @desc    Submit contact form
// @route   POST /api/contact/submit
// @access  Public
const submitContact = async (req, res) => {
  try {
    const { name, email, phone, subject, message, type, estimate } = req.body;

    // Validate required fields based on type
    if (type === 'resume') {
      // For resume submissions, resume file is required
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: 'Resume file is required for job applications'
        });
      }
      // Name, email, and subject are required, message is optional
      if (!name || !name.trim() || !email || !email.trim() || !subject || !subject.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Name, email, and position are required fields'
        });
      }
    } else {
      // For regular contact, all fields except phone are required
      if (!name || !name.trim() || !email || !email.trim() || !subject || !subject.trim() || !message || !message.trim()) {
        return res.status(400).json({
          success: false,
          message: 'Please provide all required fields'
        });
      }
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address'
      });
    }

    // Create contact submission
    const contactData = {
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone ? phone.trim() : '',
      subject: subject.trim(),
      message: message && message.trim() ? message.trim() : (type === 'resume' ? 'No additional message provided.' : ''),
      type: ['contact', 'resume', 'message', 'estimate'].includes(type) ? type : 'contact'
    };

    // Structured project estimate from the Home page estimate tool
    if (type === 'estimate' && estimate && typeof estimate === 'object') {
      const str = (v) => (typeof v === 'string' ? v.trim().slice(0, 200) : '');
      const list = (v) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string' && x.trim()).slice(0, 30).map((x) => x.trim().slice(0, 100)) : []);
      contactData.estimate = {
        projectType: str(estimate.projectType),
        features: list(estimate.features),
        customFeatures: list(estimate.customFeatures),
        design: str(estimate.design),
        timeline: str(estimate.timeline),
        size: str(estimate.size)
      };
    }

    // Handle file upload if present
    if (req.file) {
      contactData.resume = {
        filename: req.file.filename,
        originalName: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
        path: req.file.path,
        url: `/uploads/${req.file.filename}`
      };
    }

    const contact = await Contact.create(contactData);

    // If a resume was uploaded, send a professional email to admin
    if (req.file && type === 'resume') {
      const resumeUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
      const companyName = 'Speshway Solutions';
      const submissionDate = new Date().toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });
      
      try {
        await sendEmail({
          to: process.env.ADMIN_EMAIL,
          subject: `Speshway Solutions - New Job Application: ${subject}`,
          html: layout({
            preheader: `New application from ${name} for ${subject}`,
            title: 'New job application',
            intro: `<strong>${esc(name)}</strong> applied through the website.`,
            body: infoTable([
              ['Position', esc(subject)],
              ['Name', esc(name)],
              ['Email', `<a href="mailto:${esc(email)}" style="color:#144a58;">${esc(email)}</a>`],
              ['Phone', esc(phone || '')],
              ['Submitted', submissionDate],
              ['Message', message ? nl2br(message) : ''],
            ]),
            cta: { label: 'Download resume', href: resumeUrl },
            note: 'You can also review this application in Admin → Submissions.',
          }),
          attachments: [
            {
              filename: req.file.originalname,
              path: req.file.path,
            },
          ],
        });
      } catch (emailError) {
        console.error('Email sending error:', emailError);
        // We don't want to block the user response if email fails
      }
    }

    res.status(201).json({
      success: true,
      message: 'Your message has been submitted successfully',
      data: contact
    });
  } catch (error) {
    console.error('Contact submission error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to submit contact form',
      error: error.message
    });
  }
};

// @desc    Get all contact submissions (admin only)
// @route   GET /api/contact/submissions
// @access  Private/Admin
const getSubmissions = async (req, res) => {
  try {
    const submissions = await Contact.find().sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: submissions.length,
      data: submissions
    });
  } catch (error) {
    console.error('Get submissions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve submissions',
      error: error.message
    });
  }
};

// @desc    Get single submission
// @route   GET /api/contact/submission/:id
// @access  Private/Admin
const getSubmission = async (req, res) => {
  try {
    const submission = await Contact.findById(req.params.id);
    
    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found'
      });
    }
    
    res.status(200).json({
      success: true,
      data: submission
    });
  } catch (error) {
    console.error('Get submission error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve submission',
      error: error.message
    });
  }
};

// @desc    Update submission status
// @route   PUT /api/contact/submission/:id/status
// @access  Private/Admin
const updateSubmissionStatus = async (req, res) => {
  try {
    const { status } = req.body;
    
    const submission = await Contact.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    
    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found'
      });
    }
    
    res.status(200).json({
      success: true,
      message: 'Submission status updated successfully',
      data: submission
    });
  } catch (error) {
    console.error('Update submission status error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update submission status',
      error: error.message
    });
  }
};

// @desc    Reply to submission
// @route   POST /api/contact/submission/:id/reply
// @access  Private/Admin
const replyToSubmission = async (req, res) => {
  try {
    const { message } = req.body;
    const submission = await Contact.findById(req.params.id);
    
    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found'
      });
    }

    if (!message || !message.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Reply message is required'
      });
    }

    // Get admin user info
    const adminName = req.user?.name || 'Admin';
    const adminEmail = req.user?.email || process.env.FROM_EMAIL;

    // Add reply to submission
    const attachment = req.file
      ? { filename: req.file.originalname.replace(/[^A-Za-z0-9._() -]/g, '_').slice(0, 120), content: req.file.buffer, contentType: 'application/pdf' }
      : null;

    submission.replies.push({
      message: message.trim(),
      repliedBy: adminName,
      attachmentName: attachment ? attachment.filename : undefined
    });

    // Update status to replied
    submission.status = 'replied';

    await submission.save();

    // Send email to the submitter
    let emailSent = false;
    try {
      const replySubject = submission.subject 
        ? `Speshway Solutions - Re: ${submission.subject}` 
        : 'Speshway Solutions';

      const companyName = 'Speshway Solutions';
      const currentDate = new Date().toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
      });

      await sendEmail({
        to: submission.email,
        subject: replySubject,
        attachments: attachment ? [attachment] : undefined,
        html: layout({
          preheader: `A reply from Speshway Solutions about "${submission.subject || 'your enquiry'}"`,
          title: `Hi ${submission.name.split(' ')[0]}, here's our reply`,
          intro: `Thanks for contacting Speshway Solutions. Here's our response to your ${submission.type === 'estimate' ? 'project estimate request' : 'message'}.`,
          body:
            messageBlock(message.trim()) +
            (attachment ? `<p style="margin:0 0 20px;font:600 14px sans-serif;color:#144a58;">📎 Attached: ${esc(attachment.filename)}</p>` : '') +
            infoTable([
              ['Your request', esc(submission.subject)],
              ['Received', new Date(submission.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })],
              ['Reference', esc(String(submission._id).slice(-8).toUpperCase())],
            ]),
          cta: { label: 'Visit speshway.com', href: SITE },
          note: 'Just reply to this email if you have any questions. A real person on our team will get back to you.',
        })
      });
      emailSent = true;
    } catch (emailError) {
      console.error('Email sending error:', emailError);
      // Don't fail the request if email fails, but log it
    }

    res.status(200).json({
      success: true,
      emailSent,
      message: emailSent ? 'Reply sent successfully' : 'Reply saved, but the email could not be sent',
      data: submission
    });
  } catch (error) {
    console.error('Reply to submission error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to send reply',
      error: error.message
    });
  }
};

// @desc    Delete submission
// @route   DELETE /api/contact/submission/:id
// @access  Private/Admin
const deleteSubmission = async (req, res) => {
  try {
    const submission = await Contact.findById(req.params.id);
    
    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found'
      });
    }
    
    // Delete associated resume file if exists
    if (submission.resume && submission.resume.path) {
      fs.unlink(submission.resume.path, (err) => {
        if (err) console.error('Error deleting resume file:', err);
      });
    }
    
    await submission.deleteOne();
    
    res.status(200).json({
      success: true,
      message: 'Submission deleted successfully'
    });
  } catch (error) {
    console.error('Delete submission error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete submission',
      error: error.message
    });
  }
};

// @desc    Delete all submissions
// @route   DELETE /api/contact/submissions
// @access  Private/Admin
const deleteAllSubmissions = async (req, res) => {
  try {
    const submissions = await Contact.find({}, 'resume');

    for (const submission of submissions) {
      if (submission.resume && submission.resume.path) {
        fs.unlink(submission.resume.path, (err) => {
          if (err) console.error('Error deleting resume file:', err);
        });
      }
    }

    const result = await Contact.deleteMany({});

    res.status(200).json({
      success: true,
      message: 'All submissions deleted successfully',
      deletedCount: result.deletedCount
    });
  } catch (error) {
    console.error('Delete all submissions error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete submissions',
      error: error.message
    });
  }
};

module.exports = {
  submitContact,
  getSubmissions,
  getSubmission,
  updateSubmissionStatus,
  replyToSubmission,
  deleteSubmission,
  deleteAllSubmissions,
  upload,
  replyUpload
};
