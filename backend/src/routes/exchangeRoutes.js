const express = require('express');
const router = express.Router();
const exchangeController = require('../controllers/exchangeController');

// GET /api/exchange/rate - Get current exchange rate
router.get('/rate', exchangeController.getRate.bind(exchangeController));

// POST /api/exchange/convert - Convert currency
router.post('/convert', exchangeController.convert.bind(exchangeController));

module.exports = router;
