import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { createResetToken, hashToken } from '../utils/passwordReset.js';
import { sendPasswordResetEmail } from '../utils/passwordResetEmail.js';

export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // 1. Check that everything was sent
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }
    if (password.length < 8) {
      return res.status(400).json({ message: 'Password must be at least 8 characters' });
    }

    // 2. Check the email isn't already used
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'Email is already registered' });
    }

    // 3. Hash the password (10 = salt rounds, as required by NFR05)
    const hashedPassword = await bcrypt.hash(password, 10);

    // 4. Save the user
    const user = await User.create({ name, email, password: hashedPassword });

    // 5. Reply WITHOUT the password
    res.status(201).json({
      message: 'Registered successfully',
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    next(err); // the error handler replies
  }
};

// Settings for the cookie that carries the token
const cookieOptions = {
  httpOnly: true, // JavaScript can't read it
  secure: process.env.NODE_ENV === 'production', // HTTPS only when deployed
  sameSite: 'lax', // basic protection against CSRF
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days, in milliseconds
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    // We must ask for the password explicitly, because the model hides it by default
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

    // Same message for "no such email" and "wrong password" (don't help attackers)
    const passwordMatches = user && (await bcrypt.compare(password, user.password));
    if (!passwordMatches) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    // Create the token: who the user is, signed with our secret, valid for 7 days
    const token = jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: '7d',
    });

    res.cookie('token', token, cookieOptions);

    res.json({
      message: 'Logged in successfully',
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    next(err); // the error handler replies
  }
};

// Clearing a cookie needs the same settings it was set with, but not maxAge
const { maxAge, ...clearOptions } = cookieOptions;

export const logout = (req, res) => {
  res.clearCookie('token', clearOptions);
  res.json({ message: 'Logged out successfully' });
};

// Returns the currently logged-in user (protect has already filled req.user)
export const getMe = (req, res) => {
  const { _id, name, email, role } = req.user;
  res.json({ user: { id: _id, name, email, role } });
};


// POST /api/auth/forgot-password
// The reply is always the same, so nobody can find out which emails are registered
export const forgotPassword = async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email.toLowerCase() });

    if (user) {
      const { token, hash, expires } = createResetToken();
      await User.updateOne(
        { _id: user._id },
        { $set: { passwordResetToken: hash, passwordResetExpires: expires } }
      );
      // Sent in the background: the reply does not depend on whether the email exists
      sendPasswordResetEmail(user, token);
    }

    res.json({ message: 'If that email is registered, a reset link has been sent.' });
  } catch (err) {
    next(err);
  }
};

// POST /api/auth/reset-password  { token, password }
export const resetPassword = async (req, res, next) => {
  try {
    const { token, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);

    // One atomic step: find the user with this valid token AND use the token up
    const user = await User.findOneAndUpdate(
      { passwordResetToken: hashToken(token), passwordResetExpires: { $gt: new Date() } },
      {
        $set: { password: hashedPassword, passwordChangedAt: new Date() },
        $unset: { passwordResetToken: '', passwordResetExpires: '' },
      },
      { returnDocument: 'after' }
    );

    if (!user) {
      return res.status(400).json({ message: 'This reset link is invalid or has expired' });
    }

    res.json({ message: 'Your password has been changed. Please log in.' });
  } catch (err) {
    next(err);
  }
};