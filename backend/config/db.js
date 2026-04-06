const mongoose = require('mongoose'); // import mongoose to connect to MongoDB

// Function to connect to MongoDB database
const connectDB = async () => {
  try {
    // mongoose.connect() opens a connection to the MongoDB database using the URI from .env
    const conn = await mongoose.connect(process.env.MONGO_URI);

    // Log a success message with the host name once connected
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    // If connection fails, print the error and exit the process
    console.error(`MongoDB Connection Error: ${error.message}`);
    process.exit(1); // exit with failure code
  }
};

module.exports = connectDB; // export so server.js can use it
