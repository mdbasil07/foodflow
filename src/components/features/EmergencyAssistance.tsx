import React, { useState } from 'react';
import { AlertTriangle, Phone } from 'lucide-react';
import { useTranslation } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import { speechService } from '../../utils/speech';

const EmergencyAssistance: React.FC = () => {
  const t = useTranslation();
  const { user } = useAuth();
  const [isEmergency, setIsEmergency] = useState(false);

  const handleCall108 = () => {
    speechService.speak(
      t('call108') === 'Call 108' 
        ? 'Calling emergency services' 
        : 'அவசர சேவைகளை அழைக்கிறோம்',
      'high'
    );
    window.open('tel:108');
  };

  const handleCallGuardian = () => {
    if (user?.guardianPhoneNumber) {
      speechService.speak(
        t('callGuardian') === 'Call Guardian' 
          ? 'Calling guardian' 
          : 'பாதுகாவலரை அழைக்கிறோம்',
        'high'
      );
      window.open(`tel:${user.guardianPhoneNumber}`);
    } else {
      speechService.speak(
        'Guardian phone number not available',
        'high'
      );
    }
  };

  return (
    <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-3xl p-6 shadow-lg border border-red-200">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-red-200 rounded-full">
          <AlertTriangle className="w-8 h-8 text-red-600" />
        </div>
        <h2 className="text-2xl font-bold text-red-800">
          🚨 {t('emergencyTitle')}
        </h2>
      </div>

      <div className="space-y-4">
        <button
          onClick={handleCall108}
          className="w-full p-6 bg-red-600 hover:bg-red-700 text-white font-bold text-xl transition-all duration-200 flex items-center justify-center gap-4 rounded-2xl shadow-lg hover:shadow-xl active:scale-95"
          aria-label={t('call108')}
        >
          <Phone className="w-8 h-8" />
          <span>🚨 {t('call108')}</span>
        </button>

        {user?.guardianPhoneNumber && (
          <button
            onClick={handleCallGuardian}
            className="w-full p-6 bg-orange-600 hover:bg-orange-700 text-white font-bold text-xl transition-all duration-200 flex items-center justify-center gap-4 rounded-2xl shadow-lg hover:shadow-xl active:scale-95"
            aria-label={t('callGuardian')}
          >
            <Phone className="w-8 h-8" />
            <span>👨‍👩‍👧 {t('callGuardian')}</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default EmergencyAssistance;