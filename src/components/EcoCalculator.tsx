import React, { useState } from 'react';
import { Leaf, Users, TrendingUp } from 'lucide-react';

const EcoCalculator: React.FC = () => {
  const [foodWeight, setFoodWeight] = useState(10);
  
  const peopleFed = Math.floor(foodWeight * 2.5); // 1kg feeds ~2.5 people
  const co2Saved = Math.floor(foodWeight * 2); // 1kg food ≈ 2kg CO₂ saved

  return (
    <section className="py-20 bg-gradient-to-br from-green-50 to-orange-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-6">
            🌿 Eco Impact <span className="text-green-600">Calculator</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            See the incredible environmental and social impact of your food donation.
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-3xl p-8 shadow-xl border border-green-100">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              {/* Calculator Input */}
              <div className="space-y-6">
                <div>
                  <label className="block text-2xl font-bold text-gray-800 mb-4">
                    🍽️ Enter food weight (kg)
                  </label>
                  <div className="relative">
                    <input
                      type="range"
                      min="1"
                      max="100"
                      value={foodWeight}
                      onChange={(e) => setFoodWeight(parseInt(e.target.value))}
                      className="w-full h-3 bg-green-200 rounded-lg appearance-none cursor-pointer slider"
                    />
                    <div className="flex justify-between text-sm text-gray-600 mt-2">
                      <span>1kg</span>
                      <span>100kg</span>
                    </div>
                  </div>
                  <div className="text-center mt-4">
                    <span className="text-4xl font-bold text-green-600">{foodWeight}kg</span>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-green-100 to-orange-100 rounded-2xl p-6 border border-green-200">
                  <h3 className="text-lg font-semibold text-gray-800 mb-3">💡 Did you know?</h3>
                  <ul className="text-gray-700 space-y-2 text-sm">
                    <li>• 1kg of food waste produces 2kg of CO₂ emissions</li>
                    <li>• Food waste accounts for 8% of global greenhouse gases</li>
                    <li>• 1 in 9 people worldwide go to bed hungry</li>
                    <li>• 1/3 of all food produced globally is wasted</li>
                  </ul>
                </div>
              </div>

              {/* Impact Results */}
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <h3 className="text-2xl font-bold text-gray-800 mb-2">Your Impact</h3>
                  <p className="text-gray-600">With {foodWeight}kg of donated food</p>
                </div>

                <div className="space-y-4">
                  <div className="bg-gradient-to-r from-orange-50 to-orange-100 rounded-2xl p-6 border border-orange-200 transform hover:scale-105 transition-transform">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-orange-200 rounded-full flex items-center justify-center">
                        <Users className="w-8 h-8 text-orange-600" />
                      </div>
                      <div>
                        <div className="text-3xl font-bold text-orange-600">{peopleFed}</div>
                        <div className="text-gray-700 font-medium">People Fed</div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-r from-green-50 to-green-100 rounded-2xl p-6 border border-green-200 transform hover:scale-105 transition-transform">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-green-200 rounded-full flex items-center justify-center">
                        <Leaf className="w-8 h-8 text-green-600" />
                      </div>
                      <div>
                        <div className="text-3xl font-bold text-green-600">{co2Saved}kg</div>
                        <div className="text-gray-700 font-medium">CO₂ Emissions Saved</div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-2xl p-6 border border-blue-200 transform hover:scale-105 transition-transform">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 bg-blue-200 rounded-full flex items-center justify-center">
                        <TrendingUp className="w-8 h-8 text-blue-600" />
                      </div>
                      <div>
                        <div className="text-3xl font-bold text-blue-600">{Math.floor(foodWeight * 0.8)}</div>
                        <div className="text-gray-700 font-medium">Meals Created</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Animated Eco Icons */}
                <div className="flex justify-center gap-4 mt-6">
                  <div className="animate-bounce">🌱</div>
                  <div className="animate-pulse">🌍</div>
                  <div className="animate-bounce" style={{ animationDelay: '0.5s' }}>💚</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default EcoCalculator;