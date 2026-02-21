import React, { useState } from 'react';
import { ShoppingCart, Shirt, Apple, Check, ExternalLink } from 'lucide-react';
import { useTranslation } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import { speechService } from '../../utils/speech';
import { groceryItems, commonDresses } from '../../data/mockData';

const ShoppingHelp: React.FC = () => {
  const t = useTranslation();
  const { user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [selectedDresses, setSelectedDresses] = useState<string[]>([]);

  const categories = [
    { id: 'vegetables', name: t('vegetables'), icon: '🥕' },
    { id: 'fruits', name: t('fruits'), icon: '🍎' },
    { id: 'rice', name: t('rice'), icon: '🍚' },
    { id: 'milk', name: t('milk'), icon: '🥛' },
    { id: 'oil', name: t('oil'), icon: '🛢️' },
    { id: 'pulses', name: t('pulses'), icon: '🫘' },
    { id: 'household', name: t('household'), icon: '🧽' },
    { id: 'spices', name: t('spices'), icon: '🌶️' },
    { id: 'snacks', name: t('snacks'), icon: '🍪' },
    { id: 'beverages', name: t('beverages'), icon: '☕' }
  ];

  const toggleItem = (itemName: string) => {
    setSelectedItems(prev => 
      prev.includes(itemName) 
        ? prev.filter(item => item !== itemName)
        : [...prev, itemName]
    );
  };

  const toggleDress = (dress: string) => {
    setSelectedDresses(prev => 
      prev.includes(dress) 
        ? prev.filter(d => d !== dress)
        : [...prev, dress]
    );
  };

  const orderGroceries = () => {
    if (selectedItems.length > 0) {
      speechService.speak(
        t('groceries') === 'Groceries'
          ? `Ordered ${selectedItems.length} grocery items`
          : `${selectedItems.length} உணவுப் பொருட்கள் ஆர்டர் செய்யப்பட்டன`
      );
      
      // Open BigBasket
      window.open('https://www.bigbasket.com', '_blank');
      
      setSelectedItems([]);
      setSelectedCategory('');
    }
  };

  const orderDresses = () => {
    if (selectedDresses.length > 0) {
      speechService.speak(
        t('dresses') === 'Dresses'
          ? `Ordered ${selectedDresses.length} dresses`
          : `${selectedDresses.length} உடைகள் ஆர்டர் செய்யப்பட்டன`
      );
      
      // Open Ajio
      window.open('https://www.ajio.com', '_blank');
      
      setSelectedDresses([]);
    }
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

      <div className="space-y-6">
        {/* Groceries Section */}
        <div>
          <h3 className="text-lg font-semibold text-orange-800 mb-3 flex items-center gap-2">
            <Apple className="w-6 h-6" />
            🥦 {t('groceries')}
          </h3>

          {!selectedCategory ? (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {categories.map((category) => (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className="p-4 bg-white border-2 border-orange-200 hover:border-orange-300 rounded-2xl font-semibold text-gray-700 transition-all duration-200 flex flex-col items-center gap-2"
                >
                  <span className="text-2xl">{category.icon}</span>
                  <span>{category.name}</span>
                </button>
              ))}
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-semibold text-gray-800">
                  Select {categories.find(c => c.id === selectedCategory)?.name}
                </h4>
                <button
                  onClick={() => setSelectedCategory('')}
                  className="text-orange-600 hover:text-orange-700 font-semibold"
                >
                  ← Back
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                {groceryItems
                  .filter(item => item.category === selectedCategory)
                  .map((item) => (
                    <button
                      key={item.id}
                      onClick={() => toggleItem(item.name)}
                      className={`p-3 rounded-xl font-semibold transition-all duration-200 flex items-center justify-between ${
                        selectedItems.includes(item.name)
                          ? 'bg-green-500 text-white'
                          : 'bg-white border-2 border-orange-200 hover:border-orange-300 text-gray-700'
                      }`}
                    >
                      <span>{item.name}</span>
                      {selectedItems.includes(item.name) && <Check className="w-5 h-5" />}
                    </button>
                  ))}
              </div>

              {selectedItems.length > 0 && (
                <button
                  onClick={orderGroceries}
                  className="w-full p-4 bg-green-600 hover:bg-green-700 text-white rounded-2xl font-bold text-lg transition-colors flex items-center justify-center gap-2"
                >
                  <ExternalLink className="w-5 h-5" />
                  🛒 {t('orderNow')} ({selectedItems.length} items)
                </button>
              )}
            </div>
          )}
        </div>

        {/* Dresses Section */}
        <div>
          <h3 className="text-lg font-semibold text-orange-800 mb-3 flex items-center gap-2">
            <Shirt className="w-6 h-6" />
            👕 {t('dresses')}
          </h3>

          {/* Common dresses */}
          <div>
            <h4 className="font-semibold text-gray-800 mb-2">Comfortable Clothing</h4>
            <div className="grid grid-cols-2 gap-3 mb-4">
              {commonDresses.map((dress) => (
                <button
                  key={dress}
                  onClick={() => toggleDress(dress)}
                  className={`p-3 rounded-xl font-semibold transition-all duration-200 flex items-center justify-between ${
                    selectedDresses.includes(dress)
                      ? 'bg-green-500 text-white'
                      : 'bg-white border-2 border-orange-200 hover:border-orange-300 text-gray-700'
                  }`}
                >
                  <span>{dress}</span>
                  {selectedDresses.includes(dress) && <Check className="w-5 h-5" />}
                </button>
              ))}
            </div>

            {selectedDresses.length > 0 && (
              <button
                onClick={orderDresses}
                className="w-full p-4 bg-purple-600 hover:bg-purple-700 text-white rounded-2xl font-bold text-lg transition-colors flex items-center justify-center gap-2"
              >
                <ExternalLink className="w-5 h-5" />
                👕 {t('orderNow')} ({selectedDresses.length} dresses)
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ShoppingHelp;