import Design from '../models/Design.js';
import { QUIZ_QUESTIONS } from '../utils/quizQuestions.js';
import { scoreDesigns } from '../utils/quizScoring.js';

// GET /api/quiz/questions (logged-in users)
export const getQuestions = (req, res) => {
  res.json({ questions: QUIZ_QUESTIONS });
};

// POST /api/quiz/recommend (logged-in users)
// Body: { answers: { occasion: 'wedding', pattern: 'mandala', ... } }
export const recommend = async (req, res) => {
  // Only active designs are shown to customers, like the public gallery
  const designs = await Design.find({ status: 'active' }).populate('category', 'name').lean();

  const results = scoreDesigns(designs, req.body.answers);

  // No match is a normal answer, not an error
  if (results.length === 0) {
    return res.json({ count: 0, results: [], message: 'No designs match these answers yet' });
  }

  res.json({ count: results.length, results });
};