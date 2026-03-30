const jwt  = require('jsonwebtoken');
const User = require('../models/User');
const protect = async (req, res, next) => {
  let token;
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
        
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'You are not authorized to access this site. Please log in first',
    });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id).select('-password');

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'The user who owns this token does not exist',
      });
    }
    next();

  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'The token is invalid or expired. Please log in again',
    });
  }
};

const authorize = (...roles) => {

  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Your current role (${req.user.role}) He does not have access to this resource`,
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
