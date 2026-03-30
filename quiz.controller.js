const Quiz     = require('../models/Quiz');
const Question = require('../models/Question');
const getAllQuizzes = async (req, res) => {
  try {
    const filter = req.user.role === 'student'
      ? { isPublished: true }
      : {};

    const quizzes = await Quiz.find(filter)
      .populate('createdBy', 'name email') 
      .sort({ createdAt: -1 });          
    res.status(200).json({
      success: true,
      count:   quizzes.length,
      data:    quizzes,
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getQuizById = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('questions');
    if (!quiz) {
      return res.status(404).json({
        success: false,
        message: 'The quiz is not available',
      });
    }

    if (req.user.role === 'student' && !quiz.isPublished) {
      return res.status(403).json({
        success: false,
        message: 'This quiz is not yet available',
      });
    }

    res.status(200).json({ success: true, data: quiz });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const createQuiz = async (req, res) => {
  try {
    const { title, description, duration, passingScore, category } = req.body;
    const quiz = await Quiz.create({
      title,
      description,
      duration,
      passingScore,
      category,
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: 'The quiz was successfully created',
      data:    quiz,
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
const updateQuiz = async (req, res) => {
  try {
    let quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({ success: false, message: 'The quiz is not available' });
    }

    if (
      quiz.createdBy.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to edit this quiz',
      });
    }

    quiz = await Quiz.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.status(200).json({ success: true, message: 'The quiz has been modified', data: quiz });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const togglePublish = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({ success: false, message: 'The quiz is not available' });
    }

    if (
      quiz.createdBy.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ success: false, message: 'You do not have the authority' });
    }

    if (!quiz.isPublished) {
      const questionsCount = await Question.countDocuments({ quiz: quiz._id });
      if (questionsCount === 0) {
        return res.status(400).json({
          success: false,
          message: 'A quiz cannot be published without questions. Add at least one question first',
        });
      }
    }

    quiz.isPublished = !quiz.isPublished;
    await quiz.save();

    res.status(200).json({
      success: true,
      message: quiz.isPublished ? ' The quiz was posted for students' : ' The quiz has been cancelled',
      data:    quiz,
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const deleteQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({ success: false, message: 'The quiz is not available' });
    }

    if (
      quiz.createdBy.toString() !== req.user._id.toString() &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ success: false, message: 'You do not have the authority' });
    }

    await Question.deleteMany({ quiz: quiz._id }); 
    await quiz.deleteOne();                       

    res.status(200).json({
      success: true,
      message: 'The quiz and all its questions have been successfully deleted',
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  getAllQuizzes,
  getQuizById,
  createQuiz,
  updateQuiz,
  togglePublish,
  deleteQuiz,
};
