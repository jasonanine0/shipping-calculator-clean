import React from 'react';

function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-16">
      <div className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-4 gap-8 mb-8">
          {/* About */}
          <div>
            <h3 className="text-white font-bold mb-4">ShipCompareNG</h3>
            <p className="text-sm text-gray-400">
              Compare shipping rates from USA to Nigeria and save money on every order.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="/" className="hover:text-white">Home</a></li>
              <li><a href="#how-it-works" className="hover:text-white">How It Works</a></li>
              <li><a href="#about" className="hover:text-white">About</a></li>
            </ul>
          </div>

          {/* Supported Forwarders */}
          <div>
            <h4 className="text-white font-semibold mb-4">Forwarders</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="https://www.heroshe.com" target="_blank" rel="noopener noreferrer" className="hover:text-white">Heroshe</a></li>
              <li><a href="https://globalshipping.giglogistics.com" target="_blank" rel="noopener noreferrer" className="hover:text-white">GIG Logistics</a></li>
              <li><a href="https://www.stackry.com" target="_blank" rel="noopener noreferrer" className="hover:text-white">Stackry</a></li>
              <li><a href="https://www.shipito.com" target="_blank" rel="noopener noreferrer" className="hover:text-white">Shipito</a></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold mb-4">Contact</h4>
            <p className="text-sm text-gray-400">
              Have questions or feedback?<br />
              Reach out to us.
            </p>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-sm text-gray-400">
            © {new Date().getFullYear()} ShipCompareNG. All rights reserved.
          </p>
          <div className="flex gap-4 mt-4 md:mt-0">
            <a href="#" className="text-gray-400 hover:text-white">
              Privacy Policy
            </a>
            <a href="#" className="text-gray-400 hover:text-white">
              Terms of Service
            </a>
          </div>
        </div>

        <div className="mt-6 text-center">
          <p className="text-xs text-gray-500">
            Disclaimer: Prices are estimates based on current rates and may vary. 
            Always verify final costs with the shipping provider.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
