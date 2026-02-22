const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

// Import routes
const authRoutes = require('./routes/auth.routes');
const donationRoutes = require('./routes/donation.routes');
const ngoRoutes = require('./routes/ngo.routes');

// Initialize express app
const app = express();

// --------------- Middleware ---------------

// Parse JSON request bodies
app.use(express.json());

// Enable CORS
app.use(cors());

// --------------- Routes ---------------

// Auth routes
app.use('/api/auth', authRoutes);

// Donation routes
app.use('/api/donations', donationRoutes);

// NGO routes
app.use('/api/ngo', ngoRoutes);

// Health check
app.get('/', (req, res) => {
    res.json({ success: true, message: 'FoodFlow API is running' });
});

// --------------- Global Error Handler ---------------

app.use((err, req, res, next) => {
    console.error('Unhandled Error:', err.stack);

    const statusCode = err.statusCode || 500;
    const message = err.message || 'Internal Server Error';

    res.status(statusCode).json({
        success: false,
        message,
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    });
});

module.exports = app;
