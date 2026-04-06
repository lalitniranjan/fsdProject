const mongoose = require('mongoose'); // import mongoose for schema creation
const bcrypt = require('bcryptjs'); // import bcrypt to hash passwords

// Define the structure of a User document in MongoDB
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String, // name must be a string
      required: [true, 'Name is required'], // throws error if missing
      trim: true, // removes extra whitespace
    },
    email: {
      type: String, // email must be a string
      required: [true, 'Email is required'], // throws error if missing
      unique: true, // no two users can have the same email
      lowercase: true, // always stored as lowercase
      trim: true,
    },
    password: {
      type: String, // password stored as hashed string
      required: [true, 'Password is required'],
      minlength: 6, // minimum 6 characters
    },
    college: {
      type: String, // which college the user belongs to
      default: '', // defaults to empty string if not provided
    },
  },
  {
    timestamps: true, // automatically adds createdAt and updatedAt fields
  }
);

// Before saving a user, hash the password if it was changed
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next(); // skip hashing if password not changed
  const salt = await bcrypt.genSalt(10); // generate a salt (random noise) for hashing
  this.password = await bcrypt.hash(this.password, salt); // hash the password with the salt
  next(); // continue saving
});

// Method to compare entered password with hashed password in DB
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password); // returns true if match
};

module.exports = mongoose.model('User', userSchema); // export the User model
