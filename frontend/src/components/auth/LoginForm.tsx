import React, { useState } from 'react';
import { User, Lock } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTranslation } from '../../contexts/LanguageContext';
import { speechService } from '../../utils/speech';

interface LoginFormProps {
  onShowRegister: () => void;
}

const LoginForm: React.FC<LoginFormProps> = ({ onShowRegister }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const t = useTranslation();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!username || !password) {
      setError('Please fill in all fields');
      speechService.speak('Please fill in all fields', 'high');
      return;
    }

    const success = login(username, password);
    if (success) {
      speechService.speak(
        username === '123' 
          ? 'Admin dashboard loaded' 
          : `${t('welcome')} ${username}`,
        'high'
      );
    } else {
      setError('Invalid username or password');
      speechService.speak('Invalid username or password', 'high');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-green-50 to-purple-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-md border border-blue-200">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            🏥 {t('appTitle')}
          </h1>
          <p className="text-gray-600">
            {t('appTitle') === 'கையில் நலம்' 
              ? 'உங்கள் ஆரோக்கியம் மற்றும் நலனுக்கான முழுமையான தீர்வு'
              : 'Your complete solution for health and well-being'
            }
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-lg font-semibold text-gray-700 mb-2">
              <User className="w-5 h-5 inline mr-2" />
              {t('username')}
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full p-4 text-lg border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none transition-colors"
              placeholder={t('username')}
            />
          </div>

          <div>
            <label className="block text-lg font-semibold text-gray-700 mb-2">
              <Lock className="w-5 h-5 inline mr-2" />
              {t('password')}
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-4 text-lg border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none transition-colors"
              placeholder={t('password')}
            />
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-xl">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-6 rounded-xl text-lg transition-colors shadow-lg"
          >
            🔑 {t('login')}
          </button>

          <button
            type="button"
            onClick={onShowRegister}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-6 rounded-xl text-lg transition-colors shadow-lg"
          >
            ➕ {t('createAccount')}
          </button>
        </form>

      </div>
    </div>
  );
};

export default LoginForm;