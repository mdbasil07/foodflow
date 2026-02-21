import React from 'react';
import { Heart, Facebook, Twitter, Instagram, Linkedin } from 'lucide-react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-gray-800 text-white py-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-green-600 rounded-full">
                <Heart className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-bold">
                🌍 <span className="text-green-400">Food</span><span className="text-orange-400">Flow</span>
              </h3>
            </div>
            <p className="text-gray-300 leading-relaxed">
              Together, we can make zero food waste a reality. Every leftover counts. 
              Feed a life, not a landfill.
            </p>
            <div className="flex gap-4">
              <a href="#" className="text-gray-400 hover:text-green-400 transition-colors">
                <Facebook className="w-6 h-6" />
              </a>
              <a href="#" className="text-gray-400 hover:text-green-400 transition-colors">
                <Twitter className="w-6 h-6" />
              </a>
              <a href="#" className="text-gray-400 hover:text-green-400 transition-colors">
                <Instagram className="w-6 h-6" />
              </a>
              <a href="#" className="text-gray-400 hover:text-green-400 transition-colors">
                <Linkedin className="w-6 h-6" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold mb-4 text-green-400">Quick Links</h4>
            <ul className="space-y-2">
              <li><a href="#home" className="text-gray-300 hover:text-white transition-colors">Home</a></li>
              <li><a href="#how-it-works" className="text-gray-300 hover:text-white transition-colors">How It Works</a></li>
              <li><a href="#find-ngo" className="text-gray-300 hover:text-white transition-colors">Find NGO</a></li>
              <li><a href="#donate" className="text-gray-300 hover:text-white transition-colors">Donate Food</a></li>
              <li><a href="#impact" className="text-gray-300 hover:text-white transition-colors">Our Impact</a></li>
            </ul>
          </div>

          {/* For Organizations */}
          <div>
            <h4 className="text-lg font-semibold mb-4 text-orange-400">For Organizations</h4>
            <ul className="space-y-2">
              <li><a href="#contact" className="text-gray-300 hover:text-white transition-colors">Register as Donor</a></li>
              <li><a href="#contact" className="text-gray-300 hover:text-white transition-colors">Join as NGO</a></li>
              <li><a href="#" className="text-gray-300 hover:text-white transition-colors">Corporate Partnerships</a></li>
              <li><a href="#" className="text-gray-300 hover:text-white transition-colors">Volunteer Program</a></li>
              <li><a href="#" className="text-gray-300 hover:text-white transition-colors">Success Stories</a></li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h4 className="text-lg font-semibold mb-4 text-green-400">Contact Us</h4>
            <div className="space-y-3 text-gray-300">
              <p>📧 hello@foodflow.org</p>
              <p>📞 +91 98765 43210</p>
              <p>📍 Chennai, Tamil Nadu, India</p>
              <p>🕒 24/7 Support Available</p>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-700 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-center md:text-left">
              <p className="text-gray-300 text-lg font-medium mb-2">
                🌎💚 "Together, we can make zero food waste a reality."
              </p>
              <p className="text-gray-400 text-sm">
                © 2024 FoodFlow. All rights reserved. • Powered by Bolt.ai
              </p>
            </div>
            <div className="flex gap-6 text-sm text-gray-400">
              <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-white transition-colors">Cookie Policy</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;