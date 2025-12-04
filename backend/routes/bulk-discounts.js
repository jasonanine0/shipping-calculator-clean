// Backend: backend/routes/bulk-discounts.js

const discountTiers = {
  basic: { min: 0, max: 10, discount: 0 },
  pro: { min: 11, max: 50, discount: 0.10 },
  enterprise: { min: 51, max: 999, discount: 0.20 }
};

router.post('/calculate-discount', (req, res) => {
  const { userId, monthlyShipments, totalCost } = req.body;
  
  let tier = 'basic';
  let discount = 0;
  
  if (monthlyShipments >= 51) {
    tier = 'enterprise';
    discount = 0.20;
  } else if (monthlyShipments >= 11) {
    tier = 'pro';
    discount = 0.10;
  }
  
  const discountAmount = totalCost * discount;
  const finalCost = totalCost - discountAmount;
  
  res.json({
    success: true,
    data: {
      tier,
      discount: `${discount * 100}%`,
      originalCost: totalCost,
      discountAmount,
      finalCost,
      monthlyShipments
    }
  });
});