import React from 'react';
import { Languages } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import { speechService } from '../utils/speech';

const LanguageToggle: React.FC = () => {
  const { current, toggle } = useLanguage();

  const handleToggle = () => {
    toggle();
    const newLang = current === 'ta' ? 'en' : 'ta';
    speechService.setLanguage(newLang);
    speechService.speak(
      newLang === 'ta' ? 'தமிழ் மொழி தேர்ந்தெடுக்கப்பட்டது' : 'English language selected'
    );
  };

  return (
    <button
      onClick={handleToggle}
      className="fixed top-4 right-4 bg-white/90 backdrop-blur-sm rounded-full p-3 shadow-lg border-2 border-blue-200 hover:border-blue-300 transition-all duration-200 z-40"
      aria-label="Toggle Language"
    >
      <div className="flex items-center gap-2">
        <Languages className="w-5 h-5 text-blue-600" />
        <span className="font-semibold text-blue-600">
          {current === 'ta' ? 'தமிழ்' : 'English'}
        </span>
      </div>
    </button>
  );
};

export default LanguageToggle;