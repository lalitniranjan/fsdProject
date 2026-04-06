const User = require('../models/User'); // import User model to interact with database

// @route   POST /api/auth/register
// @desc    Register a new user
const registerUser = async (req, res) => {
  const { name, email, password, college } = req.body; // extract fields from request body

  try {
    // Check if a user with this email already exists in database
    const userExists = await User.findOne({ email });
    if (userExists) {
      // If email is taken, return 400 Bad Request
      return res.status(400).json({ message: 'Email already registered' });
    }

    // Create the new user in the database (password gets hashed in User model)
    const user = await User.create({ name, email, password, college });

    // If user was created successfully, send back user data
    if (user) {
      res.status(201).json({
        _id: user._id, // user's MongoDB ID
        name: user.name,
        email: user.email,
        college: user.college,
      });
    } else {
      res.status(400).json({ message: 'Invalid user data' });
    }
  } catch (error) {
    // Server error: send 500 with error message
    res.status(500).json({ message: error.message });
  }
};

// @route   POST /api/auth/login
// @desc    Authenticate user and return account data
const loginUser = async (req, res) => {
  const { email, password } = req.body; // get email and password from request body

  try {
    // Find the user in the database by their email
    const user = await User.findOne({ email });

    // If user found AND the password matches the hashed one
    if (user && (await user.matchPassword(password))) {
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        college: user.college,
      });
    } else {
      // If email not found or password wrong, return 401 Unauthorized
      res.status(401).json({ message: 'Invalid email or password' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { registerUser, loginUser }; // export both functions
