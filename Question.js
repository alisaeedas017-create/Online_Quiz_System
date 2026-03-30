const mongoose = require('mongoose');
const OptionSchema = new mongoose.Schema({
  text: {
    type:     String,
    required: [true, 'Option text required'],
    trim:     true,
  },
  isCorrect: {
    type:    Boolean,
    default: false,
  },
});
const QuestionSchema = new mongoose.Schema(
  {
    quiz: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'Quiz',
      required: [true, 'Quiz required'],
    },

    text: {
      type:      String,
      required:  [true, 'The question text is required'],
      trim:      true,
      minlength: [3, 'The question must be at least 3 letters long'],
    },
    type: {
      type:    String,
      enum:    ['mcq', 'true_false'],
      default: 'mcq',
    },
    options: {
      type: [OptionSchema],
      validate: {
        validator: function (options) {
          return options.some((opt) => opt.isCorrect === true);
        },
        message: 'There must be at least one correct answer',
      },
    },
    points: {
      type:    Number,
      default: 1,
      min:     [1, 'The points must be at least 1'],
      max:     [100, 'The points do not exceed 100'],
    },
    order: {
      type:    Number,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Question', QuestionSchema);
