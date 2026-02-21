import React from 'react';
import { TrendingUp, Users, Leaf, Award } from 'lucide-react';
import { useAnimatedCounter } from '../hooks/useAnimatedCounter';
import { mockStats, topDonors } from '../data/mockData';

const ImpactDashboard: React.FC = () => {
  const totalDonations = useAnimatedCounter(mockStats.totalDonations);
  const mealsServed = useAnimatedCounter(mockStats.mealsServed);
  const ngosConnected = useAnimatedCounter(mockStats.ngosConnected);
  const carbonSaved = useAnimatedCounter(mockStats.carbonSaved);

  return (
    <section id="impact" className="py-20 bg-gradient-to-br from-green-50 to-orange-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-6">
            Our <span className="text-green-600">Impact</span> Together
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            See the incredible difference we're making together in reducing food waste and feeding communities.
          </p>
        </div>

        {/* Impact Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          <div className="bg-white rounded-2xl p-8 text-center shadow-lg hover:shadow-xl transition-all duration-300 border border-green-100 transform hover:scale-105">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <TrendingUp className="w-8 h-8 text-green-600" />
            </div>
            <div className="text-4xl font-bold text-green-600 mb-2">
              {totalDonations.toLocaleString()}
            </div>
            <div className="text-gray-600 font-medium">Total Donations Made</div>
            <div className="w-full bg-green-100 rounded-full h-2 mt-4">
              <div className="bg-green-500 h-2 rounded-full" style={{ width: '85%' }}></div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-8 text-center shadow-lg hover:shadow-xl transition-all duration-300 border border-orange-100 transform hover:scale-105">
            <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="w-8 h-8 text-orange-600" />
            </div>
            <div className="text-4xl font-bold text-orange-600 mb-2">
              {mealsServed.toLocaleString()}
            </div>
            <div className="text-gray-600 font-medium">Total Meals Served</div>
            <div className="w-full bg-orange-100 rounded-full h-2 mt-4">
              <div className="bg-orange-500 h-2 rounded-full" style={{ width: '92%' }}></div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-8 text-center shadow-lg hover:shadow-xl transition-all duration-300 border border-green-100 transform hover:scale-105">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Award className="w-8 h-8 text-green-600" />
            </div>
            <div className="text-4xl font-bold text-green-600 mb-2">
              {ngosConnected}
            </div>
            <div className="text-gray-600 font-medium">Total NGOs Connected</div>
            <div className="w-full bg-green-100 rounded-full h-2 mt-4">
              <div className="bg-green-500 h-2 rounded-full" style={{ width: '78%' }}></div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-8 text-center shadow-lg hover:shadow-xl transition-all duration-300 border border-green-100 transform hover:scale-105">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Leaf className="w-8 h-8 text-green-600" />
            </div>
            <div className="text-4xl font-bold text-green-600 mb-2">
              {carbonSaved.toLocaleString()}kg
            </div>
            <div className="text-gray-600 font-medium">Carbon Emission Saved</div>
            <div className="text-sm text-gray-500 mt-2">1 donation ≈ 2 kg CO₂ saved</div>
          </div>
        </div>

        {/* Leaderboard */}
        <div className="bg-white rounded-3xl p-8 shadow-xl border border-green-100">
          <div className="text-center mb-8">
            <h3 className="text-3xl font-bold text-gray-800 mb-4">
              🏅 Food Heroes Leaderboard
            </h3>
            <p className="text-gray-600">
              Celebrating our top contributors making the biggest impact
            </p>
          </div>

          <div className="space-y-4">
            {topDonors.map((donor, index) => (
              <div
                key={index}
                className={`flex items-center justify-between p-6 rounded-2xl transition-all duration-300 ${
                  index === 0 
                    ? 'bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-200' 
                    : 'bg-gray-50 hover:bg-gray-100'
                }`}
              >
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg ${
                    index === 0 ? 'bg-yellow-400 text-yellow-900' :
                    index === 1 ? 'bg-gray-300 text-gray-700' :
                    index === 2 ? 'bg-orange-300 text-orange-900' :
                    'bg-green-100 text-green-700'
                  }`}>
                    {index + 1}
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800">{donor.name}</h4>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {donor.badges.map((badge, badgeIndex) => (
                        <span
                          key={badgeIndex}
                          className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded-full"
                        >
                          {badge}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-green-600">
                    {donor.meals.toLocaleString()}
                  </div>
                  <div className="text-gray-600 text-sm">meals contributed</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ImpactDashboard;