const express = require('express');
const router = express.Router();

// Mock bookings database
let bookings = [];

// @route   POST /api/bookings/create
// @desc    Create a new booking
// @access  Public
router.post('/create', async (req, res) => {
  try {
    const {
      providerId,
      providerName,
      userEmail,
      userName,
      productPrice,
      weight,
      shippingCost,
      totalCost,
      deliveryDays
    } = req.body;

    // Validation
    if (!providerId || !userEmail || !productPrice || !weight) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields'
      });
    }

    // Create booking
    const newBooking = {
      id: `BK${Date.now()}`,
      providerId,
      providerName,
      userEmail,
      userName: userName || 'Guest',
      productPrice: parseFloat(productPrice),
      weight: parseFloat(weight),
      shippingCost: parseFloat(shippingCost),
      totalCost: parseFloat(totalCost),
      deliveryDays,
      status: 'pending', // pending, confirmed, in_transit, delivered, cancelled
      createdAt: new Date(),
      updatedAt: new Date()
    };

    bookings.push(newBooking);

    // Send confirmation email to user (implement later)
    // sendBookingConfirmationEmail(newBooking);

    // Notify provider (implement later)
    // notifyProvider(newBooking);

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: newBooking
    });
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   GET /api/bookings
// @desc    Get all bookings (admin)
// @access  Private (Admin)
router.get('/', async (req, res) => {
  try {
    const { status, providerId } = req.query;

    let filteredBookings = [...bookings];

    if (status) {
      filteredBookings = filteredBookings.filter(b => b.status === status);
    }

    if (providerId) {
      filteredBookings = filteredBookings.filter(b => b.providerId === providerId);
    }

    res.json({
      success: true,
      count: filteredBookings.length,
      data: filteredBookings
    });
  } catch (error) {
    console.error('Get bookings error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   GET /api/bookings/:id
// @desc    Get booking by ID
// @access  Public (with booking ID)
router.get('/:id', async (req, res) => {
  try {
    const booking = bookings.find(b => b.id === req.params.id);

    if (!booking) {
      return res.status(404).json({
        success: false,
        error: 'Booking not found'
      });
    }

    res.json({
      success: true,
      data: booking
    });
  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   PUT /api/bookings/:id/status
// @desc    Update booking status
// @access  Private (Provider/Admin)
router.put('/:id/status', async (req, res) => {
  try {
    const bookingIndex = bookings.findIndex(b => b.id === req.params.id);

    if (bookingIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Booking not found'
      });
    }

    const { status } = req.body;

    const validStatuses = ['pending', 'confirmed', 'in_transit', 'delivered', 'cancelled'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid status'
      });
    }

    bookings[bookingIndex].status = status;
    bookings[bookingIndex].updatedAt = new Date();

    // Send status update email (implement later)
    // sendStatusUpdateEmail(bookings[bookingIndex]);

    res.json({
      success: true,
      message: 'Booking status updated',
      data: bookings[bookingIndex]
    });
  } catch (error) {
    console.error('Update booking status error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   DELETE /api/bookings/:id
// @desc    Cancel booking
// @access  Public (with booking ID)
router.delete('/:id', async (req, res) => {
  try {
    const bookingIndex = bookings.findIndex(b => b.id === req.params.id);

    if (bookingIndex === -1) {
      return res.status(404).json({
        success: false,
        error: 'Booking not found'
      });
    }

    bookings[bookingIndex].status = 'cancelled';
    bookings[bookingIndex].updatedAt = new Date();

    res.json({
      success: true,
      message: 'Booking cancelled successfully'
    });
  } catch (error) {
    console.error('Cancel booking error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

// @route   GET /api/bookings/provider/:providerId
// @desc    Get bookings for specific provider
// @access  Private (Provider)
router.get('/provider/:providerId', async (req, res) => {
  try {
    const providerBookings = bookings.filter(
      b => b.providerId === req.params.providerId
    );

    // Calculate stats
    const stats = {
      total: providerBookings.length,
      pending: providerBookings.filter(b => b.status === 'pending').length,
      confirmed: providerBookings.filter(b => b.status === 'confirmed').length,
      in_transit: providerBookings.filter(b => b.status === 'in_transit').length,
      delivered: providerBookings.filter(b => b.status === 'delivered').length,
      cancelled: providerBookings.filter(b => b.status === 'cancelled').length,
      totalRevenue: providerBookings
        .filter(b => b.status !== 'cancelled')
        .reduce((sum, b) => sum + b.totalCost, 0)
    };

    res.json({
      success: true,
      data: {
        bookings: providerBookings,
        stats
      }
    });
  } catch (error) {
    console.error('Get provider bookings error:', error);
    res.status(500).json({
      success: false,
      error: 'Server error'
    });
  }
});

module.exports = router;
