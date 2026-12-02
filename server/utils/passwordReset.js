import crypto from 'node:crypto';

// The reset link is valid for 1 hour
export const RESET_TOKEN_MINUTES = 60;

// Only the hash of the token is stored, so a copy of the database cannot be used to reset passwords
export const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

// Makes a random token for the email, plus the hash and the expiry date to save
export const createResetToken = (now = Date.now()) => {
  const token = crypto.randomBytes(32).toString('hex'); // 64 characters
  return {
    token,
    hash: hashToken(token),
    expires: new Date(now + RESET_TOKEN_MINUTES * 60 * 1000),
  };
};