const axios = require('axios');
const cheerio = require('cheerio');

class AmazonParserService {
  /**
   * Extract ASIN from Amazon URL
   * Example: https://www.amazon.com/dp/B08N5WRWNW/
   */
  extractASIN(url) {
    const patterns = [
      /\/dp\/([A-Z0-9]{10})/,
      /\/gp\/product\/([A-Z0-9]{10})/,
      /\/exec\/obidos\/ASIN\/([A-Z0-9]{10})/,
      /ASIN=([A-Z0-9]{10})/
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) return match[1];
    }
    
    throw new Error('Invalid Amazon URL - ASIN not found');
  }

  /**
   * Parse Amazon product page to extract details
   * This is a basic scraper - for production, consider using Amazon Product API
   */
  async parseProductDetails(url) {
    try {
      const asin = this.extractASIN(url);
      
      // For MVP, we'll scrape. For production, use Amazon Product Advertising API
      const response = await axios.get(url, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        },
        timeout: 10000
      });

      const $ = cheerio.load(response.data);

      // Extract product details
      const title = $('#productTitle').text().trim() || 
                   $('h1.product-title').text().trim() ||
                   'Unknown Product';

      const priceText = $('.a-price .a-offscreen').first().text() ||
                       $('#priceblock_ourprice').text() ||
                       $('#priceblock_dealprice').text() ||
                       '0';
      
      const price = this.parsePrice(priceText);

      // Extract dimensions and weight from product details
      const productDetails = this.extractDimensionsAndWeight($);

      // Extract image
      const image = $('#landingImage').attr('src') || 
                   $('.a-dynamic-image').first().attr('src') ||
                   '';

      // Extract availability
      const availability = $('#availability span').text().trim() || 
                          'Check availability';

      return {
        asin,
        title,
        price,
        currency: 'USD',
        image,
        availability,
        weight: productDetails.weight,
        dimensions: productDetails.dimensions,
        url: this.cleanUrl(url)
      };

    } catch (error) {
      if (error.response && error.response.status === 503) {
        throw new Error('Amazon temporarily blocked request - please try again');
      }
      throw new Error(`Failed to parse Amazon product: ${error.message}`);
    }
  }

  /**
   * Extract weight and dimensions from product details table
   */
  extractDimensionsAndWeight($) {
    const result = {
      weight: null,
      dimensions: null
    };

    // Check product details table
    $('#productDetails_detailBullets_sections1 tr, .prodDetTable tr, #detailBullets_feature_div li').each((i, elem) => {
      const text = $(elem).text();
      
      // Extract weight
      if (text.includes('Product Weight') || text.includes('Item Weight') || text.includes('Shipping Weight')) {
        const weightMatch = text.match(/(\d+\.?\d*)\s*(pounds|lbs|ounces|oz)/i);
        if (weightMatch) {
          let weight = parseFloat(weightMatch[1]);
          const unit = weightMatch[2].toLowerCase();
          
          // Convert to pounds
          if (unit.includes('oz') || unit.includes('ounce')) {
            weight = weight / 16;
          }
          result.weight = { value: weight, unit: 'lbs' };
        }
      }

      // Extract dimensions
      if (text.includes('Product Dimensions') || text.includes('Package Dimensions')) {
        const dimMatch = text.match(/(\d+\.?\d*)\s*x\s*(\d+\.?\d*)\s*x\s*(\d+\.?\d*)\s*(inches|in)/i);
        if (dimMatch) {
          result.dimensions = {
            length: parseFloat(dimMatch[1]),
            width: parseFloat(dimMatch[2]),
            height: parseFloat(dimMatch[3]),
            unit: 'inches'
          };
        }
      }
    });

    return result;
  }

  /**
   * Parse price string to float
   */
  parsePrice(priceText) {
    const cleaned = priceText.replace(/[^0-9.]/g, '');
    return parseFloat(cleaned) || 0;
  }

  /**
   * Clean Amazon URL to remove tracking parameters
   */
  cleanUrl(url) {
    try {
      const urlObj = new URL(url);
      return `https://www.amazon.com/dp/${this.extractASIN(url)}`;
    } catch {
      return url;
    }
  }

  /**
   * Calculate dimensional weight (used by shipping companies)
   * Formula: (Length x Width x Height) / 139 for international shipping
   */
  calculateDimensionalWeight(dimensions) {
    if (!dimensions) return null;
    
    const { length, width, height } = dimensions;
    return (length * width * height) / 139;
  }

  /**
   * Determine billable weight (higher of actual vs dimensional)
   */
  getBillableWeight(actualWeight, dimensions) {
    const dimWeight = this.calculateDimensionalWeight(dimensions);
    
    if (!actualWeight) return dimWeight;
    if (!dimWeight) return actualWeight;
    
    return Math.max(actualWeight, dimWeight);
  }
}

module.exports = new AmazonParserService();
