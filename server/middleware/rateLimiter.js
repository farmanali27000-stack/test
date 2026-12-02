import { rateLimit } from 'express-rate-limit';

// Allows 10 failed attempts per 15 minutes from the same IP address
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // the time window: 15 minutes, in milliseconds
  limit: 10, // max attempts inside that window
  skipSuccessfulRequests: true, // only failed attempts (401, 400...) count
  standardHeaders: 'draft-7', // tells the client how many tries are left
  legacyHeaders: false, // turns off the older, duplicate headers
  message: { message: 'Too many attempts. Please try again in 15 minutes.' },
});

// Allows 60 quiz requests per 15 minutes from the same IP address (every request counts)
export const quizLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 60,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many quiz requests. Please try again in a few minutes.' },
});


// Allows 5 password-reset requests per 15 minutes from the same IP address (every request counts)
export const forgotLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many reset requests. Please try again in 15 minutes.' },
});