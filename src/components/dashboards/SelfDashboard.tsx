import React, { useEffect } from 'react';
import { FileText } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTranslation } from '../../contexts/LanguageContext';
import { useHealthData } from '../../hooks/useHealthData';
import { speechService } from '../../utils/speech';
import { exportToCSV } from '../../utils/excel';
import HealthMonitoring from '../features/HealthMonitoring';
import EmergencyAssistance from '../features/EmergencyAssistance';
import SmartHomeControl from '../features/SmartHomeControl';
import Telemedicine from '../features/Telemedicine';
import ShoppingHelp from '../features/ShoppingHelp';
import SocialWellbeing from '../features/SocialWellbeing';
import FallDetection from '../features/FallDetection';

const SelfDashboard: React.FC = () => {
  const { user } = useAuth();
  const t = useTranslation();
  const { data: healthData } = useHealthData();

  useEffect(() => {
    if (user) {
      speechService.setLanguage(user.language);
      speechService.speak(
        `${t('welcome')} ${user.fullName}. ${t('appTitle')}`,
        'high'
      );
    }
  }, [user, t]);

  const downloadPersonalReport = () => {
    const reportData = [{
      'Name': user?.fullName,
      'Phone': user?.phoneNumber,
      'Guardian Phone': user?.guardianPhoneNumber || 'N/A',
      'Current Heart Rate': `${healthData.heart_rate} bpm`,
      'Current Oxygen Level': `${healthData.oxygen_level}%`,
      'Temperature': `${healthData.temperature}°C`,
      'Last Health Sync': healthData.last_sync,
      'Fall Detected': healthData.fall_detected ? 'Yes' : 'No',
      'Medical History': user?.medicalHistory.map(h => `${h.condition} (${h.years} years)`).join('; ') || 'None',
      'Current Medications': user?.medications.map(m => `${m.name} (${m.years} years)`).join('; ') || 'None',
      'Known Illnesses': user?.knownIllnesses.join(', ') || 'None',
      'Report Generated': new Date().toLocaleString()
    }];

    exportToCSV(reportData, `personal-health-report-${user?.fullName}`);
    speechService.speak(
      user?.language === 'ta' 
        ? 'தனிப்பட்ட அறிக்கை பதிவிறக்கப்பட்டது'
        : 'Personal report downloaded'
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-green-50 to-purple-50">
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-4">
            {t('appTitle')}
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            {t('welcome')}, {user?.fullName}! 👋
          </p>
        </header>

        {/* Personal Reports Section */}
        <div className="mb-6">
          <button
            onClick={downloadPersonalReport}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-6 rounded-2xl text-lg transition-colors shadow-lg flex items-center gap-3"
          >
            <FileText className="w-6 h-6" />
            📊 {t('healthReports')}
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          <div className="lg:col-span-2 xl:col-span-2">
            <HealthMonitoring />
          </div>
          
          <div className="lg:col-span-2 xl:col-span-1">
            <FallDetection />
          </div>

          <EmergencyAssistance />
          <SmartHomeControl />
          <Telemedicine />
          <ShoppingHelp />
          
          <div className="lg:col-span-2 xl:col-span-1">
            <SocialWellbeing />
          </div>
        </div>

        <footer className="mt-12 text-center text-gray-500">
          <p className="mb-2">
            {user?.language === 'ta' 
              ? '24/7 கண்காணிப்பு • தமிழ் மற்றும் ஆங்கில ஆதரவு'
              : '24/7 Monitoring • Tamil & English Support'
            }
          </p>
          <p className="text-sm">
            Made with ❤️ for elderly care • Accessible & Voice-enabled
          </p>
        </footer>
      </div>
    </div>
  );
};

export default SelfDashboard;