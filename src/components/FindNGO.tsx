import React, { useState } from 'react';
import { MapPin, Phone, Star, Clock, Users, AlertCircle } from 'lucide-react';
import { mockNGOs } from '../data/mockData';

const FindNGO: React.FC = () => {
  const [location, setLocation] = useState('');
  const [urgentMode, setUrgentMode] = useState(false);
  const [showNGOs, setShowNGOs] = useState(false);

  const handleSearch = () => {
    if (location.trim()) {
      setShowNGOs(true);
    }
  };

  const requestPickup = (ngoName: string) => {
    alert(`🎉 Pickup request sent to ${ngoName}! They will contact you within 30 minutes.`);
  };

  const getAvailabilityColor = (availability: string) => {
    switch (availability) {
      case 'Available': return 'bg-green-100 text-green-800';
      case 'Busy': return 'bg-yellow-100 text-yellow-800';
      case 'Offline': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <section id="find-ngo" className="py-20 bg-gradient-to-br from-green-50 to-orange-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-6">
            Find <span className="text-green-600">NGOs</span> Nearby
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Our AI-powered matching system connects you with the nearest NGOs ready to collect your surplus food.
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          {/* Search Section */}
          <div className="bg-white rounded-3xl p-8 shadow-xl border border-green-100 mb-8">
            <div className="flex flex-col md:flex-row gap-4 items-end">
              <div className="flex-1">
                <label className="block text-lg font-semibold text-gray-700 mb-2">
                  📍 Enter your location
                </label>
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="City or Pin Code (e.g., Chennai, 600001)"
                  className="w-full p-4 text-lg border-2 border-gray-300 rounded-xl focus:border-green-500 focus:outline-none transition-colors"
                />
              </div>
              <button
                onClick={handleSearch}
                className="bg-green-600 hover:bg-green-700 text-white px-8 py-4 rounded-xl font-semibold text-lg transition-colors shadow-lg"
              >
                🔍 Find NGOs
              </button>
            </div>

            {/* Urgent Mode Toggle */}
            <div className="mt-6 flex items-center gap-3">
              <input
                type="checkbox"
                id="urgent-mode"
                checked={urgentMode}
                onChange={(e) => setUrgentMode(e.target.checked)}
                className="w-5 h-5 text-orange-500 rounded focus:ring-orange-500"
              />
              <label htmlFor="urgent-mode" className="flex items-center gap-2 text-gray-700 font-medium">
                <AlertCircle className="w-5 h-5 text-orange-500" />
                🚨 Urgent Donation Mode (Food expires in 2 hours)
              </label>
            </div>
          </div>

          {/* NGO Results */}
          {showNGOs && (
            <div className="space-y-6">
              <div className="text-center">
                <h3 className="text-2xl font-bold text-gray-800 mb-2">
                  {urgentMode ? '🚨 Urgent Pickup Available' : '📍 NGOs Near You'}
                </h3>
                <p className="text-gray-600">
                  Found {mockNGOs.length} NGOs within 5km of {location}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {mockNGOs.map((ngo) => (
                  <div
                    key={ngo.id}
                    className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 border border-green-100 transform hover:scale-105"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h4 className="text-xl font-bold text-gray-800 mb-1">{ngo.name}</h4>
                        <div className="flex items-center gap-2 text-gray-600 mb-2">
                          <MapPin className="w-4 h-4" />
                          <span>{ngo.location} • {ngo.distance}km away</span>
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getAvailabilityColor(ngo.availability)}`}>
                        {ngo.availability}
                      </span>
                    </div>

                    <div className="space-y-3 mb-6">
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-gray-500" />
                        <span className="text-gray-700">{ngo.contact}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Star className="w-4 h-4 text-yellow-500" />
                        <span className="text-gray-700">{ngo.rating}/5 rating</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-green-500" />
                        <span className="text-gray-700">{ngo.mealsServed.toLocaleString()} meals served</span>
                      </div>
                      {urgentMode && (
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-orange-500" />
                          <span className="text-orange-600 font-semibold">Can pickup within 30 minutes</span>
                        </div>
                      )}
                    </div>

                    <button
                      onClick={() => requestPickup(ngo.name)}
                      disabled={ngo.availability === 'Offline'}
                      className={`w-full py-3 rounded-xl font-semibold transition-colors ${
                        ngo.availability === 'Offline'
                          ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                          : urgentMode
                          ? 'bg-orange-500 hover:bg-orange-600 text-white'
                          : 'bg-green-600 hover:bg-green-700 text-white'
                      }`}
                    >
                      {ngo.availability === 'Offline' 
                        ? '❌ Currently Offline' 
                        : urgentMode 
                        ? '🚨 Request Urgent Pickup' 
                        : '📞 Request Pickup'
                      }
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default FindNGO;