import { body, query, param, validationResult } from 'express-validator';
import { HENNA_TYPES } from '../utils/pricing.js';
import { QUIZ_QUESTIONS } from '../utils/quizQuestions.js';
import { PATTERN_TYPES, DENSITIES, PLACEMENTS, MOODS } from '../utils/styleOptions.js';

// The bouncer's final decision: if any rule failed, stop here with a 400
export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ message: errors.array()[0].msg });
  }
  next();
};

// ---------- Auth ----------

// Rules for POST /register
export const registerRules = [
  body('name')
    .notEmpty()
    .withMessage('Name is required')
    .bail()
    .isString()
    .withMessage('Name must be text')
    .bail()
    .trim()
    .isLength({ max: 50 })
    .withMessage('Name must be 50 characters or less'),

  body('email')
    .notEmpty()
    .withMessage('Email is required')
    .bail()
    .isString()
    .withMessage('Email must be text')
    .bail()
    .trim()
    .isEmail()
    .withMessage('Please enter a valid email'),

  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .bail()
    .isString()
    .withMessage('Password must be text')
    .bail()
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .bail()
    .isLength({ max: 72 })
    .withMessage('Password must be 72 characters or less'),
];

// Rules for POST /login (no length rules: we only check it is there and is text)
export const loginRules = [
  body('email')
    .notEmpty()
    .withMessage('Email is required')
    .bail()
    .isString()
    .withMessage('Email must be text')
    .bail()
    .trim()
    .isEmail()
    .withMessage('Please enter a valid email'),

  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .bail()
    .isString()
    .withMessage('Password must be text'),
];

// ---------- Designs ----------

// Rules for GET /api/designs (all filters are optional)
export const designFilterRules = [
  query('category').optional().isString().bail().isMongoId().withMessage('Invalid category id'),

  // These must match the occasions allowed in the Design model
  query('occasion')
    .optional()
    .isString()
    .bail()
    .isIn(['wedding', 'eid', 'engagement', 'party', 'casual'])
    .withMessage('Invalid occasion'),

  query('minPrice')
    .optional()
    .isString()
    .bail()
    .isFloat({ min: 0 })
    .withMessage('minPrice must be a number, 0 or more'),

  query('maxPrice')
    .optional()
    .isString()
    .bail()
    .isFloat({ min: 0 })
    .withMessage('maxPrice must be a number, 0 or more'),
];

// Rules for GET /api/designs/:id
export const designIdRules = [param('id').isMongoId().withMessage('Invalid design id')];

// Rules for POST /api/designs (text fields sent along with the image)
export const createDesignRules = [
  body('title')
    .notEmpty()
    .withMessage('Title is required')
    .bail()
    .isString()
    .withMessage('Title must be text')
    .bail()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Title must be 100 characters or less'),

  body('category')
    .notEmpty()
    .withMessage('Category is required')
    .bail()
    .isMongoId()
    .withMessage('Invalid category id'),

  body('basePrice')
    .notEmpty()
    .withMessage('Price is required')
    .bail()
    .isFloat({ min: 0 })
    .withMessage('Price must be a number, 0 or more'),

  body('description')
    .optional()
    .isString()
    .withMessage('Description must be text')
    .bail()
    .isLength({ max: 1000 })
    .withMessage('Description must be 1000 characters or less'),

  body('status').optional().isIn(['active', 'draft']).withMessage('Status must be active or draft'),
];

// Rules for PUT /api/designs/:id (every field is optional)
export const updateDesignRules = [
  body('title')
    .optional()
    .isString()
    .withMessage('Title must be text')
    .bail()
    .trim()
    .notEmpty()
    .withMessage('Title cannot be empty')
    .bail()
    .isLength({ max: 100 })
    .withMessage('Title must be 100 characters or less'),

  body('category').optional().isMongoId().withMessage('Invalid category id'),

  body('basePrice').optional().isFloat({ min: 0 }).withMessage('Price must be a number, 0 or more'),

  body('description')
    .optional()
    .isString()
    .withMessage('Description must be text')
    .bail()
    .isLength({ max: 1000 })
    .withMessage('Description must be 1000 characters or less'),

  body('status').optional().isIn(['active', 'draft']).withMessage('Status must be active or draft'),
];

// ---------- Availability and pricing ----------

// Rules for GET /api/availability
export const slotDateRules = [
  query('date')
    .notEmpty()
    .withMessage('Date is required')
    .bail()
    .isString()
    .withMessage('Date must be text')
    .bail()
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage('Date must be in YYYY-MM-DD format')
    .bail()
    .isISO8601({ strict: true })
    .withMessage('Invalid date'),
];

// Rules for GET /api/pricing/estimate
export const estimateRules = [
  query('design')
    .notEmpty()
    .withMessage('Design is required')
    .bail()
    .isString()
    .withMessage('Design must be text')
    .bail()
    .isMongoId()
    .withMessage('Invalid design id'),

  query('hennaType')
    .notEmpty()
    .withMessage('Henna type is required')
    .bail()
    .isString()
    .withMessage('Henna type must be text')
    .bail()
    .isIn(HENNA_TYPES)
    .withMessage('Invalid henna type'),
];

// ---------- Bookings ----------

// Rules for POST /api/bookings
export const createBookingRules = [
  body('design')
    .notEmpty()
    .withMessage('Design is required')
    .bail()
    .isString()
    .withMessage('Design must be text')
    .bail()
    .isMongoId()
    .withMessage('Invalid design id'),

  body('hennaType')
    .notEmpty()
    .withMessage('Henna type is required')
    .bail()
    .isString()
    .withMessage('Henna type must be text')
    .bail()
    .isIn(HENNA_TYPES)
    .withMessage('Invalid henna type'),

  body('date')
    .notEmpty()
    .withMessage('Date is required')
    .bail()
    .isString()
    .withMessage('Date must be text')
    .bail()
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage('Date must be in YYYY-MM-DD format')
    .bail()
    .isISO8601({ strict: true })
    .withMessage('Invalid date'),

  body('timeSlot')
    .notEmpty()
    .withMessage('Time slot is required')
    .bail()
    .isString()
    .withMessage('Time slot must be text')
    .bail()
    .matches(/^\d{2}:\d{2}$/)
    .withMessage('Time slot must be in HH:mm format'),

  body('occasionDetails')
    .optional()
    .isString()
    .withMessage('Occasion details must be text')
    .bail()
    .isLength({ max: 500 })
    .withMessage('Occasion details must be 500 characters or less'),

  body('specialNotes')
    .optional()
    .isString()
    .withMessage('Special notes must be text')
    .bail()
    .isLength({ max: 500 })
    .withMessage('Special notes must be 500 characters or less'),
];

// Rules for routes with a booking id in the address
export const bookingIdRules = [param('id').isMongoId().withMessage('Invalid booking id')];

// Rules for GET /api/bookings (admin): optional filters
export const adminBookingFilterRules = [
  query('status')
    .optional()
    .isString()
    .bail()
    .isIn(['pending', 'confirmed', 'cancelled', 'completed'])
    .withMessage('Invalid status'),

  query('date')
    .optional()
    .isString()
    .bail()
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage('Date must be in YYYY-MM-DD format')
    .bail()
    .isISO8601({ strict: true })
    .withMessage('Invalid date'),
];

// Rules for PATCH /api/bookings/:id/status (admin)
export const bookingStatusRules = [
  body('status')
    .notEmpty()
    .withMessage('Status is required')
    .bail()
    .isString()
    .withMessage('Status must be text')
    .bail()
    .isIn(['confirmed', 'cancelled', 'completed'])
    .withMessage('Status must be confirmed, cancelled or completed'),
];

// Rules for PATCH /api/bookings/:id/reschedule (admin)
export const rescheduleRules = [
  body('date')
    .notEmpty()
    .withMessage('Date is required')
    .bail()
    .isString()
    .withMessage('Date must be text')
    .bail()
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage('Date must be in YYYY-MM-DD format')
    .bail()
    .isISO8601({ strict: true })
    .withMessage('Invalid date'),

  body('timeSlot')
    .notEmpty()
    .withMessage('Time slot is required')
    .bail()
    .isString()
    .withMessage('Time slot must be text')
    .bail()
    .matches(/^\d{2}:\d{2}$/)
    .withMessage('Time slot must be in HH:mm format'),
];

// ---------- Wishlist and reviews (step 17) ----------

// Rules for routes with a design id in the address, like /api/wishlist/:designId
export const designParamRules = [param('designId').isMongoId().withMessage('Invalid design id')];

// Rules for routes with a review id in the address
export const reviewIdRules = [param('id').isMongoId().withMessage('Invalid review id')];

// Rules for POST /api/reviews
export const createReviewRules = [
  body('booking')
    .notEmpty()
    .withMessage('Booking is required')
    .bail()
    .isString()
    .withMessage('Booking must be text')
    .bail()
    .isMongoId()
    .withMessage('Invalid booking id'),

  body('rating')
    .notEmpty()
    .withMessage('Rating is required')
    .bail()
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be a whole number from 1 to 5'),

  body('comment')
    .optional()
    .isString()
    .withMessage('Comment must be text')
    .bail()
    .isLength({ max: 1000 })
    .withMessage('Comment must be 1000 characters or less'),
];

// Rules for GET /api/reviews (admin): optional filter
export const reviewFilterRules = [
  query('approved')
    .optional()
    .isString()
    .bail()
    .isIn(['true', 'false'])
    .withMessage('approved must be true or false'),
];

// ---------- Admin stats (step 18) ----------

// Rules for GET /api/admin/stats
export const statsRules = [
  query('year')
    .optional()
    .isString()
    .bail()
    .isInt({ min: 2020, max: 2100 })
    .withMessage('Year must be a number between 2020 and 2100'),
];

// Rules for GET /api/availability/month
export const monthRules = [
  query('month')
    .notEmpty()
    .withMessage('Month is required')
    .bail()
    .isString()
    .withMessage('Month must be text')
    .bail()
    .matches(/^\d{4}-(0[1-9]|1[0-2])$/)
    .withMessage('Month must be in YYYY-MM format'),
];

// ---------- Quiz ----------

// Rules for POST /api/quiz/recommend: every key must be a real question and every value a real option
export const quizAnswerRules = [
  body('answers').custom((answers) => {
    if (typeof answers !== 'object' || answers === null || Array.isArray(answers)) {
      throw new Error('Answers must be an object');
    }

    const keys = Object.keys(answers);
    if (keys.length === 0) {
      throw new Error('Please answer at least one question');
    }

    for (const key of keys) {
      const question = QUIZ_QUESTIONS.find((q) => q.id === key);
      if (!question) {
        throw new Error(`Unknown question: ${key}`);
      }
      const allowed = question.options.map((o) => o.value);
      if (typeof answers[key] !== 'string' || !allowed.includes(answers[key])) {
        throw new Error(`Invalid answer for ${key}`);
      }
    }

    return true;
  }),
];

// ---------- Design style fields (quiz) ----------

// A comma list like "mandala,floral": every item must be an allowed value. Empty is fine (it means none).
const styleList = (field, allowed) =>
  body(field)
    .optional()
    .custom((value) => {
      const items = Array.isArray(value) ? value : String(value).split(',');
      const bad = items
        .map((item) => String(item).trim())
        .filter(Boolean)
        .find((item) => !allowed.includes(item));
      if (bad) {
        throw new Error(`Invalid ${field}: ${bad}`);
      }
      return true;
    });

// Used by both the create and the update route
export const styleFieldRules = [
  styleList('patternType', PATTERN_TYPES),
  styleList('placement', PLACEMENTS),
  styleList('mood', MOODS),
  body('density')
    .optional()
    .custom((value) => {
      if (value !== '' && !DENSITIES.includes(value)) {
        throw new Error('Invalid density');
      }
      return true;
    }),
];

// ---------- Password reset ----------

// Rules for POST /api/auth/forgot-password
export const forgotPasswordRules = [
  body('email')
    .notEmpty()
    .withMessage('Email is required')
    .bail()
    .isString()
    .withMessage('Email must be text')
    .bail()
    .trim()
    .isEmail()
    .withMessage('Please enter a valid email'),
];

// Rules for POST /api/auth/reset-password
export const resetPasswordRules = [
  body('token')
    .notEmpty()
    .withMessage('This reset link is invalid or has expired')
    .bail()
    .isString()
    .withMessage('This reset link is invalid or has expired')
    .bail()
    .matches(/^[a-f0-9]{64}$/)
    .withMessage('This reset link is invalid or has expired'),

  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .bail()
    .isString()
    .withMessage('Password must be text')
    .bail()
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters')
    .bail()
    .isLength({ max: 72 })
    .withMessage('Password must be 72 characters or less'),
];