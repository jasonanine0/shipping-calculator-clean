// Backend: backend/routes/alerts.js

const express = require('express');
const router = express.Router();

// In-memory storage (replace with database)
let alerts = [];

// Create alert
router.post('/create', (req, res) => {
  const alert = {
    id: `ALERT${Date.now()}`,
    ...req.body,
    status: 'active',
    triggered: false
  };
  
  alerts.push(alert);
  
  res.json({
    success: true,
    message: 'Alert created successfully',
    data: alert
  });
});

// Get user alerts
router.get('/user/:email', (req, res) => {
  const userAlerts = alerts.filter(a => a.email === req.params.email);
  res.json({
    success: true,
    count: userAlerts.length,
    data: userAlerts
  });
});

// Check alerts (run this as cron job)
router.post('/check', async (req, res) => {
  const triggeredAlerts = [];
  
  for (const alert of alerts) {
    if (alert.status !== 'active') continue;
    
    // Fetch current price (you'd call your shipping API here)
    const currentPrice = await getCurrentPrice(alert.provider, alert.productData);
    
    if (currentPrice <= alert.targetPrice) {
      // Send email notification
      await sendPriceAlertEmail(alert, currentPrice);
      
      alert.status = 'triggered';
      alert.triggered = true;
      alert.triggeredAt = new Date();
      alert.triggeredPrice = currentPrice;
      
      triggeredAlerts.push(alert);
    }
  }
  
  res.json({
    success: true,
    triggered: triggeredAlerts.length,
    data: triggeredAlerts
  });
});

// Mock function - replace with real API call
async function getCurrentPrice(provider, productData) {
  // Call your shipping API to get current price
  return Math.random() * 200 + 100; // Mock price
}

// Mock function - replace with real email service
async function sendPriceAlertEmail(alert, currentPrice) {
  console.log(`📧 Sending email to ${alert.email}`);
  console.log(`Price dropped from $${alert.currentPrice} to $${currentPrice}!`);
  
  // Use SendGrid, Mailgun, or AWS SES here
  // Example with SendGrid:
  /*
  const sgMail = require('@sendgrid/mail');
  sgMail.setApiKey(process.env.SENDGRID_API_KEY);
  
  const msg = {
    to: alert.email,
    from: 'alerts@shipnaija.com',
    subject: '🎉 Price Drop Alert - Save Now!',
    html: `
      <h2>Great News! The price has dropped!</h2>
      <p>The shipping rate you were watching is now <strong>$${currentPrice}</strong></p>
      <p>Original price: $${alert.currentPrice}</p>
      <p>You save: $${(alert.currentPrice - currentPrice).toFixed(2)}!</p>
      <a href="https://shipnaija.com">Book Now</a>
    `
  };
  
  await sgMail.send(msg);
  */
}

module.exports = router;
