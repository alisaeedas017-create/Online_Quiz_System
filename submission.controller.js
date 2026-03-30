const Submission = require('../models/Submission');
const Quiz       = require('../models/Quiz');
const Question   = require('../models/Question');
const submitQuiz = async (req, res) => {
  try {
    const { quizId, answers } = req.body;
    const quiz = await Quiz.findById(quizId);
    if (!quiz) {
      return res.status(404).json({ success: false, message: 'The quiz is not available' });
    }
    if (!quiz.isPublished) {
      return res.status(400).json({ success: false, message: 'This quiz has not yet been published' });
    }
    const alreadySubmitted = await Submission.findOne({
      student: req.user._id,
      quiz:    quizId,
    });
    if (alreadySubmitted) {
      return res.status(400).json({
        success: false,
        message: 'I have already answered this quiz. I cannot answer it again',
      });
    }

    const questions = await Question.find({ quiz: quizId });
    if (questions.length === 0) {
      return res.status( ).json({
        success: false,
        message: 'This quiz does not contain questions',
      });
    }

    let totalPoints  = 0;  
    let earnedPoints = 0;  
    const gradedAnswers = [];

    for (const question of questions) {
      totalPoints += question.points;

      const studentAnswer = answers
        ? answers.find((a) => a.questionId === question._id.toString())
        : null;
      if (!studentAnswer) {
        gradedAnswers.push({
          question:       question._id,
          selectedOption: null,
          isCorrect:      false,
          pointsEarned:   0,
        });
        continue;
      }
      const selectedOption = question.options.find(
        (opt) => opt._id.toString() === studentAnswer.selectedOptionId
      );

      const isCorrect    = selectedOption ? selectedOption.isCorrect : false;
      const pointsEarned = isCorrect ? question.points : 0;

      earnedPoints += pointsEarned;

      gradedAnswers.push({
        question:       question._id,
        selectedOption: selectedOption ? selectedOption._id : null,
        isCorrect,
        pointsEarned,
      });
    }

    const score = totalPoints > 0
      ? Math.round((earnedPoints / totalPoints) * 100)
      : 0;

    const passed = score >= quiz.passingScore;
    const submission = await Submission.create({
      student:      req.user._id,
      quiz:         quizId,
      answers:      gradedAnswers,
      totalPoints,
      earnedPoints,
      score,
      passed,
      submittedAt:  new Date(),
    });

    res.status(201).json({
      success: true,
      message: passed
        ? ` Congratulations! You passed with flying colors ${score}%`
        : ` It didn't work this time. Your grade ${score}% Success is one ${quiz.passingScore}%`,
      data: {
        submissionId: submission._id,
        score,         
        passed,         
        earnedPoints,   
        totalPoints,  
        passingScore:   quiz.passingScore,
      },
    });

  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'I have already answered this quiz',
      });
    }
    res.status(500).json({ success: false, message: err.message });
  }
};

const getMySubmissions = async (req, res) => {
  try {
    const submissions = await Submission.find({ student: req.user._id })
      .populate('quiz', 'title duration passingScore category')
      .sort({ createdAt: -1 }); 
    res.status(200).json({
      success: true,
      count:   submissions.length,
      data:    submissions,
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getSubmissionById = async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id)
      .populate('quiz',    'title passingScore')
      .populate('student', 'name email')
      .populate({
        path:   'answers.question',
        select: 'text options points type',
      });

    if (!submission) {
      return res.status(404).json({ success: false, message: 'No result found' });
    }

    if (
      req.user.role === 'student' &&
      submission.student._id.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to view this result',
      });
    }

    res.status(200).json({ success: true, data: submission });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

const getQuizSubmissions = async (req, res) => {
  try {
    const submissions = await Submission.find({ quiz: req.params.quizId })
      .populate('student', 'name email')
      .sort({ score: -1 }); 
    const stats = {
      total:      submissions.length,
      passed:     submissions.filter((s) => s.passed).length,
      failed:     submissions.filter((s) => !s.passed).length,
      avgScore:   submissions.length
        ? Math.round(submissions.reduce((sum, s) => sum + s.score, 0) / submissions.length)
        : 0,
      highScore:  submissions.length ? Math.max(...submissions.map((s) => s.score)) : 0,
      lowScore:   submissions.length ? Math.min(...submissions.map((s) => s.score)) : 0,
    };

    res.status(200).json({
      success: true,
      count:   submissions.length,
      stats,  
      data:    submissions,
    });

  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

module.exports = {
  submitQuiz,
  getMySubmissions,
  getSubmissionById,
  getQuizSubmissions,
};
