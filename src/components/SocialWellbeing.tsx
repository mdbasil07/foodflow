import React, { useState } from 'react';
import { Music, Users, Play, Pause } from 'lucide-react';
import { useTranslation } from '../contexts/LanguageContext';
import { speechService } from '../utils/speech';

const SocialWellbeing: React.FC = () => {
  const t = useTranslation();
  const [isPlaying, setIsPlaying] = useState(false);

  const toggleMusic = () => {
    setIsPlaying(!isPlaying);
    speechService.speak(
      isPlaying
        ? (t('playMusic') === 'Play Music' ? 'Music stopped' : 'இசை நிறுத்தப்பட்டது')
        : (t('playMusic') === 'Play Music' ? 'Playing music' : 'இசை இயக்கப்படுகிறது')
    );
  };

  const callFamily = () => {
    speechService.speak(
      t('callFamily') === 'Call Family'
        ? 'Calling family members'
        : 'குடும்பத்தினரை அழைக்கிறோம்'
    );
  };

  return (
    <div className="bg-gradient-to-br from-teal-50 to-teal-100 rounded-3xl p-6 shadow-lg border border-teal-200">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-teal-200 rounded-full">
          <Music className="w-8 h-8 text-teal-600" />
        </div>
        <h2 className="text-2xl font-bold text-teal-800">
          🧘 {t('socialTitle')}
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          onClick={toggleMusic}
          className={`p-6 rounded-2xl font-bold text-lg transition-all duration-200 flex items-center justify-center gap-4 active:scale-95 ${
            isPlaying
              ? 'bg-teal-600 text-white shadow-lg'
              : 'bg-white text-gray-700 border-2 border-teal-200 hover:border-teal-300'
          }`}
          aria-label={`${t('playMusic')} ${isPlaying ? 'Playing' : 'Stopped'}`}
        >
          {isPlaying ? <Pause className="w-8 h-8" /> : <Play className="w-8 h-8" />}
          <span>🎵 {t('playMusic')}</span>
        </button>

        <button
          onClick={callFamily}
          className="p-6 bg-white border-2 border-teal-200 hover:border-teal-300 rounded-2xl font-bold text-lg text-gray-700 transition-all duration-200 flex items-center justify-center gap-4 active:scale-95"
          aria-label={t('callFamily')}
        >
          <Users className="w-8 h-8 text-blue-500" />
          <span>👨‍👩‍👧 {t('callFamily')}</span>
        </button>
      </div>

      {isPlaying && (
        <div className="mt-4 p-4 bg-teal-100 rounded-xl border border-teal-200">
          <div className="flex items-center justify-center gap-2">
            <Music className="w-5 h-5 text-teal-600 animate-pulse" />
            <p className="text-teal-800 font-semibold">
              🎶 Playing soothing music...
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default SocialWellbeing;