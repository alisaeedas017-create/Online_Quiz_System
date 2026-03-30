const mongoose = require('mongoose');
const AnswerSchema = new mongoose.Schema({
  question: {
    type: mongoose.Schema.Types.ObjectId,
    ref:  'Question',
  },
  selectedOption: {
    type: mongoose.Schema.Types.ObjectId,
    default: null,
  },

  isCorrect: {
    type:    Boolean,
    default: false,
  },

  pointsEarned: {
    type:    Number,
    default: 0,
  },
});

const SubmissionSchema = new mongoose.Schema(
  {
    student: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: [true, 'Student required'],
    },

    quiz: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'Quiz',
      required: [true, 'Quiz required'],
    },

    answers: [AnswerSchema],
    totalPoints: {
      type:    Number,
      default: 0,
    },

    earnedPoints: {
      type:    Number,
      default: 0,
    },

    score: {
      type:    Number,
      default: 0,
      min:     0,
      max:     100,
    },

    passed: {
      type:    Boolean,
      default: false,
    },

    startedAt:   { type: Date, default: Date.now },
    submittedAt: { type: Date },
  },
  { timestamps: true }
);
SubmissionSchema.index({ student: 1, quiz: 1 }, { unique: true });

module.exports = mongoose.model('Submission', SubmissionSchema);