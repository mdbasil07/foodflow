import React, { useEffect } from 'react';
import { Heart, Activity, Clock, Battery } from 'lucide-react';
import { useTranslation } from '../../contexts/LanguageContext';
import { useHealthData } from '../../hooks/useHealthData';
import { speechService } from '../../utils/speech';

const HealthMonitoring: React.FC = () => {
  const t = useTranslation();
  const { data, isConnected } = useHealthData();

  useEffect(() => {
    // Announce health data every 30 seconds
    const interval = setInterval(() => {
      if (data.heart_rate > 0) {
        speechService.speak(
          `${t('heartRate')}: ${data.heart_rate}. ${t('oxygenLevel')}: ${data.oxygen_level} ${t('percent')}`
        );
      }
    }, 30000);

    return () => clearInterval(interval);
  }, [data, t]);

  const getHeartRateColor = (rate: number) => {
    if (rate < 60 || rate > 100) return 'text-red-600';
    return 'text-green-600';
  };

  const getOxygenColor = (level: number) => {
    if (level < 95) return 'text-red-600';
    return 'text-green-600';
  };

  return (
    <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-3xl p-6 shadow-lg border border-blue-200">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-blue-200 rounded-full">
          <Heart className="w-8 h-8 text-blue-600" />
        </div>
        <h2 className="text-2xl font-bold text-blue-800">
          ❤️ {t('healthTitle')}
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white/80 rounded-2xl p-4 border border-blue-100">
          <div className="flex items-center gap-3 mb-2">
            <Activity className="w-6 h-6 text-red-500" />
            <span className="text-lg font-semibold text-gray-700">{t('heartRate')}</span>
          </div>
          <div className={`text-4xl font-bold ${getHeartRateColor(data.heart_rate)}`}>
            {data.heart_rate}
          </div>
          <span className="text-gray-600">{t('bpm')}</span>
        </div>

        <div className="bg-white/80 rounded-2xl p-4 border border-blue-100">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
              <span className="text-white text-xs font-bold">O₂</span>
            </div>
            <span className="text-lg font-semibold text-gray-700">{t('oxygenLevel')}</span>
          </div>
          <div className={`text-4xl font-bold ${getOxygenColor(data.oxygen_level)}`}>
            {data.oxygen_level}%
          </div>
          <span className="text-gray-600">{t('percent')}</span>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4" />
          <span>{t('lastSync')}: {data.last_sync}</span>
        </div>
        <div className="flex items-center gap-2">
          <Battery className="w-4 h-4" />
          <span>{data.battery_level}%</span>
          <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
        </div>
      </div>
    </div>
  );
};

export default HealthMonitoring;