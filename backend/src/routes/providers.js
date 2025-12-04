const express = require('express');
const router = express.Router();

// Mock database - Replace with actual MongoDB/PostgreSQL
let providers = [
  {
    id: '1',
    companyName: 'Heroshe',
    contactName: 'John Doe',
    email: 'contact@heroshe.com',
    phone: '+234 xxx xxx xxxx',
    website: 'https://www.heroshe.com',
    description: 'Leading freight forwarder from USA to Nigeria',
    services: ['Air Freight', 'Ocean Freight', 'Consolidation'],
    ratePerLb: 6.00,
    flatRate: null,
    deliveryDaysMin: 5,
    deliveryDaysMax: 7,
    features: 'Free US Address, Consolidation, Ocean Shipping Option',
    businessLicense: 'BL12345',
    taxId: 'TAX67890',
    status: 'active', // active, pending, suspended
    plan: 'gold', // gold, silver, bronze
    createdAt: new Date('2024-01-01'),
    approvedAt: new Date('2024-01-02'),
    stats: {
      totalViews: 1250,
      totalClicks: 340,
      totalBookings: 92,
      revenue: 5680
    }
  }
];

// @route   POST /api/providers/register
// @desc    Register new provider
// @access  Public
router.post('/register', async (req, res) => {
  try {
    const {
      companyName,
      contactName,
      email,
      phone,
      website,
      description,
      services,
      ratePerLb,
      flatRate,
      deliveryDaysMin,
      deliveryDaysMax,
      features,
      businessLicense,
      taxId
    } = req.body;

    // Validation
    if (!companyName || !contactName || !email || !phone || !description) {
      return res.status(400).json({
        success: false,
        error: 'Please provide all required fields'
      });
    }

    // Check if email already exists
    const existingProvider = providers.find(p => p.email === email);
    if (existingProvider) {
      return res.status(400).json({
        success: false,
        error: 'Email already registered'
      });
    }

    // Create new provider
    const newProvider = {
      id: String(providers.length + 1),
      companyName,
      contactName,
      email,
      phone,
      website: website || '',
      description,
      services: services || [],
      ratePerLb: parseFloat(ratePerLb) || null,
      flatRate: parseFloat(flatRate) || null,
      deliveryDaysMin: parseInt(deliveryDaysMin),
      deliveryDaysMax: parseInt(deliveryDaysMax),
      features: features || '',
      businessLicense: businessLicense || '',
      taxId: taxId || '',
      status: 'pending',
      plan: 'bronze',
      createdAt: new Date(),
      approvedAt: null,
      stats: {
        totalViews: 0,
        totalClicks: 0,
        totalBookings: 0,
        revenue: 0
      }
    };

    providers.push(newProvider);

    // Send notification email to admin (implement later)
    // sendAdminNotification(newProvider);

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully. We will review and contact you within 2-3 business days.',
      data: {
        id: newProvider.id,
        companyName: newProvider.companyName,
        status: newProvider.status
      }
    });
  } catch (error) {
    console.error('Provider registration error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error. Please try again later.'
    });
  }
});

// @route   GET /api/providers
// @desc    Get all providers (admin only)
// @access  Private (Admin)
router.get('/', async (req, res) => {
  try {
    const { status, plan } = req.query;

    let filteredProviders = [...providers];

    // Filter by status
    if (status) {
      filteredProviders = filteredProviders.filter(p => p.status === status);
    }

    // Filter by plan
    if (plan) {
      filteredProviders = filteredProviders.filter(p => p.plan === plan);
    }

    res.json({
      success: true,
      count: filteredProviders.length,
      data: filteredProviders
    });
  } catch (error) {
    console.error('Get providers error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   GET /api/providers/active
// @desc    Get all active providers (for calculator)
// @access  Public
router.get('/active', async (req, res) => {
  try {
    const activeProviders = providers.filter(p => p.status === 'active');

    // Map to calculator format
    const providerQuotes = activeProviders.map(p => ({
      provider: p.companyName.toLowerCase().replace(/\s+/g, '_'),
      name: p.companyName,
      ratePerLb: p.ratePerLb,
      flatRate: p.flatRate,
      deliveryDays: {
        min: p.deliveryDaysMin,
        max: p.deliveryDaysMax
      },
      features: p.features ? p.features.split(',').map(f => f.trim()) : [],
      url: p.website
    }));

    res.json({
      success: true,
      count: providerQuotes.length,
      data: providerQuotes
    });
  } catch (error) {
    console.error('Get active providers error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   GET /api/providers/:id
// @desc    Get provider by ID
// @access  Private (Provider/Admin)
router.get('/:id', async (req, res) => {
  try {
    const provider = providers.find(p => p.id === req.params.id);

    if (!provider) {
      return res.status(404).json({
        success: false,
        error: 'Provider not found'
      });
    }

    res.json({
      success: true,
      data: provider
    });
  } catch (error) {
    console.error('Get provider error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   PUT /api/providers/:id
// @desc    Update provider
// @access  Private (Provider/Admin)
router.put('/:id', async (req, res) => {
  try {
    const providerIndex = providers.findIndex(p => p.id === req.params.id);

    if (providerIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Provider not found'
      });
    }

    const {
      phone,
      website,
      description,
      ratePerLb,
      flatRate,
      deliveryDaysMin,
      deliveryDaysMax,
      features
    } = req.body;

    // Update provider (only allowed fields)
    const updatedProvider = {
      ...providers[providerIndex],
      phone: phone || providers[providerIndex].phone,
      website: website || providers[providerIndex].website,
      description: description || providers[providerIndex].description,
      ratePerLb: ratePerLb !== undefined ? parseFloat(ratePerLb) : providers[providerIndex].ratePerLb,
      flatRate: flatRate !== undefined ? parseFloat(flatRate) : providers[providerIndex].flatRate,
      deliveryDaysMin: deliveryDaysMin !== undefined ? parseInt(deliveryDaysMin) : providers[providerIndex].deliveryDaysMin,
      deliveryDaysMax: deliveryDaysMax !== undefined ? parseInt(deliveryDaysMax) : providers[providerIndex].deliveryDaysMax,
      features: features || providers[providerIndex].features,
      updatedAt: new Date()
    };

    providers[providerIndex] = updatedProvider;

    res.json({
      success: true,
      message: 'Provider updated successfully',
      data: updatedProvider
    });
  } catch (error) {
    console.error('Update provider error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   PUT /api/providers/:id/approve
// @desc    Approve provider application
// @access  Private (Admin)
router.put('/:id/approve', async (req, res) => {
  try {
    const providerIndex = providers.findIndex(p => p.id === req.params.id);

    if (providerIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Provider not found'
      });
    }

    providers[providerIndex].status = 'active';
    providers[providerIndex].approvedAt = new Date();

    // Send approval email to provider (implement later)
    // sendProviderApprovalEmail(providers[providerIndex]);

    res.json({
      success: true,
      message: 'Provider approved successfully',
      data: providers[providerIndex]
    });
  } catch (error) {
    console.error('Approve provider error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   PUT /api/providers/:id/reject
// @desc    Reject provider application
// @access  Private (Admin)
router.put('/:id/reject', async (req, res) => {
  try {
    const providerIndex = providers.findIndex(p => p.id === req.params.id);

    if (providerIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Provider not found'
      });
    }

    const { reason } = req.body;

    // Remove provider or mark as rejected
    providers = providers.filter(p => p.id !== req.params.id);

    // Send rejection email (implement later)
    // sendProviderRejectionEmail(provider, reason);

    res.json({
      success: true,
      message: 'Provider application rejected'
    });
  } catch (error) {
    console.error('Reject provider error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   PUT /api/providers/:id/suspend
// @desc    Suspend provider
// @access  Private (Admin)
router.put('/:id/suspend', async (req, res) => {
  try {
    const providerIndex = providers.findIndex(p => p.id === req.params.id);

    if (providerIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Provider not found'
      });
    }

    providers[providerIndex].status = 'suspended';
    providers[providerIndex].suspendedAt = new Date();

    // Send suspension email (implement later)
    // sendProviderSuspensionEmail(providers[providerIndex]);

    res.json({
      success: true,
      message: 'Provider suspended',
      data: providers[providerIndex]
    });
  } catch (error) {
    console.error('Suspend provider error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   PUT /api/providers/:id/plan
// @desc    Update provider plan
// @access  Private (Admin)
router.put('/:id/plan', async (req, res) => {
  try {
    const providerIndex = providers.findIndex(p => p.id === req.params.id);

    if (providerIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Provider not found'
      });
    }

    const { plan } = req.body;

    if (!['gold', 'silver', 'bronze'].includes(plan)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid plan. Must be gold, silver, or bronze'
      });
    }

    providers[providerIndex].plan = plan;

    res.json({
      success: true,
      message: 'Plan updated successfully',
      data: providers[providerIndex]
    });
  } catch (error) {
    console.error('Update plan error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   POST /api/providers/:id/track-view
// @desc    Track provider view
// @access  Public
router.post('/:id/track-view', async (req, res) => {
  try {
    const providerIndex = providers.findIndex(p => p.id === req.params.id);

    if (providerIndex !== -1) {
      providers[providerIndex].stats.totalViews += 1;
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Track view error:', error);
    res.status(500).json({ success: false });
  }
});

// @route   POST /api/providers/:id/track-click
// @desc    Track provider click
// @access  Public
router.post('/:id/track-click', async (req, res) => {
  try {
    const providerIndex = providers.findIndex(p => p.id === req.params.id);

    if (providerIndex !== -1) {
      providers[providerIndex].stats.totalClicks += 1;
    }

    res.json({ success: true });
  } catch (error) {
    console.error('Track click error:', error);
    res.status(500).json({ success: false });
  }
});

// @route   GET /api/providers/stats/platform
// @desc    Get platform-wide stats (admin)
// @access  Private (Admin)
router.get('/stats/platform', async (req, res) => {
  try {
    const stats = {
      totalProviders: providers.length,
      activeProviders: providers.filter(p => p.status === 'active').length,
      pendingProviders: providers.filter(p => p.status === 'pending').length,
      suspendedProviders: providers.filter(p => p.status === 'suspended').length,
      totalViews: providers.reduce((sum, p) => sum + p.stats.totalViews, 0),
      totalClicks: providers.reduce((sum, p) => sum + p.stats.totalClicks, 0),
      totalBookings: providers.reduce((sum, p) => sum + p.stats.totalBookings, 0),
      totalRevenue: providers.reduce((sum, p) => sum + p.stats.revenue, 0),
      plans: {
        gold: providers.filter(p => p.plan === 'gold').length,
        silver: providers.filter(p => p.plan === 'silver').length,
        bronze: providers.filter(p => p.plan === 'bronze').length
      }
    };

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Get platform stats error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

module.exports = router;
