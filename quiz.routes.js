const express = require('express');
const { protect, authorize } = require('../middleware/auth.middleware');
const {
  getAllQuizzes,
  getQuizById,
  createQuiz,
  updateQuiz,
  togglePublish,
  deleteQuiz,
} = require('../controllers/quiz.controller');

const router = express.Router();
router.use(protect);
router.get('/',  getAllQuizzes);
router.post('/', authorize('teacher', 'admin'), createQuiz);
router.get('/:id',            getQuizById);
router.put('/:id',            authorize('teacher', 'admin'), updateQuiz);
router.patch('/:id/publish',  authorize('teacher', 'admin'), togglePublish);
router.delete('/:id',         authorize('teacher', 'admin'), deleteQuiz);

module.exports = router;