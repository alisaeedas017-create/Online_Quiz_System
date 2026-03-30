const jwt  = require('jsonwebtoken');
const { validationResult } = require('express-validator');
const User = require('../models/User');
const generateToken = (userId) => {
  return jwt.sign(
    { id: userId },
    { expiresIn: process.env.JWT_EXPIRE || '7d' }
  );
};

const register = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Incorrect data',
      errors:  errors.array(),
    });
  }

  const { name, email, password, role } = req.body;
  try {
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'This email address is already registered. Try logging in',
      });
    }

    const user = await User.create({ name, email, password, role });
    const token = generateToken(user._id);
    res.status(201).json({
      success: true,
      message: 'Registration successful! Welcome',
      token,
      user: {
        id:    user._id,
        name:  user.name,
        email: user.email,
        role:  user.role,
      },
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message || 'Server error, please try again',
    });
  }
};

const login = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Incorrect email or password',
      });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Incorrect email or password',
      });
    }

    const token = generateToken(user._id);
    res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id:    user._id,
        name:  user.name,
        email: user.email,
        role:  user.role,
      },
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getMe = async (req, res) => {
  res.status(200).json({
    success: true,
    user:    req.user,
  });
};
module.exports = { register, login, getMe };