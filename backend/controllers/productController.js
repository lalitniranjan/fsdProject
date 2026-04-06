const Product = require('../models/Product'); // import Product model to interact with database

// @route   POST /api/products
// @desc    Create a new product listing
const createProduct = async (req, res) => {
  // Destructure all the required fields from the request body
  const { name, price, description, category, college, location, seller, contact, image, ownerEmail } = req.body;

  try {
    // Create a new product document in the database
    const product = await Product.create({
      name,
      price,
      description,
      category,
      college,
      location,
      seller,
      contact,
      image,
      ownerEmail,
      status: 'available', // all new products start as available
    });

    res.status(201).json(product); // send back the created product
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route   GET /api/products
// @desc    Get all products (available first, sold at bottom)
const getAllProducts = async (req, res) => {
  try {
    // Fetch all products, sorted so available ones come before sold ones
    // sort({ status: 1 }) sorts alphabetically: "available" < "sold"
    const products = await Product.find().sort({ status: 1, createdAt: -1 });

    res.json(products); // send the array of products
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route   GET /api/products/:id
// @desc    Get a single product by its MongoDB ID
const getProductById = async (req, res) => {
  try {
    // Find one product using the id from the URL parameter
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' }); // 404 if not found
    }

    res.json(product); // send back the single product
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route   PUT /api/products/:id
// @desc    Update a product (e.g. mark as sold)
const updateProduct = async (req, res) => {
  try {
    // Find the product by id
    const product = await Product.findById(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Update only the fields that were sent in the request body
    // If a field is not in the body, keep the existing value using || fallback
    product.name = req.body.name || product.name;
    product.price = req.body.price !== undefined ? req.body.price : product.price;
    product.description = req.body.description !== undefined ? req.body.description : product.description;
    product.category = req.body.category || product.category;
    product.college = req.body.college || product.college;
    product.location = req.body.location || product.location;
    product.status = req.body.status || product.status; // used to toggle available/sold

    // Save the updated product to the database
    const updatedProduct = await product.save();

    res.json(updatedProduct); // send back the updated product
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @route   DELETE /api/products/:id
// @desc    Delete a product by its ID
const deleteProduct = async (req, res) => {
  try {
    // Find the product by ID and remove it from the database
    const product = await Product.findByIdAndDelete(req.params.id);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json({ message: 'Product deleted successfully' }); // confirm deletion
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Export all five functions to be used in routes
module.exports = { createProduct, getAllProducts, getProductById, updateProduct, deleteProduct };
