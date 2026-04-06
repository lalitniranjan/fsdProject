const express = require('express'); // import express to create a router
const router = express.Router(); // create a new router object

// Import the register and login controller functions
const { registerUser, loginUser } = require('../controllers/authController');

// POST /api/auth/register — create a new account
router.post('/register', registerUser);

// POST /api/auth/login — login with email and password
router.post('/login', loginUser);

module.exports = router; // export the router to be used in server.js
