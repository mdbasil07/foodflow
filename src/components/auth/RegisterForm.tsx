import React, { useState } from 'react';
import { ArrowLeft, Plus, Minus } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTranslation } from '../../contexts/LanguageContext';
import { speechService } from '../../utils/speech';
import { MedicalCondition, Medication } from '../../types';

interface RegisterFormProps {
  onShowLogin: () => void;
}

const RegisterForm: React.FC<RegisterFormProps> = ({ onShowLogin }) => {
  const [formData, setFormData] = useState({
    fullName: '',
    username: '',
    password: '',
    language: 'ta' as 'ta' | 'en',
    category: 'self' as 'self' | 'guardian',
    age: '',
    phoneNumber: '',
    guardianPhoneNumber: '',
    location: '',
    address: '',
    guardianName: '',
    guardianAddress: '',
    elderlyPersonName: '',
    elderlyPersonPhone: '',
    knownIllnesses: ''
  });

  const [medicalHistory, setMedicalHistory] = useState<MedicalCondition[]>([{ condition: '', years: 0 }]);
  const [previousConditions, setPreviousConditions] = useState<MedicalCondition[]>([{ condition: '', years: 0 }]);
  const [medications, setMedications] = useState<Medication[]>([{ name: '', years: 0 }]);
  const [error, setError] = useState('');

  const { register } = useAuth();
  const t = useTranslation();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!formData.fullName || !formData.username || !formData.password || !formData.phoneNumber) {
      setError('Please fill in all required fields');
      speechService.speak('Please fill in all required fields', 'high');
      return;
    }

    const userData = {
      ...formData,
      age: formData.age ? parseInt(formData.age) : undefined,
      medicalHistory: medicalHistory.filter(h => h.condition.trim()),
      previousConditions: previousConditions.filter(c => c.condition.trim()),
      medications: medications.filter(m => m.name.trim()),
      knownIllnesses: formData.knownIllnesses.split(',').map(i => i.trim()).filter(i => i)
    };

    const success = register(userData);
    if (success) {
      speechService.speak(
        `${t('welcome')} ${formData.fullName}. Account created successfully`,
        'high'
      );
    } else {
      setError('Username already exists');
      speechService.speak('Username already exists', 'high');
    }
  };

  const addMedicalHistory = () => {
    setMedicalHistory([...medicalHistory, { condition: '', years: 0 }]);
  };

  const removeMedicalHistory = (index: number) => {
    setMedicalHistory(medicalHistory.filter((_, i) => i !== index));
  };

  const addPreviousCondition = () => {
    setPreviousConditions([...previousConditions, { condition: '', years: 0 }]);
  };

  const removePreviousCondition = (index: number) => {
    setPreviousConditions(previousConditions.filter((_, i) => i !== index));
  };

  const addMedication = () => {
    setMedications([...medications, { name: '', years: 0 }]);
  };

  const removeMedication = (index: number) => {
    setMedications(medications.filter((_, i) => i !== index));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-green-50 to-purple-50 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-3xl shadow-2xl p-8 border border-blue-200">
          <div className="flex items-center mb-6">
            <button
              onClick={onShowLogin}
              className="mr-4 p-2 bg-gray-200 rounded-full hover:bg-gray-300 transition-colors"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <h1 className="text-3xl font-bold text-gray-800">
              ➕ {t('createAccount')}
            </h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-lg font-semibold text-gray-700 mb-2">
                  {t('fullName')} *
                </label>
                <input
                  type="text"
                  value={formData.fullName}
                  onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                  className="w-full p-3 text-lg border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-lg font-semibold text-gray-700 mb-2">
                  {t('username')} *
                </label>
                <input
                  type="text"
                  value={formData.username}
                  onChange={(e) => setFormData({...formData, username: e.target.value})}
                  className="w-full p-3 text-lg border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-lg font-semibold text-gray-700 mb-2">
                  {t('password')} *
                </label>
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  className="w-full p-3 text-lg border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-lg font-semibold text-gray-700 mb-2">
                  {t('language')}
                </label>
                <select
                  value={formData.language}
                  onChange={(e) => setFormData({...formData, language: e.target.value as 'ta' | 'en'})}
                  className="w-full p-3 text-lg border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none"
                >
                  <option value="ta">தமிழ் (Tamil)</option>
                  <option value="en">English</option>
                </select>
              </div>

              <div>
                <label className="block text-lg font-semibold text-gray-700 mb-2">
                  {t('category')}
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value as 'self' | 'guardian'})}
                  className="w-full p-3 text-lg border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none"
                >
                  <option value="self">{t('self')}</option>
                  <option value="guardian">{t('guardian')}</option>
                </select>
              </div>

              <div>
                <label className="block text-lg font-semibold text-gray-700 mb-2">
                  {t('phoneNumber')} *
                </label>
                <input
                  type="tel"
                  value={formData.phoneNumber}
                  onChange={(e) => setFormData({...formData, phoneNumber: e.target.value})}
                  className="w-full p-3 text-lg border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none"
                  required
                />
              </div>
            </div>

            {/* Category-specific fields */}
            {formData.category === 'self' ? (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-lg font-semibold text-gray-700 mb-2">
                      {t('age')}
                    </label>
                    <input
                      type="number"
                      value={formData.age}
                      onChange={(e) => setFormData({...formData, age: e.target.value})}
                      className="w-full p-3 text-lg border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-lg font-semibold text-gray-700 mb-2">
                      {t('guardianPhoneNumber')}
                    </label>
                    <input
                      type="tel"
                      value={formData.guardianPhoneNumber}
                      onChange={(e) => setFormData({...formData, guardianPhoneNumber: e.target.value})}
                      className="w-full p-3 text-lg border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-lg font-semibold text-gray-700 mb-2">
                      Guardian Name
                    </label>
                    <input
                      type="text"
                      value={formData.guardianName}
                      onChange={(e) => setFormData({...formData, guardianName: e.target.value})}
                      className="w-full p-3 text-lg border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-lg font-semibold text-gray-700 mb-2">
                      Elderly Person Name
                    </label>
                    <input
                      type="text"
                      value={formData.elderlyPersonName}
                      onChange={(e) => setFormData({...formData, elderlyPersonName: e.target.value})}
                      className="w-full p-3 text-lg border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-lg font-semibold text-gray-700 mb-2">
                      Elderly Person Phone
                    </label>
                    <input
                      type="tel"
                      value={formData.elderlyPersonPhone}
                      onChange={(e) => setFormData({...formData, elderlyPersonPhone: e.target.value})}
                      className="w-full p-3 text-lg border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-lg font-semibold text-gray-700 mb-2">
                      {t('age')}
                    </label>
                    <input
                      type="number"
                      value={formData.age}
                      onChange={(e) => setFormData({...formData, age: e.target.value})}
                      className="w-full p-3 text-lg border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-lg font-semibold text-gray-700 mb-2">
                  {t('location')}
                </label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData({...formData, location: e.target.value})}
                  className="w-full p-3 text-lg border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-lg font-semibold text-gray-700 mb-2">
                  {t('address')}
                </label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({...formData, address: e.target.value})}
                  className="w-full p-3 text-lg border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Medical History */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <label className="text-lg font-semibold text-gray-700">
                  {t('medicalHistory')}
                </label>
                <button
                  type="button"
                  onClick={addMedicalHistory}
                  className="p-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              {medicalHistory.map((item, index) => (
                <div key={index} className="flex gap-4 mb-3">
                  <input
                    type="text"
                    placeholder="Condition"
                    value={item.condition}
                    onChange={(e) => {
                      const updated = [...medicalHistory];
                      updated[index].condition = e.target.value;
                      setMedicalHistory(updated);
                    }}
                    className="flex-1 p-3 border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none"
                  />
                  <input
                    type="number"
                    placeholder="Years"
                    value={item.years}
                    onChange={(e) => {
                      const updated = [...medicalHistory];
                      updated[index].years = parseInt(e.target.value) || 0;
                      setMedicalHistory(updated);
                    }}
                    className="w-24 p-3 border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none"
                  />
                  {medicalHistory.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeMedicalHistory(index)}
                      className="p-3 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Previous Conditions */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <label className="text-lg font-semibold text-gray-700">
                  {t('previousConditions')}
                </label>
                <button
                  type="button"
                  onClick={addPreviousCondition}
                  className="p-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              {previousConditions.map((item, index) => (
                <div key={index} className="flex gap-4 mb-3">
                  <input
                    type="text"
                    placeholder="Condition"
                    value={item.condition}
                    onChange={(e) => {
                      const updated = [...previousConditions];
                      updated[index].condition = e.target.value;
                      setPreviousConditions(updated);
                    }}
                    className="flex-1 p-3 border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none"
                  />
                  <input
                    type="number"
                    placeholder="Years"
                    value={item.years}
                    onChange={(e) => {
                      const updated = [...previousConditions];
                      updated[index].years = parseInt(e.target.value) || 0;
                      setPreviousConditions(updated);
                    }}
                    className="w-24 p-3 border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none"
                  />
                  {previousConditions.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removePreviousCondition(index)}
                      className="p-3 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Medications */}
            <div>
              <div className="flex items-center justify-between mb-4">
                <label className="text-lg font-semibold text-gray-700">
                  {t('medications')}
                </label>
                <button
                  type="button"
                  onClick={addMedication}
                  className="p-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              {medications.map((item, index) => (
                <div key={index} className="flex gap-4 mb-3">
                  <input
                    type="text"
                    placeholder="Medication"
                    value={item.name}
                    onChange={(e) => {
                      const updated = [...medications];
                      updated[index].name = e.target.value;
                      setMedications(updated);
                    }}
                    className="flex-1 p-3 border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none"
                  />
                  <input
                    type="number"
                    placeholder="Years"
                    value={item.years}
                    onChange={(e) => {
                      const updated = [...medications];
                      updated[index].years = parseInt(e.target.value) || 0;
                      setMedications(updated);
                    }}
                    className="w-24 p-3 border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none"
                  />
                  {medications.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeMedication(index)}
                      className="p-3 bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors"
                    >
                      <Minus className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div>
              <label className="block text-lg font-semibold text-gray-700 mb-2">
                {t('knownIllnesses')} (comma separated)
              </label>
              <textarea
                value={formData.knownIllnesses}
                onChange={(e) => setFormData({...formData, knownIllnesses: e.target.value})}
                className="w-full p-3 text-lg border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none"
                rows={3}
                placeholder="Diabetes, Hypertension, Arthritis..."
              />
            </div>

            {error && (
              <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-xl">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-6 rounded-xl text-lg transition-colors shadow-lg"
            >
              ✅ {t('createAccount')}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RegisterForm;