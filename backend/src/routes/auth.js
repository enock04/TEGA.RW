const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { User } = require('../models');
const { authenticate } = require('../middleware/auth');
const { userValidation } = require('../middleware/validate');
const { generateOTP } = require('../utils/helpers');

router.post('/register', userValidation.register, async (req, res) => {
  try {
    const { firstName, lastName, phone, email, password } = req.body;
    
    const existingUser = await User.findOne({ where: { phone } });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Phone number already registered' });
    }

    const user = await User.create({ firstName, lastName, phone, email, password, role: 'passenger' });

    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET || 'default-secret',
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.status(201).json({ success: true, message: 'Registration successful', data: { user: user.toJSON(), token } });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ success: false, message: 'Registration failed', error: error.message });
  }
});

router.post('/login', userValidation.login, async (req, res) => {
  try {
    const { phone, password } = req.body;
    
    const user = await User.findOne({ where: { phone } });
    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    user.lastLogin = new Date();
    await user.save();

    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET || 'default-secret',
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({ success: true, message: 'Login successful', data: { user: user.toJSON(), token } });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ success: false, message: 'Login failed', error: error.message });
  }
});

router.post('/otp/request', async (req, res) => {
  try {
    const { phone } = req.body;
    if (!phone) return res.status(400).json({ success: false, message: 'Phone number is required' });

    const user = await User.findOne({ where: { phone } });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    const otp = generateOTP();
    user.otp = otp;
    user.otpExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    console.log(`OTP for ${phone}: ${otp}`);
    res.json({ success: true, message: 'OTP sent to your phone', data: { phone } });
  } catch (error) {
    console.error('OTP request error:', error);
    res.status(500).json({ success: false, message: 'Failed to send OTP', error: error.message });
  }
});

router.post('/otp/verify', userValidation.otpLogin, async (req, res) => {
  try {
    const { phone, otp } = req.body;
    const user = await User.findOne({ where: { phone, otp } });
    
    if (!user) return res.status(401).json({ success: false, message: 'Invalid OTP' });
    if (user.otpExpires < new Date()) {
      user.otp = null;
      user.otpExpires = null;
      await user.save();
      return res.status(401).json({ success: false, message: 'OTP has expired' });
    }

    user.otp = null;
    user.otpExpires = null;
    user.lastLogin = new Date();
    await user.save();

    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET || 'default-secret',
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({ success: true, message: 'Login successful', data: { user: user.toJSON(), token } });
  } catch (error) {
    console.error('OTP verification error:', error);
    res.status(500).json({ success: false, message: 'OTP verification failed', error: error.message });
  }
});

router.get('/me', authenticate, async (req, res) => {
  res.json({ success: true, data: { user: req.user.toJSON() } });
});

router.put('/profile', authenticate, userValidation.updateProfile, async (req, res) => {
  try {
    const { firstName, lastName, email } = req.body;
    req.user.firstName = firstName || req.user.firstName;
    req.user.lastName = lastName || req.user.lastName;
    req.user.email = email || req.user.email;
    await req.user.save();
    res.json({ success: true, message: 'Profile updated', data: { user: req.user.toJSON() } });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ success: false, message: 'Failed to update profile', error: error.message });
  }
});

router.post('/change-password', authenticate, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const isValid = await req.user.comparePassword(currentPassword);
    if (!isValid) return res.status(400).json({ success: false, message: 'Current password is incorrect' });

    req.user.password = newPassword;
    await req.user.save();
    res.json({ success: true, message: 'Password changed successfully' });
  } catch (error) {
    console.error('Password change error:', error);
    res.status(500).json({ success: false, message: 'Failed to change password', error: error.message });
  }
});

module.exports = router;

