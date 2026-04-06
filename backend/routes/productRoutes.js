const express = require('express'); // import express to create a router
const router = express.Router(); // create a new router object

// Import the five product controller functions
const {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
} = require('../controllers/productController');

// Optional: import protect middleware if you want to require login for some routes
// const { protect } = require('../middleware/authMiddleware');

// GET  /api/products       — get all products
// POST /api/products       — create a new product listing
router.route('/')
  .get(getAllProducts)
  .post(createProduct); // add "protect," before createProduct to require login

// GET    /api/products/:id — get one product by id
// PUT    /api/products/:id — update product (mark as sold, etc.)
// DELETE /api/products/:id — delete product
router.route('/:id')
  .get(getProductById)
  .put(updateProduct)   // add "protect," to require login
  .delete(deleteProduct); // add "protect," to require login

module.exports = router; // export the router to be used in server.js
