// Product Routes
// Defines API endpoints for product resources and maps them to controller handlers
// Base Path: /api/products
const express = require('express');
const {
  getProducts,
  getCustomers,
  addCustomer,
  saveCustomerPrice,
  removeCustomerPrice,
  addProduct,
} = require('../controllers/productController');

const router = express.Router();

// GET /api/products/customers - Retrieve registered members
router.get('/customers', getCustomers);

// POST /api/products/customers - Register new member
router.post('/customers', addCustomer);

// POST /api/products/customer-price - Set custom member price
router.post('/customer-price', saveCustomerPrice);
// DELETE /api/products/customer-price - Remove custom member price
router.delete('/customer-price', removeCustomerPrice);

// GET /api/products - Retrieve product list with member prices
router.get('/', getProducts);

// POST /api/products - Add a new product
router.post('/', addProduct);

module.exports = router;
