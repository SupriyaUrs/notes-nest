import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`[MongoDB] Connected successfully to host: ${conn.connection.host}`);
  } catch (error) {
    console.error(`[MongoDB Error] Failed to connect to MongoDB: ${error.message}`);
    console.warn('[Database Fallback] MongoDB is not running. Notes Nest will use a local JSON file-based database (backend/data/notes.json) for REST API requests.');
  }
};

export default connectDB;
