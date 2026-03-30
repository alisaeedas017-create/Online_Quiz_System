const express  = require('express');
const mongoose = require('mongoose');
const cors     = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());

app.use(express.json());
const authRoutes       = require('./routes/auth.routes');
const quizRoutes       = require('./routes/quiz.routes');
const questionRoutes   = require('./routes/question.routes');
const submissionRoutes = require('./routes/submission.routes');
app.use('/api/auth',        authRoutes);
app.use('/api/quizzes',     quizRoutes);
app.use('/api/questions',   questionRoutes);
app.use('/api/submissions', submissionRoutes);
app.get('/', (req, res) => {
  res.json({ message: ' Quiz API is running!' });
});

app.use((err, req, res, next) => {
  console.error(' Error:', err.stack);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

const PORT = process.env.PORT || 5000;

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log(' Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(` Server is running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error(' MongoDB connection failed:', err.message);
    process.exit(1);
  });