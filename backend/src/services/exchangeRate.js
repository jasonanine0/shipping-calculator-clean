const axios = require('axios');

class ExchangeRateService {
  constructor() {
    this.cache = {
      rate: null,
      lastUpdated: null
    };
    this.cacheExpiry = 3600000; // 1 hour in milliseconds
  }

  /**
   * Get USD to NGN exchange rate
   * Uses free API from exchangerate-api.io or fixer.io
   */
  async getUSDtoNGN() {
    // Check cache first
    if (this.isCacheValid()) {
      return this.cache.rate;
    }

    try {
      // Try exchangerate-api.io (free tier available)
      const response = await axios.get('https://api.exchangerate-api.com/v4/latest/USD', {
        timeout: 5000
      });

      if (response.data && response.data.rates && response.data.rates.NGN) {
        const rate = response.data.rates.NGN;
        this.updateCache(rate);
        return rate;
      }

      throw new Error('Invalid response from exchange rate API');
    } catch (error) {
      console.error('Exchange rate API error:', error.message);
      
      // Fallback to a recent approximate rate if API fails
      const fallbackRate = 1650; // Approximate as of Nov 2024
      console.log(`Using fallback exchange rate: ${fallbackRate}`);
      return fallbackRate;
    }
  }

  /**
   * Convert USD to NGN
   */
  async convertUSDtoNGN(amountUSD) {
    const rate = await this.getUSDtoNGN();
    return parseFloat((amountUSD * rate).toFixed(2));
  }

  /**
   * Convert NGN to USD
   */
  async convertNGNtoUSD(amountNGN) {
    const rate = await this.getUSDtoNGN();
    return parseFloat((amountNGN / rate).toFixed(2));
  }

  /**
   * Get exchange rate with metadata
   */
  async getExchangeRateDetails() {
    const rate = await this.getUSDtoNGN();
    
    return {
      rate,
      baseCurrency: 'USD',
      targetCurrency: 'NGN',
      lastUpdated: this.cache.lastUpdated,
      source: 'exchangerate-api.com'
    };
  }

  /**
   * Check if cached rate is still valid
   */
  isCacheValid() {
    if (!this.cache.rate || !this.cache.lastUpdated) {
      return false;
    }

    const now = Date.now();
    const elapsed = now - this.cache.lastUpdated;
    
    return elapsed < this.cacheExpiry;
  }

  /**
   * Update cache with new rate
   */
  updateCache(rate) {
    this.cache.rate = rate;
    this.cache.lastUpdated = Date.now();
  }

  /**
   * Clear cache (useful for testing or manual refresh)
   */
  clearCache() {
    this.cache.rate = null;
    this.cache.lastUpdated = null;
  }
}

module.exports = new ExchangeRateService();
