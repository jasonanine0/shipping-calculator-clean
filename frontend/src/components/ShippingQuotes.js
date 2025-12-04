import React, { useState } from 'react';
import QuoteCard from './QuoteCard';

function ShippingQuotes({ quotes, productData, onReset }) {
  const [currency, setCurrency] = useState('USD');
  const exchangeRate = quotes.meta?.exchangeRate?.rate || 1650;

  const formatCurrency = (amount, curr = currency) => {
    if (curr === 'NGN') {
      return `₦${(amount * exchangeRate).toLocaleString('en-NG', { maximumFractionDigits: 0 })}`;
    }
    return `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const recommendations = quotes.recommendations;
  const allQuotes = quotes.quotes;

  return (
    <div className="space-y-8">
      {/* Product Summary */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex justify-between items-start mb-4">
          <h2 className="text-2xl font-bold text-gray-900">Shipping Quotes</h2>
          <button
            onClick={onReset}
            className="text-primary-600 hover:text-primary-700 font-medium"
          >
            New Search
          </button>
        </div>

        <div className="flex items-start gap-4">
          {productData.image && (
            <img 
              src={productData.image} 
              alt={productData.title}
              className="w-24 h-24 object-contain rounded border"
            />
          )}
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 mb-2">{productData.title}</h3>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Price:</span>
                <span className="ml-2 font-medium">{formatCurrency(productData.price)}</span>
              </div>
              {productData.weight && (
                <div>
                  <span className="text-gray-500">Weight:</span>
                  <span className="ml-2 font-medium">
                    {productData.weight.value} {productData.weight.unit}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Currency Toggle */}
        <div className="mt-4 flex items-center justify-end gap-2">
          <span className="text-sm text-gray-600">Show prices in:</span>
          <div className="inline-flex rounded-lg border border-gray-200 p-1">
            <button
              onClick={() => setCurrency('USD')}
              className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                currency === 'USD' 
                  ? 'bg-primary-500 text-white' 
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              USD
            </button>
            <button
              onClick={() => setCurrency('NGN')}
              className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                currency === 'NGN' 
                  ? 'bg-primary-500 text-white' 
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              NGN
            </button>
          </div>
          {currency === 'NGN' && (
            <span className="text-xs text-gray-500 ml-2">
              (Rate: $1 = ₦{exchangeRate.toFixed(0)})
            </span>
          )}
        </div>
      </div>

      {/* Recommendations */}
      <div className="grid md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4 border-2 border-green-200">
          <div className="flex items-center gap-2 mb-2">
            <svg className="w-5 h-5 text-green-600" fill="currentColor" viewBox="0 0 20 20">
              <path d="M8.433 7.418c.155-.103.346-.196.567-.267v1.698a2.305 2.305 0 01-.567-.267C8.07 8.34 8 8.114 8 8c0-.114.07-.34.433-.582zM11 12.849v-1.698c.22.071.412.164.567.267.364.243.433.468.433.582 0 .114-.07.34-.433.582a2.305 2.305 0 01-.567.267z" />
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-13a1 1 0 10-2 0v.092a4.535 4.535 0 00-1.676.662C6.602 6.234 6 7.009 6 8c0 .99.602 1.765 1.324 2.246.48.32 1.054.545 1.676.662v1.941c-.391-.127-.68-.317-.843-.504a1 1 0 10-1.51 1.31c.562.649 1.413 1.076 2.353 1.253V15a1 1 0 102 0v-.092a4.535 4.535 0 001.676-.662C13.398 13.766 14 12.991 14 12c0-.99-.602-1.765-1.324-2.246A4.535 4.535 0 0011 9.092V7.151c.391.127.68.317.843.504a1 1 0 101.511-1.31c-.563-.649-1.413-1.076-2.354-1.253V5z" clipRule="evenodd" />
            </svg>
            <h3 className="font-semibold text-green-900">Cheapest</h3>
          </div>
          <p className="text-sm text-green-800 font-medium">{recommendations.bestPrice.name}</p>
          <p className="text-2xl font-bold text-green-900 mt-1">
            {formatCurrency(recommendations.bestPrice.landedCost.totalCost)}
          </p>
        </div>

        <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 border-2 border-blue-200">
          <div className="flex items-center gap-2 mb-2">
            <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
            </svg>
            <h3 className="font-semibold text-blue-900">Fastest</h3>
          </div>
          <p className="text-sm text-blue-800 font-medium">{recommendations.bestSpeed.name}</p>
          <p className="text-2xl font-bold text-blue-900 mt-1">
            {recommendations.bestSpeed.deliveryDays.min}-{recommendations.bestSpeed.deliveryDays.max} days
          </p>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4 border-2 border-purple-200">
          <div className="flex items-center gap-2 mb-2">
            <svg className="w-5 h-5 text-purple-600" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            <h3 className="font-semibold text-purple-900">Best Value</h3>
          </div>
          <p className="text-sm text-purple-800 font-medium">{recommendations.bestValue.name}</p>
          <p className="text-lg font-bold text-purple-900 mt-1">
            {formatCurrency(recommendations.bestValue.landedCost.totalCost)}
            <span className="text-sm font-normal"> in {recommendations.bestValue.deliveryDays.max} days</span>
          </p>
        </div>
      </div>

      {/* All Quotes */}
      <div>
        <h3 className="text-xl font-bold text-gray-900 mb-4">All Options</h3>
        <div className="grid gap-4">
          {allQuotes.map((quote, index) => (
            <QuoteCard 
              key={`${quote.provider}-${index}`} 
              quote={quote}
              formatCurrency={formatCurrency}
              isRecommended={
                quote.provider === recommendations.bestPrice.provider ||
                quote.provider === recommendations.bestValue.provider
              }
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export default ShippingQuotes;
