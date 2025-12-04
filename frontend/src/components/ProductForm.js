import React, { useState } from 'react';
import api from '../services/api';

function ProductForm({ onQuotesCalculated, onError, onLoadingChange }) {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [manualMode, setManualMode] = useState(false);
  const [manualData, setManualData] = useState({
    weight: '',
    price: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (manualMode) {
      await handleManualCalculation();
    } else {
      await handleUrlParsing();
    }
  };

  const handleUrlParsing = async () => {
    if (!url.trim()) {
      onError('Please enter a product URL');
      return;
    }

    setLoading(true);
    onLoadingChange(true);
    onError(null);

    try {
      // Parse the product from Amazon
      const productResponse = await api.parseProduct(url);
      const product = productResponse.data.data;

      if (!product.weight || !product.weight.value) {
        onError('Could not extract product weight. Please use manual entry mode.');
        setLoading(false);
        onLoadingChange(false);
        return;
      }

      // Get shipping quotes
      const quotesResponse = await api.getShippingQuotes({
        weight: product.weight.value,
        weightUnit: product.weight.unit,
        productPrice: product.price,
        currency: 'USD'
      });

      onQuotesCalculated(quotesResponse.data.data, product);
    } catch (error) {
      const errorMessage = error.response?.data?.error?.message || 
                          error.message || 
                          'Failed to calculate shipping. Please try manual mode.';
      onError(errorMessage);
    } finally {
      setLoading(false);
      onLoadingChange(false);
    }
  };

  const handleManualCalculation = async () => {
    const { weight, price } = manualData;

    if (!weight || !price) {
      onError('Please enter both weight and price');
      return;
    }

    if (parseFloat(weight) <= 0 || parseFloat(price) <= 0) {
      onError('Weight and price must be greater than zero');
      return;
    }

    setLoading(true);
    onLoadingChange(true);
    onError(null);

    try {
      const quotesResponse = await api.getShippingQuotes({
        weight: parseFloat(weight),
        weightUnit: 'lbs',
        productPrice: parseFloat(price),
        currency: 'USD'
      });

      const mockProduct = {
        title: 'Manual Entry',
        price: parseFloat(price),
        weight: { value: parseFloat(weight), unit: 'lbs' },
        image: null,
        url: null
      };

      onQuotesCalculated(quotesResponse.data.data, mockProduct);
    } catch (error) {
      const errorMessage = error.response?.data?.error?.message || 
                          'Failed to calculate shipping';
      onError(errorMessage);
    } finally {
      setLoading(false);
      onLoadingChange(false);
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 md:p-8">
      {/* Mode Toggle */}
      <div className="flex justify-center mb-6">
        <div className="inline-flex rounded-lg border border-gray-200 p-1">
          <button
            type="button"
            onClick={() => setManualMode(false)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              !manualMode 
                ? 'bg-primary-500 text-white' 
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            Parse URL
          </button>
          <button
            type="button"
            onClick={() => setManualMode(true)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              manualMode 
                ? 'bg-primary-500 text-white' 
                : 'text-gray-700 hover:bg-gray-100'
            }`}
          >
            Manual Entry
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {!manualMode ? (
          /* URL Mode */
          <div>
            <label htmlFor="url" className="block text-sm font-medium text-gray-700 mb-2">
              Amazon Product URL
            </label>
            <input
              type="url"
              id="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://www.amazon.com/dp/B08N5WRWNW"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
              disabled={loading}
            />
            <p className="mt-2 text-sm text-gray-500">
              Paste the full Amazon product URL from your browser
            </p>
          </div>
        ) : (
          /* Manual Mode */
          <div className="space-y-4">
            <div>
              <label htmlFor="weight" className="block text-sm font-medium text-gray-700 mb-2">
                Product Weight (lbs)
              </label>
              <input
                type="number"
                id="weight"
                step="0.01"
                min="0.1"
                value={manualData.weight}
                onChange={(e) => setManualData({ ...manualData, weight: e.target.value })}
                placeholder="2.5"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                disabled={loading}
              />
            </div>
            <div>
              <label htmlFor="price" className="block text-sm font-medium text-gray-700 mb-2">
                Product Price (USD)
              </label>
              <input
                type="number"
                id="price"
                step="0.01"
                min="1"
                value={manualData.price}
                onChange={(e) => setManualData({ ...manualData, price: e.target.value })}
                placeholder="49.99"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                disabled={loading}
              />
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-primary-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? (
            <span className="flex items-center justify-center">
              <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
              Calculating...
            </span>
          ) : (
            'Compare Shipping Rates'
          )}
        </button>
      </form>
    </div>
  );
}

export default ProductForm;
