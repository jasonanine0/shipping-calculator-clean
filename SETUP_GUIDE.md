# ShipCompareNG - Setup Guide

## Quick Start (Development)

### Prerequisites
Make sure you have installed:
- Node.js (v18 or higher)
- npm or yarn

### Installation Steps

1. **Backend Setup**

```bash
cd backend
npm install
cp .env.example .env
# Edit .env file if needed (defaults work for local development)
npm run dev
```

Backend will run on http://localhost:5000

2. **Frontend Setup**

Open a new terminal:

```bash
cd frontend
npm install
npm start
```

Frontend will run on http://localhost:3000

### Testing the App

1. Go to http://localhost:3000
2. Try these sample Amazon URLs:
   - https://www.amazon.com/dp/B08N5WRWNW (Kindle)
   - https://www.amazon.com/dp/B07ZPKN6YR (AirPods)
   - https://www.amazon.com/dp/B0BSHF7WHW (iPhone)

3. Or use manual mode:
   - Weight: 2.5 lbs
   - Price: $49.99

## Project Structure

```
shipping-calculator/
├── backend/
│   ├── src/
│   │   ├── controllers/     # Request handlers
│   │   ├── services/        # Business logic
│   │   ├── routes/          # API routes
│   │   └── server.js        # Entry point
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── pages/           # Page components
│   │   ├── services/        # API client
│   │   └── App.js           # Main app
│   └── package.json
└── README.md
```

## API Endpoints

### Products
- `POST /api/products/parse` - Parse Amazon URL
- `GET /api/products/asin?url=<url>` - Extract ASIN
- `POST /api/products/dimensional-weight` - Calculate dim weight

### Shipping
- `POST /api/shipping/quotes` - Get all shipping quotes
- `POST /api/shipping/calculate/:provider` - Calculate specific provider
- `POST /api/shipping/customs` - Calculate customs duties
- `GET /api/shipping/providers` - List all providers

### Exchange
- `GET /api/exchange/rate` - Get current USD/NGN rate
- `POST /api/exchange/convert` - Convert currency

## Features Implemented

✅ Amazon URL parsing
✅ Product weight & price extraction
✅ Multi-provider rate calculation
✅ Customs & VAT calculation
✅ Real-time currency conversion
✅ Responsive design
✅ Manual entry mode

## Next Steps

### Phase 1 Improvements (Week 1-2)
- [ ] Add error handling & retry logic
- [ ] Implement rate caching (Redis)
- [ ] Add more shipping providers
- [ ] Improve Amazon scraping reliability
- [ ] Add product category detection

### Phase 2 (Week 3-4)
- [ ] User accounts & authentication
- [ ] Save favorite products
- [ ] Price alerts system
- [ ] Comparison history
- [ ] Share quotes feature

### Phase 3 (Month 2)
- [ ] Database integration (PostgreSQL)
- [ ] Analytics dashboard
- [ ] API rate limiting per user
- [ ] Email notifications
- [ ] Affiliate tracking

## Deployment

### Backend (Railway/Heroku)
```bash
# Railway
railway login
railway init
railway up

# Or Heroku
heroku create shipcompare-api
git push heroku main
```

### Frontend (Vercel/Netlify)
```bash
# Vercel
vercel login
vercel --prod

# Or Netlify
netlify login
netlify deploy --prod
```

### Environment Variables for Production
```
# Backend
NODE_ENV=production
PORT=5000
DATABASE_URL=<postgres-url>
FRONTEND_URL=https://your-frontend.vercel.app

# Frontend
REACT_APP_API_URL=https://your-backend.railway.app/api
```

## Monetization Strategy

1. **Affiliate Commissions**
   - Sign up for Heroshe, GIG, etc. affiliate programs
   - Add affiliate tracking to all provider links
   - Earn 5-10% per referral

2. **Premium Features ($5-10/month)**
   - Unlimited price alerts
   - Bulk quote calculations
   - Priority support
   - Export to CSV

3. **B2B Tier ($50-100/month)**
   - API access
   - White-label solution
   - Advanced analytics
   - Dedicated account manager

## Marketing Plan

1. **Launch (Week 1)**
   - Post on Nigerian tech forums (Nairaland)
   - Share on X (Twitter) with hashtags #NigerianShopper #USAtoNigeria
   - Create TikTok videos showing comparisons
   - Post in Facebook groups (Nigeria Shopping, USA to Nigeria)

2. **Growth (Month 1-3)**
   - SEO optimization for "ship to Nigeria" keywords
   - YouTube tutorials
   - Partner with Nigerian tech influencers
   - Guest posts on Nigerian tech blogs

3. **Scale (Month 4+)**
   - Google Ads targeting Nigerian shoppers
   - Instagram/TikTok ads
   - Partnerships with shipping companies
   - Add more features based on user feedback

## Testing

### Manual Testing Checklist
- [ ] Parse valid Amazon URL
- [ ] Handle invalid URLs gracefully
- [ ] Manual entry with custom weight/price
- [ ] Currency conversion (USD/NGN)
- [ ] All provider calculations
- [ ] Responsive design (mobile/tablet/desktop)
- [ ] Quote card expansion
- [ ] External links work

### Common Issues & Solutions

**Issue**: Amazon blocks scraping
**Solution**: Use manual mode temporarily, implement rotating proxies later

**Issue**: Exchange rate API limit reached
**Solution**: Falls back to hardcoded rate (₦1650)

**Issue**: Can't extract product weight
**Solution**: Prompt user to use manual mode

## Support

For questions or issues:
- Create an issue on GitHub
- Email: your-email@example.com

## License

MIT License - feel free to use this for your own projects!
