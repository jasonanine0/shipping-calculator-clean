import React, { useState } from 'react';
import ProductForm from '../components/ProductForm';
import ShippingQuotes from '../components/ShippingQuotes';
import Header from '../components/Header';
import Footer from '../components/Footer';

function HomePage() {
  const [productData, setProductData] = useState(null);
  const [quotes, setQuotes] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleQuotesCalculated = (quotesData, product) => {
    setQuotes(quotesData);
    setProductData(product);
    setError(null);
  };

  const handleError = (errorMessage) => {
    setError(errorMessage);
    setQuotes(null);
  };

  const handleReset = () => {
    setProductData(null);
    setQuotes(null);
    setError(null);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-grow container mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Compare Shipping Rates to Nigeria
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Find the cheapest way to ship from Amazon and other US stores to Nigeria. 
            Compare Heroshe, GIG Logistics, Stackry, and more in seconds.
          </p>
        </div>

        {/* Error Display */}
        {error && (
          <div className="max-w-4xl mx-auto mb-6">
            <div className="bg-red-50 border border-red-200 text-red-700 px-6 py-4 rounded-lg">
              <div className="flex items-start">
                <svg className="w-5 h-5 mr-2 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <div>
                  <h3 className="font-semibold mb-1">Error</h3>
                  <p>{error}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Product Form */}
        <div className="max-w-4xl mx-auto mb-8">
          <ProductForm 
            onQuotesCalculated={handleQuotesCalculated}
            onError={handleError}
            onLoadingChange={setLoading}
          />
        </div>

        {/* Shipping Quotes */}
        {quotes && productData && (
          <div className="max-w-6xl mx-auto">
            <ShippingQuotes 
              quotes={quotes} 
              productData={productData}
              onReset={handleReset}
            />
          </div>
        )}

        {/* How It Works Section */}
        {!quotes && (
          <div className="max-w-4xl mx-auto mt-16">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-8">
              How It Works
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="bg-primary-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-primary-600">1</span>
                </div>
                <h3 className="text-xl font-semibold mb-2">Paste Your Link</h3>
                <p className="text-gray-600">
                  Copy any Amazon product URL and paste it into our calculator
                </p>
              </div>
              <div className="text-center">
                <div className="bg-primary-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-primary-600">2</span>
                </div>
                <h3 className="text-xl font-semibold mb-2">Get Instant Quotes</h3>
                <p className="text-gray-600">
                  See shipping costs from all major forwarders in one place
                </p>
              </div>
              <div className="text-center">
                <div className="bg-primary-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl font-bold text-primary-600">3</span>
                </div>
                <h3 className="text-xl font-semibold mb-2">Choose & Save</h3>
                <p className="text-gray-600">
                  Pick the best option for your budget and timeline
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default HomePage;
