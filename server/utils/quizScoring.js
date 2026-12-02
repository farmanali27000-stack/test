import { QUIZ_QUESTIONS } from './quizQuestions.js';

// Points a design earns when it matches the answer to each question
export const WEIGHTS = { occasion: 3, pattern: 3, density: 2, placement: 2, mood: 1 };

// A design field can be a list (occasions) or a single word (density)
const matches = (designValue, answer) =>
  Array.isArray(designValue) ? designValue.includes(answer) : designValue === answer;

// designs: plain design objects. answers: like { occasion: 'wedding', pattern: 'floral' }
// Returns [{ design, score, matched }] with the best match first, at most "limit" items
export const scoreDesigns = (designs, answers, limit = 6) => {
  const scored = designs.map((design) => {
    let score = 0;
    const matched = [];

    for (const question of QUIZ_QUESTIONS) {
      const answer = answers?.[question.id];
      if (answer === undefined) continue;

      if (matches(design[question.field], answer)) {
        score += WEIGHTS[question.id];
        matched.push(question.id);
      }
    }

    return { design, score, matched };
  });

  return scored
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
};