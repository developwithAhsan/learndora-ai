
/**
 * PRODUCTION DATABASE SCHEMA EXAMPLE (Mongoose)
 */
const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  name: { type: String },
  googleId: { type: String },
  githubId: { type: String },
  plan: { type: String, enum: ['Free', 'Pro'], default: 'Free' },
  isVerified: { type: Boolean, default: false },
  storageUsed: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

const OTPSchema = new mongoose.Schema({
  email: { type: String, required: true },
  hashedOtp: { type: String, required: true },
  expiresAt: { type: Date, required: true },
  attempts: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = {
  User: mongoose.model('User', UserSchema),
  OTP: mongoose.model('OTP', OTPSchema)
};
