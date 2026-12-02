// Load the .env file FIRST so process.env has our settings
import 'dotenv/config';

import express from 'express';
import mongoose from 'mongoose';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import cors from 'cors';
import connectDB from './config/db.js';
import authRoutes from './routes/authRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import designRoutes from './routes/designRoutes.js';
import availabilityRoutes from './routes/availabilityRoutes.js';
import pricingRoutes from './routes/pricingRoutes.js';
import bookingRoutes from './routes/bookingRoutes.js';
import wishlistRoutes from './routes/wishlistRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import quizRoutes from './routes/quizRoutes.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import { checkEnv } from './config/env.js';

// Stop straight away if a required setting is missing from .env
checkEnv();

const app = express();
const PORT = process.env.PORT || 5000;

// Safety headers on every response
app.use(helmet());

// Only our own website may call this API, and it may send cookies
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);

// Lets the server read JSON sent in request bodies
app.use(express.json());
// Lets the server read cookies (needed to read the login token)
app.use(cookieParser());

// API routes, grouped by feature
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/designs', designRoutes);
app.use('/api/availability', availabilityRoutes);
app.use('/api/pricing', pricingRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/quiz', quizRoutes);

// Home route
app.get('/', (req, res) => {
  res.send('NaqshHub server is running');
});

// Health check: reports whether the API and the database are up
app.get('/api/health', (req, res) => {
  // readyState 1 means connected
  const dbConnected = mongoose.connection.readyState === 1;
  res.json({
    status: 'ok',
    message: 'NaqshHub API is running',
    database: dbConnected ? 'connected' : 'not connected',
  });
});

// These two must stay LAST, after every route
app.use(notFound);
app.use(errorHandler);

// Connect to the database first, then start listening
connectDB().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
});
