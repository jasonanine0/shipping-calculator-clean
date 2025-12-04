const shippingCalculator = require('../services/shippingCalculator');
const exchangeRate = require('../services/exchangeRate');

class ShippingController {
  /**
   * Get all shipping quotes
   * POST /api/shipping/quotes
   */
  async getQuotes(req, res, next) {
    try {
      const { weight, weightUnit, productPrice, currency } = req.body;

      if (!weight || !productPrice) {
        return res.status(400).json({
          error: { message: 'Weight and product price are required' }
        });
      }

      // Convert weight to pounds
      const weightLbs = shippingCalculator.convertToPounds(
        parseFloat(weight),
        weightUnit || 'lbs'
      );

      // Ensure price is in USD
      let priceUSD = parseFloat(productPrice);
      if (currency === 'NGN') {
        priceUSD = await exchangeRate.convertNGNtoUSD(priceUSD);
      }

      // Get all quotes
      const quotes = shippingCalculator.getAllQuotes(weightLbs, priceUSD);

      // Get recommendations
      const recommendations = shippingCalculator.getBestValue(quotes);

      // Get current exchange rate for display
      const exchangeRateData = await exchangeRate.getExchangeRateDetails();

      res.json({
        success: true,
        data: {
          quotes,
          recommendations,
          meta: {
            weight: {
              value: weightLbs,
              unit: 'lbs'
            },
            productPrice: {
              usd: priceUSD,
              ngn: await exchangeRate.convertUSDtoNGN(priceUSD)
            },
            exchangeRate: exchangeRateData
          }
        }
      });

    } catch (error) {
      next(error);
    }
  }

  /**
   * Calculate shipping cost for specific provider
   * POST /api/shipping/calculate/:provider
   */
  async calculateProvider(req, res, next) {
    try {
      const { provider } = req.params;
      const { weight, weightUnit, productPrice } = req.body;

      if (!weight || !productPrice) {
        return res.status(400).json({
          error: { message: 'Weight and product price are required' }
        });
      }

      const weightLbs = shippingCalculator.convertToPounds(
        parseFloat(weight),
        weightUnit || 'lbs'
      );

      let quote;
      switch (provider.toLowerCase()) {
        case 'heroshe':
          quote = shippingCalculator.calculateHerosheRate(weightLbs, false);
          break;
        case 'heroshe-pro':
          quote = shippingCalculator.calculateHerosheRate(weightLbs, true);
          break;
        case 'gig':
          quote = shippingCalculator.calculateGIGRate(weightLbs);
          break;
        case 'stackry':
          quote = shippingCalculator.calculateStackryRate(weightLbs);
          break;
        case 'shipito':
          quote = shippingCalculator.calculateShipitoRate(weightLbs);
          break;
        default:
          return res.status(400).json({
            error: { message: 'Invalid provider. Options: heroshe, heroshe-pro, gig, stackry, shipito' }
          });
      }

      const landedCost = shippingCalculator.calculateLandedCost(
        parseFloat(productPrice),
        quote.shippingCost
      );

      res.json({
        success: true,
        data: {
          ...quote,
          landedCost
        }
      });

    } catch (error) {
      next(error);
    }
  }

  /**
   * Calculate customs duties
   * POST /api/shipping/customs
   */
  async calculateCustoms(req, res, next) {
    try {
      const { productPrice, shippingCost } = req.body;

      if (!productPrice || !shippingCost) {
        return res.status(400).json({
          error: { message: 'Product price and shipping cost are required' }
        });
      }

      const customs = shippingCalculator.calculateCustomsDuties(
        parseFloat(productPrice),
        parseFloat(shippingCost)
      );

      res.json({
        success: true,
        data: customs
      });

    } catch (error) {
      next(error);
    }
  }

  /**
   * Get list of available providers
   * GET /api/shipping/providers
   */
  async getProviders(req, res, next) {
    try {
      const providers = shippingCalculator.providers;

      res.json({
        success: true,
        data: Object.keys(providers).map(key => ({
          id: key,
          ...providers[key]
        }))
      });

    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ShippingController();
