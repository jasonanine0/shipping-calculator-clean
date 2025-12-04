const alertRoutes = require('../routes/alerts');
const trackingRoutes = require('../routes/tracking');
const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();

const app = express();

// backend/src/server.js
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const helmet = require('helmet');

app.use(helmet());
app.use(mongoSanitize());
app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
}));

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ==================== PROVIDERS DATA ====================
let providers = [
  {
    id: '1',
    companyName: 'Heroshe',
    contactName: 'John Doe',
    email: 'contact@heroshe.com',
    phone: '+234 xxx xxx xxxx',
    website: 'https://www.heroshe.com',
    description: 'Leading freight forwarder',
    services: ['Air Freight', 'Ocean Freight'],
    ratePerLb: 6.00,
    flatRate: null,
    deliveryDaysMin: 5,
    deliveryDaysMax: 7,
    features: 'Free US Address, Consolidation',
    status: 'active',
    plan: 'gold',
    stats: {
      totalViews: 1250,
      totalClicks: 340,
      totalBookings: 92,
      revenue: 5680
    }
  }
];

let bookings = [];

// ==================== PROVIDER ROUTES ====================

// Register provider
app.post('/api/providers/register', (req, res) => {
  try {
    const { companyName, contactName, email, phone, description, ratePerLb, deliveryDaysMin, deliveryDaysMax } = req.body;
    
    if (!companyName || !email) {
      return res.status(400).json({ success: false, error: 'Missing required fields' });
    }

    const newProvider = {
      id: String(providers.length + 1),
      companyName,
      contactName,
      email,
      phone,
      description,
      ratePerLb: parseFloat(ratePerLb) || 8.0,
      deliveryDaysMin: parseInt(deliveryDaysMin) || 7,
      deliveryDaysMax: parseInt(deliveryDaysMax) || 14,
      status: 'pending',
      plan: 'bronze',
      stats: { totalViews: 0, totalClicks: 0, totalBookings: 0, revenue: 0 }
    };

    providers.push(newProvider);

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      data: newProvider
    });
  } catch (error) {
    res.status(500).json({ success: false, error: 'Server error' });
  }
});

// Get all providers
app.get('/api/providers', (req, res) => {
  res.json({ success: true, count: providers.length, data: providers });
});

// Get active providers
app.get('/api/providers/active', (req, res) => {
  const active = providers.filter(p => p.status === 'active');
  res.json({ success: true, count: active.length, data: active });
});

// Get provider by ID
app.get('/api/providers/:id', (req, res) => {
  const provider = providers.find(p => p.id === req.params.id);
  if (!provider) {
    return res.status(404).json({ success: false, error: 'Provider not found' });
  }
  res.json({ success: true, data: provider });
});

// Update provider
app.put('/api/providers/:id', (req, res) => {
  const index = providers.findIndex(p => p.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ success: false, error: 'Provider not found' });
  }

  providers[index] = { ...providers[index], ...req.body, updatedAt: new Date() };
  res.json({ success: true, message: 'Provider updated', data: providers[index] });
});

// Approve provider
app.put('/api/providers/:id/approve', (req, res) => {
  const index = providers.findIndex(p => p.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ success: false, error: 'Provider not found' });
  }

  providers[index].status = 'active';
  providers[index].approvedAt = new Date();
  res.json({ success: true, message: 'Provider approved', data: providers[index] });
});

// Reject provider
app.put('/api/providers/:id/reject', (req, res) => {
  providers = providers.filter(p => p.id !== req.params.id);
  res.json({ success: true, message: 'Provider rejected' });
});

// Suspend provider
app.put('/api/providers/:id/suspend', (req, res) => {
  const index = providers.findIndex(p => p.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ success: false, error: 'Provider not found' });
  }

  providers[index].status = 'suspended';
  res.json({ success: true, message: 'Provider suspended', data: providers[index] });
});

// Update plan
app.put('/api/providers/:id/plan', (req, res) => {
  const index = providers.findIndex(p => p.id === req.params.id);
  if (index === -1) {
    return res.status(404).json({ success: false, error: 'Provider not found' });
  }

  providers[index].plan = req.body.plan;
  res.json({ success: true, message: 'Plan updated', data: providers[index] });
});

// Platform stats
app.get('/api/providers/stats/platform', (req, res) => {
  const stats = {
    totalProviders: providers.length,
    activeProviders: providers.filter(p => p.status === 'active').length,
    pendingProviders: providers.filter(p => p.status === 'pending').length,
    totalViews: providers.reduce((sum, p) => sum + p.stats.totalViews, 0),
    totalClicks: providers.reduce((sum, p) => sum + p.stats.totalClicks, 0),
    totalRevenue: providers.reduce((sum, p) => sum + p.stats.revenue, 0)
  };
  res.json({ success: true, data: stats });
});
app.use('/api/alerts', alertRoutes);
app.use('/api/tracking', trackingRoutes);

console.log('✅ Alert routes loaded');
console.log('✅ Tracking routes loaded');
// ==================== BOOKING ROUTES ====================

app.post('/api/bookings/create', (req, res) => {
  const newBooking = {
    id: `BK${Date.now()}`,
    ...req.body,
    status: 'pending',
    createdAt: new Date()
  };
  bookings.push(newBooking);
  res.status(201).json({ success: true, data: newBooking });
});

app.get('/api/bookings', (req, res) => {
  res.json({ success: true, count: bookings.length, data: bookings });
});

// ==================== SHIPPING QUOTES (ORIGINAL) ====================

const EXCHANGE_RATE_API = 'https://api.exchangerate-api.com/v4/latest/USD';

const shippingProviders = {
  heroshe: {
    name: 'Heroshe Pro',
    ratePerLb: 6.00,
    deliveryDays: { min: 5, max: 7 },
    features: ['Free US Address', 'Consolidation', 'Ocean Shipping Option'],
    url: 'https://www.heroshe.com'
  },
  heroshe_standard: {
    name: 'Heroshe',
    ratePerLb: 8.00,
    deliveryDays: { min: 10, max: 14 },
    features: ['Free US Address', 'Consolidation', 'Ocean Shipping Option'],
    url: 'https://www.heroshe.com'
  },
  shipito: {
    name: 'Shipito',
    ratePerLb: 10.00,
    deliveryDays: { min: 2, max: 5 },
    features: ['Free US Address', 'Multiple Carriers', 'Consolidation'],
    url: 'https://www.shipito.com',
    note: 'Rate varies by chosen carrier'
  },
  stackry: {
    name: 'Stackry',
    ratePerLb: 12.00,
    deliveryDays: { min: 3, max: 7 },
    features: ['45 Days Free Storage', 'Tax-Free Oregon Warehouse', 'Multiple Carriers'],
    url: 'https://www.stackry.com',
    note: 'Rate varies by chosen carrier'
  },
  gig_logistics: {
    name: 'GIG Logistics',
    flatRate: 50.00,
    deliveryDays: { min: 7, max: 10 },
    features: ['Free US Address', 'Houston Experience Centre'],
    url: 'https://globalshipping.giglogistics.com'
  }
};

app.post('/api/shipping/quotes', async (req, res) => {
  try {
    const { productPrice, weight } = req.body;

    if (!weight || !productPrice) {
      return res.status(400).json({
        success: false,
        error: { message: 'Weight and product price are required' }
      });
    }

    const exchangeRateResponse = await axios.get(EXCHANGE_RATE_API);
    const exchangeRate = exchangeRateResponse.data.rates.NGN;

    const quotes = Object.entries(shippingProviders).map(([key, provider]) => {
      const shippingCost = provider.flatRate || (provider.ratePerLb * weight);
      const cif = productPrice + shippingCost;
      const customsDuties = cif * 0.50;
      const vat = (cif + customsDuties) * 0.075;
      const totalCustoms = customsDuties + vat;
      const totalCost = productPrice + shippingCost + totalCustoms;

      return {
        provider: key,
        name: provider.name,
        shippingCost,
        weightUsed: weight,
        ratePerLb: provider.ratePerLb || null,
        flatRate: provider.flatRate || false,
        deliveryDays: provider.deliveryDays,
        features: provider.features,
        url: provider.url,
        note: provider.note,
        landedCost: {
          productPrice,
          shippingCost,
          customsDuties,
          vat,
          totalCustoms,
          totalCost
        }
      };
    });

    quotes.sort((a, b) => a.landedCost.totalCost - b.landedCost.totalCost);

    const recommendations = {
      bestPrice: quotes[0],
      bestSpeed: quotes.sort((a, b) => a.deliveryDays.min - b.deliveryDays.min)[0],
      bestValue: quotes[0]
    };

    res.json({
      success: true,
      data: {
        quotes: quotes.sort((a, b) => a.landedCost.totalCost - b.landedCost.totalCost),
        recommendations,
        meta: {
          weight: { value: weight, unit: 'lbs' },
          productPrice: { usd: productPrice, ngn: productPrice * exchangeRate },
          exchangeRate: {
            rate: exchangeRate,
            baseCurrency: 'USD',
            targetCurrency: 'NGN',
            lastUpdated: Date.now(),
            source: 'exchangerate-api.com'
          }
        }
      }
    });
  } catch (error) {
    console.error('Error:', error);
    res.status(500).json({ success: false, error: 'Failed to calculate shipping quotes' });
  }
});

app.get('/api/shipping/providers', (req, res) => {
  res.json({ success: true, data: Object.values(shippingProviders) });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'ShipNaija API is running' });
});

// Root
app.get('/', (req, res) => {
  res.json({
    name: 'ShipNaija API',
    version: '2.0.0',
    endpoints: {
      shipping: '/api/shipping/quotes',
      providers: '/api/providers',
      bookings: '/api/bookings'
    }
  });
});

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`\n✅ ShipNaija API running on port ${PORT}`);
  console.log(`🌐 http://localhost:${PORT}`);
  console.log(`\n📦 Available endpoints:`);
  console.log('   - POST /api/shipping/quotes');
console.log('   - POST /api/providers/register  ⭐');
  console.log('   - GET  /api/providers           ⭐');
  console.log('   - PUT  /api/providers/:id       ⭐');
  console.log('   - POST /api/bookings/create     ⭐');
  console.log('\n✨ Phase 1-3 Backend Ready!\n');
});

module.exports = app;