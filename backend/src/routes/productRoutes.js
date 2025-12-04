const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');

// POST /api/products/parse - Parse Amazon product URL
router.post('/parse', productController.parseProduct.bind(productController));

// GET /api/products/asin - Extract ASIN from URL
router.get('/asin', productController.extractASIN.bind(productController));

// POST /api/products/dimensional-weight - Calculate dimensional weight
router.post('/dimensional-weight', productController.calculateDimensionalWeight.bind(productController));

module.exports = router;
