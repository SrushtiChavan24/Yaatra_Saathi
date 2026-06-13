const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
      socketTimeoutMS: 45000, // Close sockets after 45s of inactivity
    });

    console.log(` MongoDB Connected: ${conn.connection.host}`);
    console.log(`Database: ${conn.connection.name}`);
    
    // Handle connection events
    mongoose.connection.on('error', (err) => {
      console.error(' MongoDB connection error:', err.message);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn(' MongoDB disconnected');
    });

    mongoose.connection.on('reconnected', () => {
      console.log(' MongoDB reconnected');
    });

  } catch (error) {
    console.error(` MongoDB Connection Error: ${error.message}`);
    console.error(' Troubleshooting tips:');
    console.error('   1. Check your internet connection');
    console.error('   2. Verify MongoDB Atlas IP whitelist (allow 0.0.0.0/0 for testing)');
    console.error('   3. Check MONGODB_URI in .env file');
    console.error('   4. Ensure database name is correct: yaatra_saathi');
    
    // Don't exit - let server start anyway (for development)
    // The server can still run, but database operations will fail
    console.warn(' Server will continue without database connection');
  }
};

module.exports = connectDB;

