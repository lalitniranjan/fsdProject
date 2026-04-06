const mongoose = require('mongoose'); // import mongoose to define schema

// Define the structure of a Product document in MongoDB
const productSchema = new mongoose.Schema(
  {
    name: {
      type: String, // product name as string
      required: [true, 'Product name is required'],
      trim: true,
    },
    price: {
      type: Number, // price stored as a number
      required: [true, 'Price is required'],
      min: 0, // price cannot be negative
    },
    description: {
      type: String, // optional product description
      default: '',
    },
    category: {
      type: String, // product category e.g. Books, Electronics
      required: [true, 'Category is required'],
    },
    college: {
      type: String, // which college this product is from
      required: [true, 'College is required'],
    },
    location: {
      type: String, // where on campus the item is
      required: [true, 'Location is required'],
    },
    seller: {
      type: String, // seller's name
      required: [true, 'Seller name is required'],
    },
    contact: {
      type: String, // seller's contact number
      required: [true, 'Contact number is required'],
    },
    image: {
      type: String, // base64 image string or URL
      default: '',
    },
    ownerEmail: {
      type: String, // email of the user who posted this product
      required: [true, 'Owner email is required'],
    },
    status: {
      type: String, // either "available" or "sold"
      enum: ['available', 'sold'], // only these two values allowed
      default: 'available', // new products are available by default
    },
  },
  {
    timestamps: true, // auto-adds createdAt and updatedAt
  }
);

module.exports = mongoose.model('Product', productSchema); // export the Product model
