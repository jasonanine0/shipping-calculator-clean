const express = require('express');
const router = express.Router();
const shippingController = require('../controllers/shippingController');

// POST /api/shipping/quotes - Get all shipping quotes
router.post('/quotes', shippingController.getQuotes.bind(shippingController));

// POST /api/shipping/calculate/:provider - Calculate for specific provider
router.post('/calculate/:provider', shippingController.calculateProvider.bind(shippingController));

// POST /api/shipping/customs - Calculate customs duties
router.post('/customs', shippingController.calculateCustoms.bind(shippingController));

// GET /api/shipping/providers - Get list of providers
router.get('/providers', shippingController.getProviders.bind(shippingController));

module.exports = router;
