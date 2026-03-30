const mongoose = require('mongoose');
const QuizSchema = new mongoose.Schema(
  {
    title: {
      type:      String,
      required:  [true, 'The quiz title is required'],
      trim:      true,
      minlength: [3, 'The title must be at least 3 letters long'],
      maxlength: [100, 'The title should not exceed 100 characters'],
    },

    description: {
      type:    String,
      default: '',
      maxlength: [500, 'The description should not exceed 500 characters'],
    },

    duration: {
      type:     Number,
      required: [true, 'The quiz duration is required'],
      min:      [1, 'The duration must be at least one minute'],
      max:      [300, 'The duration should not exceed 300 minutes (5 hours).'],
    },

    createdBy: {
      type:     mongoose.Schema.Types.ObjectId,
      ref:      'User',
      required: true,
    },

    isPublished: {
      type:    Boolean,
      default: false,
    },

    passingScore: {
      type:    Number,
      default: 50,  
      min:     [0,   'The success rate is no less than 0'],
      max:     [100, 'The success rate does not exceed 100%'],
    },

    category: {
      type:    String,
      default: 'General',
      trim:    true,
    },
  },
  {
    timestamps: true,
    toJSON:   { virtuals: true },
    toObject: { virtuals: true },
  }
);

QuizSchema.virtual('questions', {
  ref:          'Question',
  localField:   '_id',
  foreignField: 'quiz',
});

module.exports = mongoose.model('Quiz', QuizSchema);
