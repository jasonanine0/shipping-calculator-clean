class ShippingCalculatorService {
  constructor() {
    // Shipping rates as of Nov 2024 (update these regularly)
    this.providers = {
      heroshe: {
        name: 'Heroshe',
        ratePerKg: 11, // $11/kg
        ratePerLb: 8, // $8/lb for regular
        premiumRatePerLb: 6, // $6/lb for Heroshe Pro
        minimumWeight: 0.45, // kg
        minimumWeightLbs: 1, // lbs
        deliveryDays: { min: 10, max: 14 },
        features: ['Free US Address', 'Consolidation', 'Ocean Shipping Option'],
        url: 'https://www.heroshe.com'
      },
      gig_logistics: {
        name: 'GIG Logistics',
        ratePerLb: 4.49,
        minimumWeight: 11.2, // lbs
        flatRateFee: 50, // for shipments under 11.2 lbs
        deliveryDays: { min: 7, max: 10 },
        features: ['Free US Address', 'Houston Experience Centre'],
        url: 'https://globalshipping.giglogistics.com'
      },
      stackry: {
        name: 'Stackry',
        baseRatePerLb: 12, // Approximate, varies by carrier chosen
        deliveryDays: { min: 3, max: 7 },
        features: ['45 Days Free Storage', 'Tax-Free Oregon Warehouse', 'Multiple Carriers'],
        url: 'https://www.stackry.com'
      },
      shipito: {
        name: 'Shipito',
        baseRatePerLb: 10,
        minimumWeight: 1,
        deliveryDays: { min: 2, max: 5 },
        features: ['Free US Address', 'Multiple Carriers', 'Consolidation'],
        url: 'https://www.shipito.com'
      }
    };

    // Nigeria customs duties (simplified - actual rates vary by product category)
    this.customsRate = 0.50; // 50% effective duty rate
    this.vat = 0.075; // 7.5% VAT
  }

  /**
   * Convert weight to pounds
   */
  convertToPounds(weight, unit) {
    if (unit === 'kg') return weight * 2.20462;
    if (unit === 'lbs' || unit === 'lb') return weight;
    return weight;
  }

  /**
   * Calculate shipping cost for Heroshe
   */
  calculateHerosheRate(weightLbs, isPremium = false) {
    const rate = isPremium ? this.providers.heroshe.premiumRatePerLb : this.providers.heroshe.ratePerLb;
    const minWeight = this.providers.heroshe.minimumWeightLbs;
    
    const billableWeight = Math.max(weightLbs, minWeight);
    const shippingCost = billableWeight * rate;

    return {
      provider: 'heroshe',
      name: isPremium ? 'Heroshe Pro' : 'Heroshe',
      shippingCost: parseFloat(shippingCost.toFixed(2)),
      weightUsed: billableWeight,
      ratePerLb: rate,
      deliveryDays: isPremium ? { min: 5, max: 7 } : this.providers.heroshe.deliveryDays,
      features: this.providers.heroshe.features,
      url: this.providers.heroshe.url
    };
  }

  /**
   * Calculate shipping cost for GIG Logistics
   */
  calculateGIGRate(weightLbs) {
    const minWeight = this.providers.gig_logistics.minimumWeight;
    
    if (weightLbs < minWeight) {
      // Flat rate for packages under minimum weight
      return {
        provider: 'gig_logistics',
        name: 'GIG Logistics',
        shippingCost: this.providers.gig_logistics.flatRateFee,
        weightUsed: weightLbs,
        ratePerLb: null,
        flatRate: true,
        deliveryDays: this.providers.gig_logistics.deliveryDays,
        features: this.providers.gig_logistics.features,
        url: this.providers.gig_logistics.url
      };
    }

    const shippingCost = weightLbs * this.providers.gig_logistics.ratePerLb;

    return {
      provider: 'gig_logistics',
      name: 'GIG Logistics',
      shippingCost: parseFloat(shippingCost.toFixed(2)),
      weightUsed: weightLbs,
      ratePerLb: this.providers.gig_logistics.ratePerLb,
      deliveryDays: this.providers.gig_logistics.deliveryDays,
      features: this.providers.gig_logistics.features,
      url: this.providers.gig_logistics.url
    };
  }

  /**
   * Calculate shipping cost for Stackry
   */
  calculateStackryRate(weightLbs) {
    const shippingCost = weightLbs * this.providers.stackry.baseRatePerLb;

    return {
      provider: 'stackry',
      name: 'Stackry',
      shippingCost: parseFloat(shippingCost.toFixed(2)),
      weightUsed: weightLbs,
      ratePerLb: this.providers.stackry.baseRatePerLb,
      deliveryDays: this.providers.stackry.deliveryDays,
      features: this.providers.stackry.features,
      url: this.providers.stackry.url,
      note: 'Rate varies by chosen carrier'
    };
  }

  /**
   * Calculate shipping cost for Shipito
   */
  calculateShipitoRate(weightLbs) {
    const minWeight = this.providers.shipito.minimumWeight;
    const billableWeight = Math.max(weightLbs, minWeight);
    const shippingCost = billableWeight * this.providers.shipito.baseRatePerLb;

    return {
      provider: 'shipito',
      name: 'Shipito',
      shippingCost: parseFloat(shippingCost.toFixed(2)),
      weightUsed: billableWeight,
      ratePerLb: this.providers.shipito.baseRatePerLb,
      deliveryDays: this.providers.shipito.deliveryDays,
      features: this.providers.shipito.features,
      url: this.providers.shipito.url,
      note: 'Rate varies by chosen carrier'
    };
  }

  /**
   * Calculate estimated customs duties
   */
  calculateCustomsDuties(productPrice, shippingCost) {
    // CIF method: Customs, Insurance, Freight
    const cifValue = productPrice + shippingCost;
    const duties = cifValue * this.customsRate;
    const vat = cifValue * this.vat;
    
    return {
      duties: parseFloat(duties.toFixed(2)),
      vat: parseFloat(vat.toFixed(2)),
      total: parseFloat((duties + vat).toFixed(2))
    };
  }

  /**
   * Calculate total landed cost
   */
  calculateLandedCost(productPrice, shippingCost) {
    const customs = this.calculateCustomsDuties(productPrice, shippingCost);
    const total = productPrice + shippingCost + customs.total;

    return {
      productPrice,
      shippingCost,
      customsDuties: customs.duties,
      vat: customs.vat,
      totalCustoms: customs.total,
      totalCost: parseFloat(total.toFixed(2))
    };
  }

  /**
   * Get all shipping quotes for a product
   */
  getAllQuotes(weightLbs, productPrice) {
    const quotes = [
      this.calculateHerosheRate(weightLbs, false),
      this.calculateHerosheRate(weightLbs, true),
      this.calculateGIGRate(weightLbs),
      this.calculateStackryRate(weightLbs),
      this.calculateShipitoRate(weightLbs)
    ];

    // Calculate landed cost for each quote
    const quotesWithLandedCost = quotes.map(quote => {
      const landedCost = this.calculateLandedCost(productPrice, quote.shippingCost);
      
      return {
        ...quote,
        landedCost
      };
    });

    // Sort by total cost (cheapest first)
    quotesWithLandedCost.sort((a, b) => a.landedCost.totalCost - b.landedCost.totalCost);

    return quotesWithLandedCost;
  }

  /**
   * Get best value recommendation
   */
  getBestValue(quotes) {
    // Calculate value score (balance of price and speed)
    const scoredQuotes = quotes.map(quote => {
      const avgDeliveryDays = (quote.deliveryDays.min + quote.deliveryDays.max) / 2;
      const priceScore = 100 - (quote.landedCost.totalCost / quotes[0].landedCost.totalCost) * 100;
      const speedScore = 100 - (avgDeliveryDays / 14) * 100; // Normalize to 14 days max
      
      const valueScore = (priceScore * 0.7) + (speedScore * 0.3); // Weight price more heavily

      return {
        ...quote,
        valueScore: parseFloat(valueScore.toFixed(2))
      };
    });

    scoredQuotes.sort((a, b) => b.valueScore - a.valueScore);

    return {
      bestPrice: quotes[0],
      bestSpeed: quotes.reduce((fastest, quote) => 
        quote.deliveryDays.max < fastest.deliveryDays.max ? quote : fastest
      ),
      bestValue: scoredQuotes[0]
    };
  }
}

module.exports = new ShippingCalculatorService();
