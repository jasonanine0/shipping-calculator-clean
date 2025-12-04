#!/usr/bin/env node

/**
 * ShipCompareNG - LIVE DEMO
 * This demonstrates how the backend works
 */

const shippingCalc = require('./services/shippingCalculator');
const amazonParser = require('./services/amazonParser');
const exchangeRate = require('./services/exchangeRate');

console.log('╔═══════════════════════════════════════════════════════════╗');
console.log('║         ShipCompareNG - BACKEND DEMO                     ║');
console.log('║   Compare Shipping Rates from USA to Nigeria             ║');
console.log('╚═══════════════════════════════════════════════════════════╝\n');

// Demo 1: Extract ASIN from Amazon URL
console.log('📦 Demo 1: Extract Product ASIN\n');
const testUrl = 'https://www.amazon.com/dp/B08N5WRWNW';
const asin = amazonParser.extractASIN(testUrl);
console.log(`URL: ${testUrl}`);
console.log(`ASIN: ${asin}\n`);

// Demo 2: Calculate shipping quotes
console.log('💰 Demo 2: Calculate Shipping Quotes\n');
console.log('Product Details:');
console.log('  - Weight: 2.5 lbs');
console.log('  - Price: $49.99\n');

const quotes = shippingCalc.getAllQuotes(2.5, 49.99);
const recommendations = shippingCalc.getBestValue(quotes);

console.log('📊 ALL SHIPPING OPTIONS:\n');
quotes.forEach((quote, index) => {
  console.log(`${index + 1}. ${quote.name}`);
  console.log(`   Shipping: $${quote.shippingCost.toFixed(2)}`);
  console.log(`   Total (with customs): $${quote.landedCost.totalCost.toFixed(2)}`);
  console.log(`   Delivery: ${quote.deliveryDays.min}-${quote.deliveryDays.max} days`);
  if (quote.features && quote.features.length > 0) {
    console.log(`   Features: ${quote.features.join(', ')}`);
  }
  console.log('');
});

console.log('🏆 RECOMMENDATIONS:\n');
console.log(`💵 CHEAPEST: ${recommendations.bestPrice.name} - $${recommendations.bestPrice.landedCost.totalCost.toFixed(2)}`);
console.log(`⚡ FASTEST: ${recommendations.bestSpeed.name} - ${recommendations.bestSpeed.deliveryDays.min}-${recommendations.bestSpeed.deliveryDays.max} days`);
console.log(`⭐ BEST VALUE: ${recommendations.bestValue.name} - $${recommendations.bestValue.landedCost.totalCost.toFixed(2)}\n`);

// Demo 3: Currency conversion
console.log('💱 Demo 3: Currency Conversion\n');
(async () => {
  try {
    const rate = await exchangeRate.getUSDtoNGN();
    const totalUSD = recommendations.bestPrice.landedCost.totalCost;
    const totalNGN = await exchangeRate.convertUSDtoNGN(totalUSD);
    
    console.log(`Exchange Rate: $1 = ₦${rate.toFixed(0)}`);
    console.log(`Total Cost: $${totalUSD.toFixed(2)} = ₦${totalNGN.toLocaleString('en-NG')}\n`);
    
    console.log('✅ ALL BACKEND SERVICES WORKING!\n');
    console.log('Next Steps:');
    console.log('1. Frontend: cd frontend && npm install && npm start');
    console.log('2. Backend: cd backend && npm run dev');
    console.log('3. Open: http://localhost:3000\n');
    
  } catch (error) {
    console.error('Error:', error.message);
  }
})();
