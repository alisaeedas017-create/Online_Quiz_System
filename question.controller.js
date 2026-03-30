const Question = require('../models/Question');
const Quiz     = require('../models/Quiz');
const checkQuizOwnership = async (quizId, userId, userRole) => {
const quiz = await Quiz.findById(quizId);

  if (!quiz) return { status: 404, message: 'The quiz is not available' };

  if (
    quiz.createdBy.toString() !== userId.toString() &&
    userRole !== 'admin'
  ) {
    return { status: 403, message: 'You do not have permission to edit this quiz' };
  }

  return null;
};
const addQuestion = async (req, res) => {
  try {
    const { quizId, text, type, options, points, order } = req.body;
    const ownershipError = await checkQuizOwnership(quizId, req.user._id, req.user.role);
    if (ownershipError) {
      return res.status(ownershipError.status).json({
        success: false,
        message: ownershipError.message,
      });
    }
    const hasCorrectAnswer = options && options.some((o) => o.isCorrect === true);
    if (!hasCorrectAnswer) {
      return res.status(400).json({
        success: false,
        message: 'At least one correct answer must be selected',
      });
    }

    const question = await Question.create({
      quiz: quizId,
      text,
      type,
      options,
      points,
      order,
    });

    res.status(201).json({
      success: true,
      message: 'The question was added successfully',
      data:    question,
    });

  } catch (err) {
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({ success: false, message: err.message });
  }
};

const updateQuestion = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id).populate('quiz', 'createdBy');

    if (!question) {
      return res.status(404).json({ success: false, message: 'The question does not exist' });
    }
    if (
      question.quiz.createdBy.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'You do not have the authority to edit this question',
      });
    }

    const updated = await Question.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'The question has been successfully modified',
      data:    updated,
    });

  } catch (err) {
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors).map((e) => e.message);
      return res.status(400).json({ success: false, message: messages.join(', ') });
    }
    res.status(500).json({ success: false, message: err.message });
  }
};
const deleteQuestion = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id).populate('quiz', 'createdBy');

    if (!question) {
      return res.status(404).json({ success: false, message: 'The question does not exist' });
    }
    if (
      question.quiz.createdBy.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'You do not have the authority to delete this question',
      });
    }

    await question.deleteOne();

    res.status(200).json({
      success: true,
      message: 'The question was successfully deleted',
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = { addQuestion, updateQuestion, deleteQuestion };