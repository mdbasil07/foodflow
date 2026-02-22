import React, { useState } from 'react';
import { AlertTriangle, Phone } from 'lucide-react';
import { useTranslation } from '../contexts/LanguageContext';
import { speechService } from '../utils/speech';

const EmergencyAssistance: React.FC = () => {
  const t = useTranslation();
  const [isEmergency, setIsEmergency] = useState(false);

  const handleEmergencyAlert = () => {
    setIsEmergency(true);
    speechService.speak(
      t('emergencyButton') === 'Send Emergency Alert' 
        ? 'Emergency alert sent to your contacts' 
        : 'அவசர உதவி அனுப்பப்பட்டது',
      'high'
    );

    // Simulate webhook call
    setTimeout(() => {
      console.log('Emergency webhook triggered');
      setIsEmergency(false);
    }, 3000);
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

      <button
        onClick={handleEmergencyAlert}
        disabled={isEmergency}
        className={`w-full p-6 rounded-2xl text-white font-bold text-xl transition-all duration-200 flex items-center justify-center gap-4 ${
          isEmergency
            ? 'bg-red-400 cursor-not-allowed'
            : 'bg-red-600 hover:bg-red-700 active:scale-95 shadow-lg hover:shadow-xl'
        }`}
        aria-label={t('emergencyButton')}
      >
        <Phone className="w-8 h-8" />
        <span>{isEmergency ? '⏳ Sending...' : t('emergencyButton')}</span>
      </button>

      {isEmergency && (
        <div className="mt-4 p-4 bg-red-100 rounded-xl border border-red-300">
          <p className="text-red-800 text-center font-semibold">
            🚨 Emergency services have been notified
          </p>
        </div>
      )}
    </div>
  );
};

export default EmergencyAssistance;