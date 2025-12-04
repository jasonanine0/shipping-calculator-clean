const amazonParser = require('../services/amazonParser');

class ProductController {
  /**
   * Parse Amazon product URL
   * POST /api/products/parse
   */
  async parseProduct(req, res, next) {
    try {
      const { url } = req.body;

      if (!url) {
        return res.status(400).json({
          error: { message: 'Product URL is required' }
        });
      }

      // Validate it's an Amazon URL
      if (!url.includes('amazon.com')) {
        return res.status(400).json({
          error: { message: 'Only Amazon.com URLs are supported currently' }
        });
      }

      const productDetails = await amazonParser.parseProductDetails(url);

      res.json({
        success: true,
        data: productDetails
      });

    } catch (error) {
      next(error);
    }
  }

  /**
   * Extract ASIN from URL
   * GET /api/products/asin?url=<amazon-url>
   */
  async extractASIN(req, res, next) {
    try {
      const { url } = req.query;

      if (!url) {
        return res.status(400).json({
          error: { message: 'Product URL is required' }
        });
      }

      const asin = amazonParser.extractASIN(url);

      res.json({
        success: true,
        data: { asin }
      });

    } catch (error) {
      next(error);
    }
  }

  /**
   * Calculate dimensional weight
   * POST /api/products/dimensional-weight
   */
  async calculateDimensionalWeight(req, res, next) {
    try {
      const { length, width, height, unit } = req.body;

      if (!length || !width || !height) {
        return res.status(400).json({
          error: { message: 'Length, width, and height are required' }
        });
      }

      const dimensions = {
        length: parseFloat(length),
        width: parseFloat(width),
        height: parseFloat(height),
        unit: unit || 'inches'
      };

      const dimWeight = amazonParser.calculateDimensionalWeight(dimensions);

      res.json({
        success: true,
        data: {
          dimensions,
          dimensionalWeight: dimWeight,
          unit: 'lbs'
        }
      });

    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ProductController();
