import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import noteRoutes from './routes/noteRoutes.js';
import { errorHandler } from './middleware/errorMiddleware.js';
import { seedDatabase } from './utils/seed.js';

// Load environment variables
dotenv.config();

// Connect to Database
await connectDB();

// Auto-seed database if empty
await seedDatabase();

const app = express();

// Middlewares
app.use(cors({
  origin: '*', // Allow all origins for simplicity (or configure to React dev port e.g. http://localhost:5173)
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// API Routes
app.use('/api/notes', noteRoutes);

// Root endpoint for deployment checking
app.get('/', (req, res) => {
  res.send('Notes App REST API is running successfully.');
});

// 404 Route handler for API endpoints
app.use((req, res, next) => {
  res.status(404).json({
    success: false,
    message: `API Route Not Found: ${req.method} ${req.originalUrl}`
  });
});

// Error handling middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`[Server] Express server running on port: ${PORT}`);
  console.log(`[Server] Environment: ${process.env.NODE_ENV || 'development'}`);
});

export default app;
