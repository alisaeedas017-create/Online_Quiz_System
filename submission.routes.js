const express = require('express');
const { protect, authorize } = require('../middleware/auth.middleware');
const {
  submitQuiz,
  getMySubmissions,
  getSubmissionById,
  getQuizSubmissions,
} = require('../controllers/submission.controller');

const router = express.Router();

router.use(protect);
router.post('/',  authorize('student'), submitQuiz);
router.get('/my', authorize('student'), getMySubmissions);
router.get('/quiz/:quizId', authorize('teacher', 'admin'), getQuizSubmissions);
router.get('/:id', getSubmissionById);

module.exports = router;
