import React from 'react';
import { ShoppingCart, Pill, Apple } from 'lucide-react';
import { useTranslation } from '../contexts/LanguageContext';
import { speechService } from '../utils/speech';

const ShoppingHelp: React.FC = () => {
  const t = useTranslation();

  const handleOrderMedicine = () => {
    speechService.speak(
      t('orderMedicine') === 'Order Medicines'
        ? 'Medicines ordered successfully'
        : 'மருந்துகள் ஆர்டர் செய்யப்பட்டன'
    );
  };

  const handleOrderGroceries = () => {
    speechService.speak(
      t('orderGroceries') === 'Order Groceries'
        ? 'Groceries ordered successfully'
        : 'உணவுப் பொருட்கள் ஆர்டர் செய்யப்பட்டன'
    );
  };

  return (
    <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-3xl p-6 shadow-lg border border-orange-200">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-orange-200 rounded-full">
          <ShoppingCart className="w-8 h-8 text-orange-600" />
        </div>
        <h2 className="text-2xl font-bold text-orange-800">
          🛒 {t('shoppingTitle')}
        </h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          onClick={handleOrderMedicine}
          className="p-6 bg-white border-2 border-orange-200 hover:border-orange-300 rounded-2xl font-bold text-lg text-gray-700 transition-all duration-200 flex items-center justify-center gap-4 active:scale-95"
          aria-label={t('orderMedicine')}
        >
          <Pill className="w-8 h-8 text-red-500" />
          <span>💊 {t('orderMedicine')}</span>
        </button>

        <button
          onClick={handleOrderGroceries}
          className="p-6 bg-white border-2 border-orange-200 hover:border-orange-300 rounded-2xl font-bold text-lg text-gray-700 transition-all duration-200 flex items-center justify-center gap-4 active:scale-95"
          aria-label={t('orderGroceries')}
        >
          <Apple className="w-8 h-8 text-green-500" />
          <span>🥦 {t('orderGroceries')}</span>
        </button>
      </div>

      <div className="mt-4 p-4 bg-white/80 rounded-xl border border-orange-100">
        <p className="text-orange-800 text-sm text-center">
          Free delivery • Same day service • Cash on delivery available
        </p>
      </div>
    </div>
  );
};

export default ShoppingHelp;