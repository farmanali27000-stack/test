// Use public DNS servers so the Atlas address can be found
import dns from 'node:dns';
dns.setServers(['8.8.8.8', '1.1.1.1']);

// Import Mongoose, the library that talks to MongoDB
import mongoose from 'mongoose';

// A function that connects to the database
const connectDB = async () => {
  try {
    // MONGO_URI comes from the .env file
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    // If we can't connect, show why and stop the server
    console.error('MongoDB connection error:', error.message);
    process.exit(1);
  }
};

export default connectDB;
