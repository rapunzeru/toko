// Product Controller
// Handles incoming HTTP requests, validates request payloads, and delegates
// data manipulation to the Product Model
const {
  getAllProducts,
  getAllCustomers,
  createCustomer,
  setCustomerPrice,
  deleteCustomerPrice,
  createProduct,
} = require('../models/productModel');

// GET /api/products
// Fetch all available products with member prices
async function getProducts(req, res) {
  try {
    const products = await getAllProducts();
    res.json(products);
  } catch (error) {
    console.error('Failed to retrieve products:', error);
    res.status(500).json({
      error: 'Failed to retrieve product data from database',
    });
  }
}

// GET /api/products/customers
// Fetch all registered customer members
async function getCustomers(req, res) {
  try {
    const customers = await getAllCustomers();
    res.json(customers);
  } catch (error) {
    console.error('Failed to retrieve customers:', error);
    res.status(500).json({
      error: 'Failed to retrieve customer data from database',
    });
  }
}

// POST /api/products/customers
// Register a new customer member
async function addCustomer(req, res) {
  try {
    const { name, phone } = req.body;
    if (!name || String(name).trim() === '') {
      return res.status(400).json({ error: 'Customer name is required.' });
    }

    const newCustomer = await createCustomer({ name, phone });
    res.status(201).json(newCustomer);
  } catch (error) {
    console.error('Failed to create customer:', error);
    res.status(500).json({
      error: 'Failed to save customer to database',
    });
  }
}

// POST /api/products/customer-price
// Set custom price for a specific member and product
async function saveCustomerPrice(req, res) {
  try {
    const { customerId, productId, price } = req.body;

    if (
      !Number.isInteger(Number(customerId)) || Number(customerId) <= 0 ||
      !Number.isInteger(Number(productId)) || Number(productId) <= 0 ||
      price === undefined || price === null || price === '' ||
      !Number.isFinite(Number(price)) || Number(price) < 0
    ) {
      return res.status(400).json({ error: 'Valid customerId, productId, and price are required.' });
    }

    const updatedPrice = await setCustomerPrice({
      customerId: Number(customerId),
      productId: Number(productId),
      price: Math.round(Number(price)),
    });

    res.json(updatedPrice);
  } catch (error) {
    console.error('Failed to update customer price:', error);
    res.status(500).json({
      error: 'Failed to save customer-specific price',
    });
  }
}

// DELETE /api/products/customer-price
// Remove a custom price so the member pays the regular product price
async function removeCustomerPrice(req, res) {
  try {
    const { customerId, productId } = req.body;

    if (
      !Number.isInteger(Number(customerId)) || Number(customerId) <= 0 ||
      !Number.isInteger(Number(productId)) || Number(productId) <= 0
    ) {
      return res.status(400).json({ error: 'Valid customerId and productId are required.' });
    }

    await deleteCustomerPrice({ customerId, productId });
    res.status(204).end();
  } catch (error) {
    console.error('Failed to remove customer price:', error);
    res.status(500).json({
      error: 'Failed to remove customer-specific price',
    });
  }
}

// POST /api/products
// Validate request body and insert a new product record
async function addProduct(req, res) {
  try {
    const name = req.body.name || req.body.nama;
    const price = req.body.price !== undefined ? req.body.price : req.body.harga;
    const stock = req.body.stock !== undefined ? req.body.stock : req.body.stok;
    const sku = req.body.sku;
    const storeId = req.body.storeId;
    const memberPrices = req.body.memberPrices;

    if (!name || String(name).trim() === '') {
      return res.status(400).json({ error: 'Product name cannot be empty.' });
    }

    if (
      price === undefined || price === null || price === '' ||
      !Number.isFinite(Number(price)) || Number(price) < 0
    ) {
      return res.status(400).json({ error: 'Price must be a valid number greater than or equal to 0.' });
    }

    if (
      memberPrices !== undefined &&
      (!Array.isArray(memberPrices) || memberPrices.some((memberPrice) =>
        !memberPrice ||
        !Number.isInteger(Number(memberPrice.customerId)) ||
        Number(memberPrice.customerId) <= 0 ||
        memberPrice.price === undefined ||
        memberPrice.price === null ||
        memberPrice.price === '' ||
        !Number.isFinite(Number(memberPrice.price)) ||
        Number(memberPrice.price) < 0
      ))
    ) {
      return res.status(400).json({ error: 'Member prices must include a valid customerId and non-negative price.' });
    }

    const newProduct = await createProduct({
      name: String(name).trim(),
      price: Math.round(Number(price)),
      stock: stock !== undefined && stock !== '' ? Math.max(0, parseInt(stock, 10)) : 0,
      sku: sku,
      storeId: storeId ? Number(storeId) : undefined,
      memberPrices: Array.isArray(memberPrices)
        ? memberPrices.map((memberPrice) => ({
          ...memberPrice,
          price: Math.round(Number(memberPrice.price)),
        }))
        : memberPrices,
    });

    res.status(201).json(newProduct);
  } catch (error) {
    console.error('Failed to create product:', error);
    res.status(500).json({
      error: 'Failed to insert product into database',
    });
  }
}

module.exports = {
  getProducts,
  getCustomers,
  addCustomer,
  saveCustomerPrice,
  removeCustomerPrice,
  addProduct,
};
