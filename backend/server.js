const express = require('express'); // import express framework
const dotenv = require('dotenv'); // import dotenv to load environment variables from .env file
const cors = require('cors'); // import cors to allow cross-origin requests from the frontend

const connectDB = require('./config/db'); // import the database connection function
const authRoutes = require('./routes/authRoutes'); // import auth routes (register, login)
const productRoutes = require('./routes/productRoutes'); // import product CRUD routes

const lostFoundRoutes = require('./routes/lostfound');


dotenv.config(); // load variables from .env file into process.env

connectDB(); // connect to MongoDB database

const app = express(); // create an express app instance

app.use(cors()); // enable CORS so the frontend (on a different port) can call this API

app.use("/uploads", express.static("uploads")); // serve static files from the uploads directory (for product images)

app.use(express.json({ limit: '10mb' })); // parse incoming JSON request bodies (limit 10mb for base64 images)
app.use('/api/lostfound', lostFoundRoutes);

// Mount the auth routes — all routes in authRoutes start with /api/auth
app.use('/api/auth', authRoutes);

// Mount the product routes — all routes in productRoutes start with /api/products
app.use('/api/products', productRoutes);

// Root route — just to confirm the server is running
app.get('/', (req, res) => {
  res.json({ message: 'UniBaazar API is running ' }); // send a simple status message
});

// Read PORT from .env (default to 5000 if not set)
const PORT = process.env.PORT || 5000;

// Start the server and listen on the PORT
app.listen(PORT, () => {
  console.log(`UniBaazar server running on port ${PORT}`); // log confirmation when server starts
});
