const express = require('express');
const router = express.Router();
const { registerUser, login } = require('../controllers/userController');

// POST /api/v1/register - Register a new user
router.post('/register', registerUser);

// POST /api/v1/login - User login
router.post('/login', login);

module.exports = router;