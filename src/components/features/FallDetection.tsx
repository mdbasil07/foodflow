import React, { useEffect, useState } from 'react';
import { AlertCircle, Shield } from 'lucide-react';
import { useTranslation } from '../../contexts/LanguageContext';
import { useHealthData } from '../../hooks/useHealthData';
import { speechService } from '../../utils/speech';

const FallDetection: React.FC = () => {
  const t = useTranslation();
  const { data } = useHealthData();
  const [showAlert, setShowAlert] = useState(false);

  useEffect(() => {
    if (data.fall_detected && !showAlert) {
      setShowAlert(true);
      speechService.speak(t('fallDetected'), 'high');
      
      // Auto-hide alert after 10 seconds
      setTimeout(() => {
        setShowAlert(false);
      }, 10000);
    }
  }, [data.fall_detected, showAlert, t]);

  const dismissAlert = () => {
    setShowAlert(false);
    speechService.speak(
      t('fallDetected') === 'Fall detected – help required!'
        ? 'Alert dismissed'
        : 'எச்சரிக்கை நீக்கப்பட்டது'
    );
  };

  if (!showAlert && !data.fall_detected) {
    return (
      <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-3xl p-6 shadow-lg border border-green-200">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-green-200 rounded-full">
            <Shield className="w-8 h-8 text-green-600" />
          </div>
          <h2 className="text-2xl font-bold text-green-800">
            🤕 {t('fallTitle')}
          </h2>
        </div>
        <div className="text-center">
          <p className="text-green-700 font-semibold">
            ✅ No falls detected - You're safe!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-3xl p-6 shadow-lg border-2 border-red-300 animate-pulse">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-3 bg-red-200 rounded-full">
          <AlertCircle className="w-8 h-8 text-red-600" />
        </div>
        <h2 className="text-2xl font-bold text-red-800">
          🤕 {t('fallTitle')}
        </h2>
      </div>

      <div className="bg-red-200 rounded-2xl p-6 mb-4">
        <div className="text-center">
          <AlertCircle className="w-16 h-16 text-red-600 mx-auto mb-4" />
          <p className="text-red-800 font-bold text-xl mb-4">
            🚨 {t('fallDetected')}
          </p>
          <p className="text-red-700">
            Emergency services have been automatically notified.
          </p>
        </div>
      </div>

      <button
        onClick={dismissAlert}
        className="w-full p-4 bg-red-600 hover:bg-red-700 text-white rounded-2xl font-bold text-lg transition-all duration-200 active:scale-95"
        aria-label="Dismiss fall alert"
      >
        ✓ I'm OK - Dismiss Alert
      </button>
    </div>
  );
};

export default FallDetection;