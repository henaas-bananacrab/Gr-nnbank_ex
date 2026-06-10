const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { createUser, loginUser } = require('../repositories/userRepository');
const SECRET_KEY = process.env.JWT_SECRET;

const saltRounds = 10;

async function registerUser(req, res) {
    const { username, password, role } = req.body;
    try {
        const hashedPassword = await bcrypt.hash(password, saltRounds);
        const userId = await createUser(username, hashedPassword, role);
        res.status(201).json({ success: true, message: 'User registered successfully', userId });
    } catch (error) {
        console.error('Error registering user:', error);
        res.status(500).json({ success: false, message: 'Error registering user' });
    }
}

async function login(req, res) {
    try {
        const { username, password } = req.body;

        const user = await loginUser(username);
        if (!user) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }
        
        const passwordMatch = await bcrypt.compare(password, user.password);
        if (!passwordMatch) {
            return res.status(401).json({ success: false, message: 'Invalid credentials' });
        }
        const token = jwt.sign({ username: user.username, role: user.role }, SECRET_KEY, { expiresIn: '1h' });
        console.log("Generated token:", token);
        res.status(200).json({ success: true, message: 'Login successful', token });
    } catch (error) {
        console.error('Error logging in:', error);
        res.status(500).json({ success: false, message: 'Error logging in' });
    }
}

module.exports = {
    registerUser,
    login,
};