import { sendEmail } from './email.js';
import { RESET_TOKEN_MINUTES } from './passwordReset.js';

// Makes text safe to put inside HTML
const escapeHtml = (value = '') =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

// The link in the email opens the site's reset page
export const buildResetUrl = (token) => {
  const base = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/+$/, '');
  return `${base}/reset-password?token=${token}`;
};

// Sends the reset email. It never throws: the caller must not learn whether it worked
export const sendPasswordResetEmail = async (user, token) => {
  try {
    const url = buildResetUrl(token);
    const intro = 'We received a request to reset your NaqshHub password.';
    const footer = `The link works for ${RESET_TOKEN_MINUTES} minutes. If you did not ask for this, ignore this email and your password stays the same.`;

    const text = [`Hello ${user.name},`, '', intro, '', `Choose a new password: ${url}`, '', footer].join(
      '\n'
    );

    const html = `
    <div style="font-family: Arial, sans-serif; max-width: 560px; margin: auto;">
      <h2>Reset your password</h2>
      <p>Hello ${escapeHtml(user.name)},</p>
      <p>${intro}</p>
      <p><a href="${escapeHtml(url)}" style="display: inline-block; padding: 10px 18px; background: #5a0a14; color: #ffffff; text-decoration: none; border-radius: 4px;">Choose a new password</a></p>
      <p style="color: #666; font-size: 13px;">${footer}</p>
      <p style="color: #666; font-size: 13px; word-break: break-all;">${escapeHtml(url)}</p>
    </div>`;

    await sendEmail({ to: user.email, subject: 'Reset your NaqshHub password', text, html });
  } catch (err) {
    console.error('Password reset email failed:', err.message);
  }
};