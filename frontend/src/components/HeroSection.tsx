import React from 'react';
import { ArrowRight, Users, Leaf } from 'lucide-react';
import { useAnimatedCounter } from '../hooks/useAnimatedCounter';
import { mockStats } from '../data/mockData';

const HeroSection: React.FC = () => {
  const foodSaved = useAnimatedCounter(mockStats.totalFoodSaved);
  const mealsServed = useAnimatedCounter(mockStats.mealsServed);
  const carbonSaved = useAnimatedCounter(mockStats.carbonSaved);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="home" className="min-h-screen bg-gradient-to-br from-green-50 via-orange-50 to-green-100 pt-20">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Content */}
          <div className="space-y-8">
            <div className="space-y-4">
              <h1 className="text-5xl md:text-6xl font-bold text-gray-800 leading-tight">
                Turn <span className="text-green-600">Leftovers</span> into{' '}
                <span className="text-orange-500">Lifesavers</span>
              </h1>
              <p className="text-xl text-gray-600 leading-relaxed">
                Connect with NGOs nearby and donate surplus food with one click. 
                Every leftover counts. Feed a life, not a landfill.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={() => scrollToSection('donate')}
                className="bg-green-600 hover:bg-green-700 text-white px-8 py-4 rounded-full font-semibold text-lg transition-all duration-300 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                🍽️ Donate Food Now
                <ArrowRight className="w-5 h-5" />
              </button>
              <button
                onClick={() => scrollToSection('contact')}
                className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 rounded-full font-semibold text-lg transition-all duration-300 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                🏢 Register as NGO
                <Users className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-8">
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 text-center shadow-lg border border-green-100">
                <div className="text-3xl font-bold text-green-600 mb-2">
                  {foodSaved.toLocaleString()}kg
                </div>
                <div className="text-gray-600 font-medium">Total Food Saved</div>
              </div>
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 text-center shadow-lg border border-orange-100">
                <div className="text-3xl font-bold text-orange-500 mb-2">
                  {mealsServed.toLocaleString()}
                </div>
                <div className="text-gray-600 font-medium">Meals Served</div>
              </div>
              <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 text-center shadow-lg border border-green-100">
                <div className="text-3xl font-bold text-green-600 mb-2">
                  {carbonSaved.toLocaleString()}kg
                </div>
                <div className="text-gray-600 font-medium">CO₂ Prevented</div>
              </div>
            </div>
          </div>

          {/* Right Illustration */}
          <div className="relative">
            <div className="bg-white/90 backdrop-blur-sm rounded-3xl p-8 shadow-2xl border border-green-200">
              <img
                src="https://images.pexels.com/photos/6646918/pexels-photo-6646918.jpeg?auto=compress&cs=tinysrgb&w=800"
                alt="Community food sharing"
                className="w-full h-80 object-cover rounded-2xl"
              />
              <div className="absolute -top-4 -right-4 bg-green-500 text-white p-4 rounded-full shadow-lg animate-bounce">
                <Leaf className="w-8 h-8" />
              </div>
              <div className="absolute -bottom-4 -left-4 bg-orange-500 text-white p-4 rounded-full shadow-lg animate-pulse">
                <Users className="w-8 h-8" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;