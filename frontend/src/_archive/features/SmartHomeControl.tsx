import React, { useState, useEffect } from 'react';
import { Home, Lightbulb, Thermometer } from 'lucide-react';
import { useTranslation } from '../../contexts/LanguageContext';
import { useHealthData } from '../../hooks/useHealthData';
import { speechService } from '../../utils/speech';

const SmartHomeControl: React.FC = () => {
  const t = useTranslation();
  const { data } = useHealthData();
  const [lightsOn, setLightsOn] = useState(false);
  const [temperature, setTemperature] = useState(24);

  useEffect(() => {
    // Check for hot weather alert
    if (data.temperature > 32) {
      speechService.speak(t('hotWeatherAlert'));
    }
  }, [data.temperature, t]);

  const toggleLights = () => {
    setLightsOn(!lightsOn);
    speechService.speak(
      lightsOn 
        ? (t('toggleLights') === 'Lights' ? 'Lights turned off' : 'விளக்குகள் அணைக்கப்பட்டன')
        : (t('toggleLights') === 'Lights' ? 'Lights turned on' : 'விளக்குகள் இயக்கப்பட்டன')
    );
  };

  const adjustTemperature = (increment: boolean) => {
    const newTemp = increment ? temperature + 1 : temperature - 1;
    if (newTemp >= 16 && newTemp <= 30) {
      setTemperature(newTemp);
      speechService.speak(
        t('setTemperature') === 'Temperature' 
          ? `Temperature set to ${newTemp} degrees`
          : `வெப்பநிலை ${newTemp} டிகிரிக்கு அமைக்கப்பட்டது`
      );
    }
  };

  return (
    <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-3xl p-6 shadow-lg border border-green-200">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-green-200 rounded-full">
          <Home className="w-8 h-8 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-green-800">
          💡 {t('smartHomeTitle')}
        </h2>
      </div>

      {data.temperature > 32 && (
        <div className="mb-4 p-4 bg-orange-100 rounded-2xl border border-orange-300">
          <p className="text-orange-800 font-semibold text-center">
            🌡️ {t('hotWeatherAlert')}
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          onClick={toggleLights}
          className={`p-6 rounded-2xl font-bold text-lg transition-all duration-200 flex items-center justify-center gap-4 ${
            lightsOn
              ? 'bg-yellow-400 text-yellow-900 shadow-lg'
              : 'bg-white text-gray-700 border-2 border-green-200 hover:border-green-300'
          }`}
          aria-label={`${t('toggleLights')} ${lightsOn ? 'On' : 'Off'}`}
        >
          <Lightbulb className={`w-8 h-8 ${lightsOn ? 'text-yellow-900' : 'text-gray-500'}`} />
          <span>{t('toggleLights')}</span>
        </button>

        <div className="bg-white/80 rounded-2xl p-4 border border-green-100">
          <div className="flex items-center gap-3 mb-4">
            <Thermometer className="w-6 h-6 text-blue-500" />
            <span className="text-lg font-semibold text-gray-700">{t('setTemperature')}</span>
          </div>
          <div className="text-4xl font-bold text-blue-600 text-center mb-4">
            {temperature}°C
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => adjustTemperature(false)}
              className="flex-1 bg-blue-500 text-white rounded-xl py-3 font-bold text-xl hover:bg-blue-600 transition-colors"
              aria-label="Decrease temperature"
            >
              -
            </button>
            <button
              onClick={() => adjustTemperature(true)}
              className="flex-1 bg-red-500 text-white rounded-xl py-3 font-bold text-xl hover:bg-red-600 transition-colors"
              aria-label="Increase temperature"
            >
              +
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SmartHomeControl;