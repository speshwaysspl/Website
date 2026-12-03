const { layout } = require('../utils/emailTemplate');
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const sendEmail = require('../utils/email');
const crypto = require('crypto');

// Generate JWT
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: '30d',
  });
};

// @desc    Register a new user (always role: user)
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const userExists = await User.findOne({ email });

    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({
      name,
      email,
      password,
      role: 'user',
    });

    if (user) {
      res.status(201).json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Auth user & get token
// @route   POST /api/auth/login
// @access  Public
const authUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const isPasswordMatch = await user.matchPassword(password);

    if (isPasswordMatch) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token: generateToken(user._id),
      });
    } else {
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { registerUser, authUser, getMe };

const requestPasswordResetOtp = async (req, res) => {
  const { email } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    user.resetOtp = otp;
    user.resetOtpExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();
    const html = layout({
      preheader: `Your Speshway admin verification code is ${otp}`,
      title: 'Your password reset code',
      intro: 'Use this code to reset your Speshway admin password. It expires in 10 minutes.',
      body: `<div style="margin:8px 0 24px;padding:20px;text-align:center;background:#eef7fc;border-radius:14px;font:700 34px/1 'Courier New',monospace;letter-spacing:10px;color:#010110;">${otp}</div>`,
      note: "If you didn't request this, you can safely ignore this email. Your password won't change.",
    });
    try {
      await sendEmail({ to: email, subject: 'Your Speshway password reset code', html });
    } catch (e) {
      return res.status(500).json({ message: 'Failed to send email' });
    }
    res.json({ message: 'OTP sent' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const verifyPasswordResetOtp = async (req, res) => {
  const { email, otp } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user || !user.resetOtp || !user.resetOtpExpires) {
      return res.status(400).json({ message: 'Invalid reset request' });
    }
    if (user.resetOtp !== String(otp)) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }
    if (user.resetOtpExpires.getTime() < Date.now()) {
      return res.status(400).json({ message: 'OTP expired' });
    }
    return res.json({ verified: true });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const resetPasswordWithOtp = async (req, res) => {
  const { email, otp, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user || !user.resetOtp || !user.resetOtpExpires) {
      return res.status(400).json({ message: 'Invalid reset request' });
    }
    if (user.resetOtp !== String(otp)) {
      return res.status(400).json({ message: 'Invalid OTP' });
    }
    if (user.resetOtpExpires.getTime() < Date.now()) {
      return res.status(400).json({ message: 'OTP expired' });
    }
    user.password = password;
    user.resetOtp = null;
    user.resetOtpExpires = null;
    await user.save();
    res.json({ message: 'Password reset successful' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports.requestPasswordResetOtp = requestPasswordResetOtp;
module.exports.verifyPasswordResetOtp = verifyPasswordResetOtp;
module.exports.resetPasswordWithOtp = resetPasswordWithOtp;
