// Backend: backend/routes/referrals.js

router.post('/generate-code', async (req, res) => {
  const { userId, email } = req.body;
  
  const referralCode = generateCode(email); // e.g., "JOHN-A3F9"
  
  await Referral.create({
    userId,
    code: referralCode,
    uses: 0,
    earnings: 0
  });
  
  res.json({
    success: true,
    code: referralCode,
    shareUrl: `https://shipnaija.com?ref=${referralCode}`
  });
});

router.post('/apply-referral', async (req, res) => {
  const { code, newUserId } = req.body;
  
  const referral = await Referral.findOne({ code });
  
  if (!referral) {
    return res.status(404).json({ error: 'Invalid code' });
  }
  
  // Give $10 credit to both users
  await User.findByIdAndUpdate(referral.userId, { $inc: { credits: 10 } });
  await User.findByIdAndUpdate(newUserId, { $inc: { credits: 10 } });
  
  referral.uses += 1;
  referral.earnings += 10;
  await referral.save();
  
  res.json({
    success: true,
    message: 'You both got $10!',
    yourCredit: 10,
    friendCredit: 10
  });
});