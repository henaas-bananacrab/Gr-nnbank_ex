const path = require('path');
const dotenv = require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });
const express = require('express');
const cors = require('cors');

const caseRoutes = require('./v1.0.0/routes/caseRoutes');
const userRoutes = require('./v1.0.0/routes/userRoutes');

const app = express();

// Middleware
app.use(cors({
    origin: true,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/v1', caseRoutes);
app.use('/api/v1', userRoutes);

// Start the server
app.listen(3000, '0.0.0.0', () => {
    console.log('Server is running on port 3000');
});

module.exports = app;