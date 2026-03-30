const express  = require('express');
const { body } = require('express-validator');   
const { register, login, getMe } = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth.middleware');
const router = express.Router();

router.post(
  '/register',
  [
    body('name')
      .notEmpty().withMessage('Name required')
      .isLength({ min: 2 }).withMessage('The name must be at least two letters long'),

    body('email')
      .isEmail().withMessage('The email format is incorrect')
      .normalizeEmail(), 
    body('password')
      .isLength({ min: 6 }).withMessage('The password must be at least 6 characters long'),

    body('role')
      .optional()                              
      .isIn(['admin', 'teacher', 'student'])
      .withMessage('The role should be admin أو teacher أو student'),
  ],

);
router.post(
  '/login',
  [
    body('email')
      .isEmail().withMessage('The email format is incorrect'),

    body('password')
      .notEmpty().withMessage('Password required'),
  ],
  login
);
router.get('/me', protect, getMe);

module.exports = router;