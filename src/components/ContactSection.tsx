import React, { useState } from 'react';
import { Mail, Phone, MapPin, Send } from 'lucide-react';

const ContactSection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'donor' | 'ngo'>('donor');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    location: '',
    organizationType: '',
    message: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert(`🎉 Thank you! We'll contact you soon to get you started as a ${activeTab === 'donor' ? 'donor' : 'NGO partner'}.`);
    setFormData({
      name: '',
      email: '',
      location: '',
      organizationType: '',
      message: ''
    });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <section id="contact" className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-800 mb-6">
            🤝 Join Our <span className="text-green-600">Community</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Whether you're a donor or an NGO, join our mission to eliminate food waste and feed communities.
          </p>
        </div>

        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Contact Info */}
            <div className="space-y-8">
              <div>
                <h3 className="text-3xl font-bold text-gray-800 mb-6">Get in Touch</h3>
                <p className="text-gray-600 text-lg leading-relaxed mb-8">
                  Ready to make a difference? We're here to help you get started on your journey 
                  to reduce food waste and create positive impact in your community.
                </p>
              </div>

              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                    <Mail className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800">Email Us</h4>
                    <p className="text-gray-600">hello@foodflow.org</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                    <Phone className="w-6 h-6 text-orange-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800">Call Us</h4>
                    <p className="text-gray-600">+91 98765 43210</p>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                    <MapPin className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800">Visit Us</h4>
                    <p className="text-gray-600">Chennai, Tamil Nadu, India</p>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-green-50 to-orange-50 rounded-2xl p-6 border border-green-100">
                <h4 className="font-bold text-gray-800 mb-3">🌟 Why Join FoodFlow?</h4>
                <ul className="text-gray-700 space-y-2">
                  <li>• Make immediate impact in your community</li>
                  <li>• Connect with like-minded organizations</li>
                  <li>• Track your environmental contribution</li>
                  <li>• Get recognition for your efforts</li>
                  <li>• Access to our support network</li>
                </ul>
              </div>
            </div>

            {/* Contact Form */}
            <div className="bg-gradient-to-br from-green-50 to-orange-50 rounded-3xl p-8 shadow-xl border border-green-100">
              {/* Tabs */}
              <div className="flex mb-8">
                <button
                  onClick={() => setActiveTab('donor')}
                  className={`flex-1 py-3 px-6 rounded-l-xl font-semibold transition-colors ${
                    activeTab === 'donor'
                      ? 'bg-green-600 text-white'
                      : 'bg-white text-gray-700 hover:bg-green-50'
                  }`}
                >
                  🍽️ For Donors
                </button>
                <button
                  onClick={() => setActiveTab('ngo')}
                  className={`flex-1 py-3 px-6 rounded-r-xl font-semibold transition-colors ${
                    activeTab === 'ngo'
                      ? 'bg-orange-500 text-white'
                      : 'bg-white text-gray-700 hover:bg-orange-50'
                  }`}
                >
                  🏢 For NGOs
                </button>
              </div>

              {/* Tab Content */}
              <div className="mb-6">
                {activeTab === 'donor' ? (
                  <div>
                    <h4 className="text-xl font-bold text-gray-800 mb-2">Register Your Venue</h4>
                    <p className="text-gray-600">
                      Register your venue or business to donate surplus food regularly and make a lasting impact.
                    </p>
                  </div>
                ) : (
                  <div>
                    <h4 className="text-xl font-bold text-gray-800 mb-2">Partner With Us</h4>
                    <p className="text-gray-600">
                      Sign up to receive donation alerts nearby and help feed your community.
                    </p>
                  </div>
                )}
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Name *
                    </label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      required
                      className="w-full p-3 border-2 border-gray-300 rounded-xl focus:border-green-500 focus:outline-none transition-colors"
                      placeholder="Your full name"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Email *
                    </label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      className="w-full p-3 border-2 border-gray-300 rounded-xl focus:border-green-500 focus:outline-none transition-colors"
                      placeholder="your@email.com"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Location *
                    </label>
                    <input
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleInputChange}
                      required
                      className="w-full p-3 border-2 border-gray-300 rounded-xl focus:border-green-500 focus:outline-none transition-colors"
                      placeholder="City, State"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Organization Type *
                    </label>
                    <select
                      name="organizationType"
                      value={formData.organizationType}
                      onChange={handleInputChange}
                      required
                      className="w-full p-3 border-2 border-gray-300 rounded-xl focus:border-green-500 focus:outline-none transition-colors"
                    >
                      <option value="">Select type</option>
                      {activeTab === 'donor' ? (
                        <>
                          <option value="Restaurant">Restaurant</option>
                          <option value="Hotel">Hotel</option>
                          <option value="Catering">Catering Service</option>
                          <option value="Event Hall">Event Hall</option>
                          <option value="Corporate">Corporate</option>
                          <option value="Individual">Individual</option>
                        </>
                      ) : (
                        <>
                          <option value="NGO">NGO</option>
                          <option value="Charity">Charity Organization</option>
                          <option value="Shelter">Shelter</option>
                          <option value="Food Bank">Food Bank</option>
                          <option value="Community Kitchen">Community Kitchen</option>
                        </>
                      )}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Message
                  </label>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    rows={4}
                    className="w-full p-3 border-2 border-gray-300 rounded-xl focus:border-green-500 focus:outline-none transition-colors"
                    placeholder="Tell us more about your organization and how you'd like to contribute..."
                  />
                </div>

                <button
                  type="submit"
                  className={`w-full py-4 rounded-xl font-semibold text-lg transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 flex items-center justify-center gap-2 ${
                    activeTab === 'donor'
                      ? 'bg-green-600 hover:bg-green-700 text-white'
                      : 'bg-orange-500 hover:bg-orange-600 text-white'
                  }`}
                >
                  <Send className="w-5 h-5" />
                  Join FoodFlow Community
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ContactSection;