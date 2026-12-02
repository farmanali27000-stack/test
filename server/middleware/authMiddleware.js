import jwt from 'jsonwebtoken';
import User from '../models/User.js';

// protect: only logged-in users may continue
export const protect = async (req, res, next) => {
  try {
    const token = req.cookies?.token;
    if (!token) {
      return res.status(401).json({ message: 'Not logged in' });
    }

    // Throws if the signature is wrong or the token has expired
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Load the current user from the database
    const user = await User.findById(decoded.id);
    if (!user) {
      return res.status(401).json({ message: 'User no longer exists' });
    }

     // A password change (for example a reset) ends every login issued before it
    if (user.passwordChangedAt) {
      const changedAt = Math.floor(user.passwordChangedAt.getTime() / 1000);
      if (decoded.iat < changedAt) {
        return res.status(401).json({ message: 'Password was changed. Please log in again.' });
      }
    }
    req.user = user; // later code can now use req.user
    
    next(); // pass control to the next middleware or the route
  } catch (err) {
    if (err.name === 'JsonWebTokenError' || err.name === 'TokenExpiredError') {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }
    console.error('Protect error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
};

// adminOnly: must run AFTER protect, because it reads req.user
export const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  res.status(403).json({ message: 'Admin access only' });
};
