import React from 'react';
import { Upload, MapPin, Truck, ArrowRight } from 'lucide-react';

const HowItWorks: React.FC = () => {
  const steps = [
    {
      icon: Upload,
      title: 'Donate',
      description: 'Enter event details & surplus food type through our simple form.',
      color: 'bg-green-100 text-green-600',
      number: '01'
    },
    {
      icon: MapPin,
      title: 'Connect',
      description: 'AI suggests nearest NGO for pickup based on location and availability.',
      color: 'bg-orange-100 text-orange-600',
      number: '02'
    },
    {
      icon: Truck,
      title: 'Deliver',
      description: 'Food collected & shared with those in need. Track your impact!',
      color: 'bg-green-100 text-green-600',
      number: '03'
    }
  ];

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section id="how-it-works" className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-6">
            How <span className="text-green-600">Food</span><span className="text-orange-500">Flow</span> Works
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Simple, fast, and impactful. Turn your surplus food into meals for those who need it most.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          {steps.map((step, index) => (
            <div key={index} className="relative">
              <div className="bg-gradient-to-br from-green-50 to-orange-50 rounded-3xl p-8 text-center shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 border border-green-100">
                <div className="relative mb-6">
                  <div className={`w-20 h-20 ${step.color} rounded-full flex items-center justify-center mx-auto shadow-lg`}>
                    <step.icon className="w-10 h-10" />
                  </div>
                  <div className="absolute -top-2 -right-2 bg-gray-800 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold">
                    {step.number}
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-4">{step.title}</h3>
                <p className="text-gray-600 leading-relaxed">{step.description}</p>
              </div>
              
              {/* Arrow between steps */}
              {index < steps.length - 1 && (
                <div className="hidden md:block absolute top-1/2 -right-4 transform -translate-y-1/2 z-10">
                  <ArrowRight className="w-8 h-8 text-green-400" />
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="text-center">
          <button
            onClick={() => scrollToSection('donate')}
            className="bg-gradient-to-r from-green-600 to-orange-500 hover:from-green-700 hover:to-orange-600 text-white px-10 py-4 rounded-full font-semibold text-lg transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
          >
            🚀 Get Started Now
          </button>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;