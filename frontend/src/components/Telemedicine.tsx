import React from 'react';
import { Video, Phone } from 'lucide-react';
import { useTranslation } from '../contexts/LanguageContext';
import { speechService } from '../utils/speech';

const Telemedicine: React.FC = () => {
  const t = useTranslation();

  const startVideoCall = () => {
    speechService.speak(
      t('callDoctor') === 'Call Doctor'
        ? 'Starting doctor call'
        : 'மருத்துவருடன் அழைப்பு துவங்குகிறது'
    );
    
    // Simulate opening telemedicine platform
    setTimeout(() => {
      window.open('https://meet.google.com/new', '_blank');
    }, 1000);
  };

  return (
    <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-3xl p-6 shadow-lg border border-purple-200">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-purple-200 rounded-full">
          <Video className="w-8 h-8 text-purple-600" />
        </div>
        <h2 className="text-2xl font-bold text-purple-800">
          👩‍⚕️ {t('telemedicineTitle')}
        </h2>
      </div>

      <button
        onClick={startVideoCall}
        className="w-full p-6 bg-purple-600 hover:bg-purple-700 text-white rounded-2xl font-bold text-xl transition-all duration-200 flex items-center justify-center gap-4 active:scale-95 shadow-lg hover:shadow-xl"
        aria-label={t('callDoctor')}
      >
        <Phone className="w-8 h-8" />
        <span>📞 {t('callDoctor')}</span>
      </button>

      <div className="mt-4 p-4 bg-white/80 rounded-xl border border-purple-100">
        <p className="text-purple-800 text-sm text-center">
          Available 24/7 • Certified Doctors • Tamil & English Support
        </p>
      </div>
    </div>
  );
};

export default Telemedicine;