const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');
const UserSchema = new mongoose.Schema(
  {
    name: {
      type:      String,
      required:  [true, 'Name required'],       
      trim:      true,                         
      minlength: [2, 'The name must be at least two letters long'],
      maxlength: [50, 'The name must not exceed 50 characters'],
    },
    email: {
      type:     String,
      required: [true, 'Email is required'],
      unique:   true,
      lowercase: true,
      trim:     true,
      match:    [/\S+@\S+\.\S+/, 'The email format is incorrect'],
    },

    password: {
      type:      String,
      required:  [true, 'Password required'],
      minlength: [6, 'The password must be at least 6 characters long'],
      select:    false,
    },
    role: {
      type:    String,
      enum:    ['admin', 'teacher', 'student'], 
      default: 'student',                     
    },
  },
  {
    timestamps: true,
  }
);

UserSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);

  this.password = await bcrypt.hash(this.password, salt);
  next(); 
});

UserSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', UserSchema);