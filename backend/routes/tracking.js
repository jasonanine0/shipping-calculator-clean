// Backend: backend/routes/tracking.js

const express = require('express');
const router = express.Router();

// Mock tracking database
const trackingData = {
  '1Z999AA10123456784': {
    trackingNumber: '1Z999AA10123456784',
    carrier: 'Heroshe',
    status: 'in_transit',
    progress: 2,
    estimatedDelivery: 'Dec 10, 2024',
    events: [
      {
        description: 'Out for delivery',
        location: 'Lagos, Nigeria',
        date: 'Dec 5, 2024 8:30 AM'
      },
      {
        description: 'Cleared customs',
        location: 'Murtala Muhammed Airport, Lagos',
        date: 'Dec 4, 2024 2:15 PM'
      },
      {
        description: 'Arrived in Nigeria',
        location: 'Lagos, Nigeria',
        date: 'Dec 3, 2024 11:00 PM'
      },
      {
        description: 'Departed facility',
        location: 'New York, USA',
        date: 'Dec 1, 2024 4:45 PM'
      },
      {
        description: 'Package picked up',
        location: 'Houston, TX',
        date: 'Nov 30, 2024 9:00 AM'
      }
    ]
  }
};

// Check tracking
router.post('/check', (req, res) => {
  const { trackingNumber } = req.body;
  
  const tracking = trackingData[trackingNumber];
  
  if (tracking) {
    res.json({
      success: true,
      data: tracking
    });
  } else {
    res.status(404).json({
      success: false,
      error: 'Tracking number not found'
    });
  }
});

// Auto-detect carrier (optional)
router.post('/detect-carrier', (req, res) => {
  const { trackingNumber } = req.body;
  
  let carrier = 'Unknown';
  
  if (trackingNumber.startsWith('1Z')) carrier = 'UPS';
  else if (/^\d{12}$/.test(trackingNumber)) carrier = 'FedEx';
  else if (/^\d{22}$/.test(trackingNumber)) carrier = 'USPS';
  else if (trackingNumber.startsWith('HS')) carrier = 'Heroshe';
  
  res.json({
    success: true,
    carrier
  });
});

module.exports = router;
