# Nigeria Shipping Price Comparison App

## Overview
A web application that helps Nigerian shoppers compare shipping costs from US retailers (Amazon, eBay, etc.) to Nigeria across multiple forwarding services.

## Problem Statement
Nigerians shopping from US stores manually check multiple shipping forwarders (Heroshe, GIG Logistics, Stackry, Shipito, etc.) to find the best rates. This app aggregates all options in one place.

## Core Features (MVP)
- Parse Amazon product URLs to extract product details
- Calculate shipping costs across multiple forwarders
- Display total landed cost (product + shipping + customs/duties)
- Compare by price, speed, and value
- Real-time exchange rates (USD to NGN)

## Tech Stack
- **Frontend**: React + TypeScript + Tailwind CSS
- **Backend**: Node.js + Express
- **Database**: PostgreSQL
- **Cache**: Redis (optional for MVP)
- **Deployment**: AWS (EC2/ECS) or Vercel/Railway

## Revenue Model
1. Affiliate commissions from shipping companies
2. Premium features (price alerts, bulk calculations)
3. B2B tier for Nigerian retailers/personal shoppers

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn
- PostgreSQL (or use Supabase for easier setup)

### Installation
```bash
# Clone the repo
git clone <repo-url>
cd shipping-calculator

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your API keys

# Run development servers
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm start
```

## Project Structure
```
shipping-calculator/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── routes/
│   │   ├── utils/
│   │   └── server.js
│   ├── package.json
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   └── App.tsx
│   ├── package.json
│   └── tailwind.config.js
└── README.md
```

## API Integrations Needed
- Amazon Product Advertising API (or web scraping)
- Exchange rate API (fixer.io or exchangerate-api.io)
- Shipping forwarder APIs/scraping:
  - Heroshe
  - GIG Logistics
  - Stackry
  - Shipito
  - Aquantuo

## Development Roadmap

### Phase 1 (MVP - 2-3 weeks)
- [ ] Amazon URL parser
- [ ] Shipping rate calculator for top 3 forwarders
- [ ] Basic comparison UI
- [ ] Exchange rate integration
- [ ] Basic customs/duty calculator

### Phase 2 (1-2 months)
- [ ] User accounts
- [ ] Price tracking/alerts
- [ ] Multi-product consolidation calculator
- [ ] More shipping providers
- [ ] Advanced filtering/sorting

### Phase 3 (Future)
- [ ] Browser extension
- [ ] Mobile app
- [ ] B2B features
- [ ] Analytics dashboard

## Contributing
This is currently a solo project by Jason, but contributions welcome once we launch!

## License
MIT
