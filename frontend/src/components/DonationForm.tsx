import React, { useState } from 'react';
import { Upload, CheckCircle } from 'lucide-react';
import { DonationRequest } from '../types';

const DonationForm: React.FC = () => {
  const [formData, setFormData] = useState<DonationRequest>({
    donorName: '',
    contactNumber: '',
    eventType: '',
    foodType: '',
    quantity: '',
    timeSinceCooked: '',
    pickupAddress: ''
  });
  const [showConfirmation, setShowConfirmation] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowConfirmation(true);
    
    // Reset form after 5 seconds
    setTimeout(() => {
      setShowConfirmation(false);
      setFormData({
        donorName: '',
        contactNumber: '',
        eventType: '',
        foodType: '',
        quantity: '',
        timeSinceCooked: '',
        pickupAddress: ''
      });
    }, 5000);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  if (showConfirmation) {
    return (
      <section id="donate" className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mx-auto text-center">
            <div className="bg-gradient-to-br from-green-50 to-orange-50 rounded-3xl p-12 shadow-xl border border-green-200">
              <div className="mb-6">
                <CheckCircle className="w-20 h-20 text-green-500 mx-auto mb-4" />
                <h2 className="text-4xl font-bold text-gray-800 mb-4">🎉 Thank You!</h2>
              </div>
              <p className="text-xl text-gray-600 mb-6">
                Your food donation has been shared with NGOs nearby. You'll receive updates soon.
              </p>
              <div className="bg-white/80 rounded-2xl p-6 border border-green-100">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">What happens next?</h3>
                <ul className="text-gray-600 space-y-2">
                  <li>📱 NGOs will contact you within 30 minutes</li>
                  <li>🚚 Pickup will be arranged at your convenience</li>
                  <li>📊 You'll receive impact updates via SMS</li>
                  <li>🏆 Earn badges for your contribution!</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="donate" className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-6">
            🍽️ Donate <span className="text-green-600">Food</span> Today
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Fill out this simple form and we'll connect you with nearby NGOs ready to collect your surplus food.
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          <form onSubmit={handleSubmit} className="bg-gradient-to-br from-green-50 to-orange-50 rounded-3xl p-8 shadow-xl border border-green-100">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-lg font-semibold text-gray-700 mb-2">
                  👤 Donor Name *
                </label>
                <input
                  type="text"
                  name="donorName"
                  value={formData.donorName}
                  onChange={handleInputChange}
                  required
                  className="w-full p-4 text-lg border-2 border-gray-300 rounded-xl focus:border-green-500 focus:outline-none transition-colors"
                  placeholder="Your full name"
                />
              </div>

              <div>
                <label className="block text-lg font-semibold text-gray-700 mb-2">
                  📞 Contact Number *
                </label>
                <input
                  type="tel"
                  name="contactNumber"
                  value={formData.contactNumber}
                  onChange={handleInputChange}
                  required
                  className="w-full p-4 text-lg border-2 border-gray-300 rounded-xl focus:border-green-500 focus:outline-none transition-colors"
                  placeholder="+91 98765 43210"
                />
              </div>

              <div>
                <label className="block text-lg font-semibold text-gray-700 mb-2">
                  🎉 Event Type *
                </label>
                <select
                  name="eventType"
                  value={formData.eventType}
                  onChange={handleInputChange}
                  required
                  className="w-full p-4 text-lg border-2 border-gray-300 rounded-xl focus:border-green-500 focus:outline-none transition-colors"
                >
                  <option value="">Select event type</option>
                  <option value="Birthday">Birthday Party</option>
                  <option value="Wedding">Wedding</option>
                  <option value="Restaurant">Restaurant</option>
                  <option value="Corporate">Corporate Event</option>
                  <option value="Festival">Festival</option>
                  <option value="Others">Others</option>
                </select>
              </div>

              <div>
                <label className="block text-lg font-semibold text-gray-700 mb-2">
                  🍛 Food Type & Quantity *
                </label>
                <input
                  type="text"
                  name="foodType"
                  value={formData.foodType}
                  onChange={handleInputChange}
                  required
                  className="w-full p-4 text-lg border-2 border-gray-300 rounded-xl focus:border-green-500 focus:outline-none transition-colors"
                  placeholder="e.g., Rice, Curry, Sweets - 50 servings"
                />
              </div>

              <div>
                <label className="block text-lg font-semibold text-gray-700 mb-2">
                  ⏰ Time Since Cooked *
                </label>
                <select
                  name="timeSinceCooked"
                  value={formData.timeSinceCooked}
                  onChange={handleInputChange}
                  required
                  className="w-full p-4 text-lg border-2 border-gray-300 rounded-xl focus:border-green-500 focus:outline-none transition-colors"
                >
                  <option value="">Select freshness</option>
                  <option value="Just cooked">Just cooked (0-1 hour)</option>
                  <option value="1-2 hours">1-2 hours ago</option>
                  <option value="2-4 hours">2-4 hours ago</option>
                  <option value="4-6 hours">4-6 hours ago</option>
                </select>
              </div>

              <div>
                <label className="block text-lg font-semibold text-gray-700 mb-2">
                  📷 Upload Image (Optional)
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-green-500 transition-colors">
                  <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-600">Click to upload food image</p>
                  <input type="file" accept="image/*" className="hidden" />
                </div>
              </div>
            </div>

            <div className="mt-6">
              <label className="block text-lg font-semibold text-gray-700 mb-2">
                📍 Pickup Address *
              </label>
              <textarea
                name="pickupAddress"
                value={formData.pickupAddress}
                onChange={handleInputChange}
                required
                rows={3}
                className="w-full p-4 text-lg border-2 border-gray-300 rounded-xl focus:border-green-500 focus:outline-none transition-colors"
                placeholder="Complete address with landmarks for easy pickup"
              />
            </div>

            <div className="mt-8 text-center">
              <button
                type="submit"
                className="bg-gradient-to-r from-green-600 to-orange-500 hover:from-green-700 hover:to-orange-600 text-white px-12 py-4 rounded-full font-semibold text-xl transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                🚀 Submit Donation Request
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};

export default DonationForm;