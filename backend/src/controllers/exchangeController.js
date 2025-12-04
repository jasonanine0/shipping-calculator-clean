const exchangeRate = require('../services/exchangeRate');

class ExchangeController {
  /**
   * Get current USD to NGN exchange rate
   * GET /api/exchange/rate
   */
  async getRate(req, res, next) {
    try {
      const rateDetails = await exchangeRate.getExchangeRateDetails();

      res.json({
        success: true,
        data: rateDetails
      });

    } catch (error) {
      next(error);
    }
  }

  /**
   * Convert amount from USD to NGN
   * POST /api/exchange/convert
   */
  async convert(req, res, next) {
    try {
      const { amount, from, to } = req.body;

      if (!amount) {
        return res.status(400).json({
          error: { message: 'Amount is required' }
        });
      }

      const amountNum = parseFloat(amount);
      let converted;

      if (from === 'USD' && to === 'NGN') {
        converted = await exchangeRate.convertUSDtoNGN(amountNum);
      } else if (from === 'NGN' && to === 'USD') {
        converted = await exchangeRate.convertNGNtoUSD(amountNum);
      } else {
        return res.status(400).json({
          error: { message: 'Only USD <-> NGN conversion is supported' }
        });
      }

      const rate = await exchangeRate.getUSDtoNGN();

      res.json({
        success: true,
        data: {
          original: {
            amount: amountNum,
            currency: from
          },
          converted: {
            amount: converted,
            currency: to
          },
          rate,
          lastUpdated: exchangeRate.cache.lastUpdated
        }
      });

    } catch (error) {
      next(error);
    }
  }
}

module.exports = new ExchangeController();
