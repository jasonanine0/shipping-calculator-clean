import React, { useState } from 'react';

function QuoteCard({ quote, formatCurrency, isRecommended }) {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <div className={`bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow ${
      isRecommended ? 'border-2 border-primary-500' : 'border border-gray-200'
    }`}>
      <div className="p-6">
        <div className="flex justify-between items-start mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h4 className="text-lg font-bold text-gray-900">{quote.name}</h4>
              {isRecommended && (
                <span className="px-2 py-1 bg-primary-100 text-primary-700 text-xs font-semibold rounded">
                  RECOMMENDED
                </span>
              )}
            </div>
            <p className="text-sm text-gray-500">
              {quote.deliveryDays.min}-{quote.deliveryDays.max} business days
            </p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-gray-900">
              {formatCurrency(quote.landedCost.totalCost)}
            </p>
            <p className="text-xs text-gray-500">Total landed cost</p>
          </div>
        </div>

        {/* Cost Breakdown Toggle */}
        <button
          onClick={() => setShowDetails(!showDetails)}
          className="w-full text-left text-sm text-primary-600 hover:text-primary-700 font-medium flex items-center justify-between"
        >
          <span>{showDetails ? 'Hide' : 'Show'} cost breakdown</span>
          <svg 
            className={`w-4 h-4 transition-transform ${showDetails ? 'rotate-180' : ''}`}
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {/* Expanded Details */}
        {showDetails && (
          <div className="mt-4 pt-4 border-t border-gray-200 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Product Price</span>
              <span className="font-medium">{formatCurrency(quote.landedCost.productPrice)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Shipping Cost</span>
              <span className="font-medium">{formatCurrency(quote.landedCost.shippingCost)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Customs Duties</span>
              <span className="font-medium">{formatCurrency(quote.landedCost.customsDuties)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">VAT (7.5%)</span>
              <span className="font-medium">{formatCurrency(quote.landedCost.vat)}</span>
            </div>
            <div className="pt-2 border-t border-gray-200 flex justify-between font-semibold">
              <span>Total</span>
              <span>{formatCurrency(quote.landedCost.totalCost)}</span>
            </div>

            {/* Shipping Details */}
            <div className="mt-4 pt-3 border-t border-gray-100">
              <p className="text-xs text-gray-500 mb-2">Shipping Details:</p>
              <div className="flex justify-between text-xs text-gray-600">
                <span>Weight used</span>
                <span>{quote.weightUsed} lbs</span>
              </div>
              {quote.ratePerLb && (
                <div className="flex justify-between text-xs text-gray-600">
                  <span>Rate per lb</span>
                  <span>${quote.ratePerLb}</span>
                </div>
              )}
              {quote.flatRate && (
                <p className="text-xs text-gray-600 mt-1">
                  Flat rate applies (package under minimum weight)
                </p>
              )}
            </div>

            {/* Features */}
            {quote.features && quote.features.length > 0 && (
              <div className="mt-3">
                <p className="text-xs text-gray-500 mb-2">Features:</p>
                <ul className="space-y-1">
                  {quote.features.map((feature, idx) => (
                    <li key={idx} className="text-xs text-gray-600 flex items-start">
                      <svg className="w-3 h-3 text-green-500 mr-1 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Action Button */}
        <div className="mt-4">
          <a
            href={quote.url}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full text-center bg-primary-600 text-white py-2 px-4 rounded-lg font-medium hover:bg-primary-700 transition-colors"
          >
            Ship with {quote.name}
          </a>
        </div>

        {quote.note && (
          <p className="mt-2 text-xs text-gray-500 italic">* {quote.note}</p>
        )}
      </div>
    </div>
  );
}

export default QuoteCard;
