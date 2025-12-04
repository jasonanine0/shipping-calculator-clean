import React from 'react';

function Header() {
  return (
    <header className="bg-white shadow-sm">
      <div className="container mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-2">
            <svg className="w-8 h-8 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <h1 className="text-xl font-bold text-gray-900">
              ShipCompare<span className="text-primary-600">NG</span>
            </h1>
          </div>
          <nav className="hidden md:flex gap-6">
            <a href="/" className="text-gray-600 hover:text-gray-900 font-medium">
              Home
            </a>
            <a href="#how-it-works" className="text-gray-600 hover:text-gray-900 font-medium">
              How It Works
            </a>
            <a href="#about" className="text-gray-600 hover:text-gray-900 font-medium">
              About
            </a>
          </nav>
        </div>
      </div>
    </header>
  );
}

export default Header;
