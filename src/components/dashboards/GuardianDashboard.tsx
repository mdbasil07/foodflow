import React, { useState } from 'react';
import { Download, Phone, User, Heart, FileText, Send } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTranslation } from '../../contexts/LanguageContext';
import { useHealthData } from '../../hooks/useHealthData';
import { speechService } from '../../utils/speech';
import { exportToCSV } from '../../utils/excel';

const GuardianDashboard: React.FC = () => {
  const { user } = useAuth();
  const t = useTranslation();
  const { data: healthData } = useHealthData();
  const [reportType, setReportType] = useState<'weekly' | 'monthly'>('weekly');

  const callElderly = () => {
    speechService.speak(
      user?.language === 'ta' 
        ? 'முதியவரை அழைக்கிறோம்'
        : 'Calling elderly person'
    );
    if (user?.elderlyPersonPhone) {
      window.open(`tel:${user.elderlyPersonPhone}`);
    }
  };

  const callEmergency = () => {
    speechService.speak(
      user?.language === 'ta' 
        ? 'அவசர அழைப்பு'
        : 'Emergency call'
    );
    window.open('tel:108');
  };

  const downloadReport = () => {
    const reportData = [{
      'Elderly Person': user?.elderlyPersonName || 'N/A',
      'Report Type': reportType,
      'Heart Rate': `${healthData.heart_rate} bpm`,
      'Oxygen Level': `${healthData.oxygen_level}%`,
      'Temperature': `${healthData.temperature}°C`,
      'Fall Detected': healthData.fall_detected ? 'Yes' : 'No',
      'Last Sync': healthData.last_sync,
      'Battery Level': `${healthData.battery_level}%`,
      'Generated Date': new Date().toLocaleDateString(),
      'Medical History': user?.medicalHistory.map(h => `${h.condition} (${h.years} years)`).join('; ') || 'None',
      'Current Medications': user?.medications.map(m => `${m.name} (${m.years} years)`).join('; ') || 'None',
      'Emergency Calls': '0', // This would be tracked in real implementation
      'Grocery Orders': 'Recent orders tracked',
      'Dress Orders': 'Recent orders tracked'
    }];

    exportToCSV(reportData, `elderly-${reportType}-report`);
    speechService.speak(
      user?.language === 'ta' 
        ? 'அறிக்கை பதிவிறக்கப்பட்டது'
        : 'Report downloaded'
    );
  };

  const sendWhatsAppReport = () => {
    const reportText = `
🏥 *Elderly Health Report*

👤 *Name:* ${user?.elderlyPersonName || 'N/A'}
❤️ *Heart Rate:* ${healthData.heart_rate} bpm
🫁 *Oxygen Level:* ${healthData.oxygen_level}%
🌡️ *Temperature:* ${healthData.temperature}°C
🔋 *Device Battery:* ${healthData.battery_level}%
⏰ *Last Update:* ${healthData.last_sync}

${healthData.fall_detected ? '🚨 *ALERT: Fall detected!*' : '✅ *No falls detected*'}

Generated: ${new Date().toLocaleString()}
    `.trim();

    const encodedText = encodeURIComponent(reportText);
    window.open(`https://wa.me/?text=${encodedText}`, '_blank');
    
    speechService.speak(
      user?.language === 'ta' 
        ? 'WhatsApp அறிக்கை அனுப்பப்பட்டது'
        : 'WhatsApp report sent'
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-green-50 to-purple-50">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
            👨‍👩‍👧 {t('elderlyProfile')}
          </h1>
          <p className="text-xl text-gray-600">
            {t('welcome')}, {user?.guardianName || user?.fullName}!
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {/* Elderly Person Info */}
          <div className="xl:col-span-2 bg-gradient-to-br from-blue-50 to-blue-100 rounded-3xl p-6 shadow-lg border border-blue-200">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-blue-200 rounded-full">
                <User className="w-8 h-8 text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold text-blue-800">
                👤 Elderly Person Details
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white/80 rounded-2xl p-4 border border-blue-100">
                <h3 className="font-semibold text-gray-700 mb-2">Name</h3>
                <p className="text-lg text-gray-800">{user?.elderlyPersonName || 'N/A'}</p>
              </div>
              <div className="bg-white/80 rounded-2xl p-4 border border-blue-100">
                <h3 className="font-semibold text-gray-700 mb-2">Phone</h3>
                <p className="text-lg text-gray-800">{user?.elderlyPersonPhone || 'N/A'}</p>
              </div>
              <div className="bg-white/80 rounded-2xl p-4 border border-blue-100">
                <h3 className="font-semibold text-gray-700 mb-2">Age</h3>
                <p className="text-lg text-gray-800">{user?.age || 'N/A'}</p>
              </div>
              <div className="bg-white/80 rounded-2xl p-4 border border-blue-100">
                <h3 className="font-semibold text-gray-700 mb-2">Location</h3>
                <p className="text-lg text-gray-800">{user?.location || 'N/A'}</p>
              </div>
            </div>

            <div className="mt-4 bg-white/80 rounded-2xl p-4 border border-blue-100">
              <h3 className="font-semibold text-gray-700 mb-2">Address</h3>
              <p className="text-gray-800">{user?.address || 'N/A'}</p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-3xl p-6 shadow-lg border border-green-200">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-green-200 rounded-full">
                <Phone className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-green-800">
                📞 Quick Actions
              </h2>
            </div>

            <div className="space-y-4">
              <button
                onClick={callElderly}
                className="w-full p-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold text-lg transition-all duration-200 flex items-center justify-center gap-3"
              >
                <Phone className="w-6 h-6" />
                📞 Call Elderly Person
              </button>

              <button
                onClick={callEmergency}
                className="w-full p-4 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-bold text-lg transition-all duration-200 flex items-center justify-center gap-3"
              >
                <Phone className="w-6 h-6" />
                🚨 Call 108 Emergency
              </button>
            </div>
          </div>

          {/* Health Vitals */}
          <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-3xl p-6 shadow-lg border border-red-200">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-red-200 rounded-full">
                <Heart className="w-8 h-8 text-red-600" />
              </div>
              <h2 className="text-2xl font-bold text-red-800">
                ❤️ Current Vitals
              </h2>
            </div>

            <div className="space-y-4">
              <div className="bg-white/80 rounded-2xl p-4 border border-red-100">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-gray-700">Heart Rate</span>
                  <span className="text-2xl font-bold text-red-600">{healthData.heart_rate}</span>
                </div>
                <span className="text-sm text-gray-600">bpm</span>
              </div>

              <div className="bg-white/80 rounded-2xl p-4 border border-red-100">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-gray-700">Oxygen Level</span>
                  <span className="text-2xl font-bold text-blue-600">{healthData.oxygen_level}%</span>
                </div>
              </div>

              <div className="bg-white/80 rounded-2xl p-4 border border-red-100">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-gray-700">Temperature</span>
                  <span className="text-2xl font-bold text-orange-600">{healthData.temperature}°C</span>
                </div>
              </div>
            </div>
          </div>

          {/* Medical History */}
          <div className="xl:col-span-2 bg-gradient-to-br from-purple-50 to-purple-100 rounded-3xl p-6 shadow-lg border border-purple-200">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-purple-200 rounded-full">
                <FileText className="w-8 h-8 text-purple-600" />
              </div>
              <h2 className="text-2xl font-bold text-purple-800">
                📋 Medical Information
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white/80 rounded-2xl p-4 border border-purple-100">
                <h3 className="font-semibold text-gray-700 mb-3">Medical History</h3>
                {user?.medicalHistory && user.medicalHistory.length > 0 ? (
                  <ul className="space-y-2">
                    {user.medicalHistory.map((item, index) => (
                      <li key={index} className="text-gray-800">
                        • {item.condition} ({item.years} years)
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-600">No medical history recorded</p>
                )}
              </div>

              <div className="bg-white/80 rounded-2xl p-4 border border-purple-100">
                <h3 className="font-semibold text-gray-700 mb-3">Current Medications</h3>
                {user?.medications && user.medications.length > 0 ? (
                  <ul className="space-y-2">
                    {user.medications.map((item, index) => (
                      <li key={index} className="text-gray-800">
                        • {item.name} ({item.years} years)
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-gray-600">No medications recorded</p>
                )}
              </div>
            </div>

            {user?.knownIllnesses && user.knownIllnesses.length > 0 && (
              <div className="mt-4 bg-white/80 rounded-2xl p-4 border border-purple-100">
                <h3 className="font-semibold text-gray-700 mb-3">Known Illnesses</h3>
                <p className="text-gray-800">{user.knownIllnesses.join(', ')}</p>
              </div>
            )}
          </div>

          {/* Reports */}
          <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-3xl p-6 shadow-lg border border-orange-200">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-orange-200 rounded-full">
                <Download className="w-8 h-8 text-orange-600" />
              </div>
              <h2 className="text-2xl font-bold text-orange-800">
                📊 Reports
              </h2>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-lg font-semibold text-gray-700 mb-2">
                  Report Type
                </label>
                <select
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value as 'weekly' | 'monthly')}
                  className="w-full p-3 text-lg border-2 border-orange-200 rounded-xl focus:border-orange-500 focus:outline-none"
                >
                  <option value="weekly">📅 {t('weeklyReport')}</option>
                  <option value="monthly">📅 {t('monthlyReport')}</option>
                </select>
              </div>

              <button
                onClick={downloadReport}
                className="w-full p-4 bg-orange-600 hover:bg-orange-700 text-white rounded-2xl font-bold text-lg transition-all duration-200 flex items-center justify-center gap-3"
              >
                <Download className="w-6 h-6" />
                📥 Download Report
              </button>

              <button
                onClick={sendWhatsAppReport}
                className="w-full p-4 bg-green-600 hover:bg-green-700 text-white rounded-2xl font-bold text-lg transition-all duration-200 flex items-center justify-center gap-3"
              >
                <Send className="w-6 h-6" />
                📱 Send WhatsApp Report
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GuardianDashboard;