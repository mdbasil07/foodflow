import React from 'react';
import { Heart, Menu, X } from 'lucide-react';

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setIsMenuOpen(false);
    }
  };

  return (
    <header className="fixed top-0 left-0 right-0 bg-white/95 backdrop-blur-sm shadow-sm z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-green-100 rounded-full">
              <Heart className="w-6 h-6 text-green-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-800">
              🌍 <span className="text-green-600">Food</span><span className="text-orange-500">Flow</span>
            </h1>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            <button
              onClick={() => scrollToSection('home')}
              className="text-gray-700 hover:text-green-600 font-medium transition-colors"
            >
              Home
            </button>
            <button
              onClick={() => scrollToSection('how-it-works')}
              className="text-gray-700 hover:text-green-600 font-medium transition-colors"
            >
              How It Works
            </button>
            <button
              onClick={() => scrollToSection('find-ngo')}
              className="text-gray-700 hover:text-green-600 font-medium transition-colors"
            >
              Find NGO
            </button>
            <button
              onClick={() => scrollToSection('donate')}
              className="text-gray-700 hover:text-green-600 font-medium transition-colors"
            >
              Donate
            </button>
            <button
              onClick={() => scrollToSection('impact')}
              className="text-gray-700 hover:text-green-600 font-medium transition-colors"
            >
              Impact
            </button>
            <button
              onClick={() => scrollToSection('contact')}
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-full font-medium transition-colors"
            >
              Join Us
            </button>
          </nav>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="md:hidden p-2 text-gray-700"
          >
            {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <nav className="md:hidden mt-4 pb-4 border-t border-gray-200">
            <div className="flex flex-col gap-4 pt-4">
              <button
                onClick={() => scrollToSection('home')}
                className="text-left text-gray-700 hover:text-green-600 font-medium transition-colors"
              >
                Home
              </button>
              <button
                onClick={() => scrollToSection('how-it-works')}
                className="text-left text-gray-700 hover:text-green-600 font-medium transition-colors"
              >
                How It Works
              </button>
              <button
                onClick={() => scrollToSection('find-ngo')}
                className="text-left text-gray-700 hover:text-green-600 font-medium transition-colors"
              >
                Find NGO
              </button>
              <button
                onClick={() => scrollToSection('donate')}
                className="text-left text-gray-700 hover:text-green-600 font-medium transition-colors"
              >
                Donate
              </button>
              <button
                onClick={() => scrollToSection('impact')}
                className="text-left text-gray-700 hover:text-green-600 font-medium transition-colors"
              >
                Impact
              </button>
              <button
                onClick={() => scrollToSection('contact')}
                className="text-left bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-full font-medium transition-colors w-fit"
              >
                Join Us
              </button>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;