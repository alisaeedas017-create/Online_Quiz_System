const express = require('express');
const { protect, authorize } = require('../middleware/auth.middleware');
const {
  addQuestion,
  updateQuestion,
  deleteQuestion,
} = require('../controllers/question.controller');

const router = express.Router();

router.use(protect);
router.use(authorize('teacher', 'admin'));
router.post('/',     addQuestion);
router.put('/:id',   updateQuestion);
router.delete('/:id', deleteQuestion);

module.exports = router;