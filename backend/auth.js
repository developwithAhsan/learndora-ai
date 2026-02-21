
/**
 * PRODUCTION BACKEND EXAMPLE (Express.js)
 * This file is for reference to satisfy the backend requirement.
 */
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const User = require('./models/User');
const OTP = require('./models/OTP');
const nodemailer = require('nodemailer');

// 1. Initiate OTP Request
router.post('/request-otp', async (req, res) => {
  const { email } = req.body;
  
  // Generate 6-digit code
  const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
  const hashedOtp = await bcrypt.hash(otpCode, 10);
  
  // Save OTP to DB with 5 min expiry
  await OTP.create({
    email,
    hashedOtp,
    expiresAt: new Date(Date.now() + 5 * 60000)
  });

  // Send Email (e.g. using Resend or Nodemailer)
  const transporter = nodemailer.createTransport({ /* SMTP CONFIG */ });
  await transporter.sendMail({
    from: '"EduMind Security" <auth@edumind.ai>',
    to: email,
    subject: "Your Verification Code",
    text: `Your EduMind verification code is: ${otpCode}. It expires in 5 minutes.`
  });

  res.json({ success: true });
});

// 2. Verify OTP
router.post('/verify-otp', async (req, res) => {
  const { email, otp } = req.body;
  const record = await OTP.findOne({ email }).sort({ createdAt: -1 });

  if (!record || record.expiresAt < Date.now()) {
    return res.status(400).json({ error: 'Code expired' });
  }

  const isValid = await bcrypt.compare(otp, record.hashedOtp);
  if (!isValid) return res.status(400).json({ error: 'Invalid code' });

  // Create or Update User
  let user = await User.findOne({ email });
  if (!user) {
    user = await User.create({ email, isVerified: true });
  }

  // Issue JWT
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict'
  });

  res.json({ user, token });
});

// 3. OAuth Handling (Google/GitHub)
// Handled typically by Passport.js strategies
module.exports = router;
