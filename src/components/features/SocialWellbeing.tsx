import React, { useState } from 'react';
import { Music, Users, Play, Pause, Phone, Mic, Video, MessageCircle } from 'lucide-react';
import { useTranslation } from '../../contexts/LanguageContext';
import { useAuth } from '../../contexts/AuthContext';
import { speechService } from '../../utils/speech';

const SocialWellbeing: React.FC = () => {
  const t = useTranslation();
  const { user } = useAuth();
  const [currentSong, setCurrentSong] = useState<string>('');
  const [isPlaying, setIsPlaying] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const playSong = (songQuery: string) => {
    setCurrentSong(songQuery);
    setIsPlaying(true);
    speechService.speak(
      t('playMusic') === 'Play Music'
        ? `Now playing ${songQuery}`
        : `இப்போது ${songQuery} இசை`
    );
    
    // Open YouTube Music with search query
    const searchQuery = encodeURIComponent(songQuery);
    window.open(`https://music.youtube.com/search?q=${searchQuery}`, '_blank');
  };

  const stopMusic = () => {
    setIsPlaying(false);
    setCurrentSong('');
    speechService.speak(
      t('playMusic') === 'Play Music'
        ? 'Music stopped'
        : 'இசை நிறுத்தப்பட்டது'
    );
  };

  const startVoiceCommand = () => {
    if (!speechService.isRecognitionSupported()) {
      speechService.speak('Voice recognition not supported');
      return;
    }

    setIsListening(true);
    speechService.speak(
      t('listening') === 'Listening...' ? 'Listening for music command' : 'இசை கட்டளைக்காக கேட்கிறது'
    );

    speechService.startListening((result: string) => {
      setIsListening(false);
      
      // Process voice command for music
      if (result.includes('play') || result.includes('இசை')) {
        const songQuery = result.replace(/play|இசை|song|பாடல்/gi, '').trim();
        if (songQuery) {
          playSong(songQuery);
        }
      }
      // Process voice command for calling
      else if (result.includes('call') || result.includes('அழை')) {
        const contactName = result.replace(/call|அழை/gi, '').trim();
        if (contactName) {
          callContact(contactName);
        }
      }
    });
  };

  const callFamily = () => {
    speechService.speak(
      t('callFamily') === 'Call Family'
        ? 'Calling family members'
        : 'குடும்பத்தினரை அழைக்கிறோம்'
    );
    
    if (user?.guardianPhoneNumber) {
      window.open(`tel:${user.guardianPhoneNumber}`);
    }
  };

  const callContact = (contactName: string) => {
    speechService.speak(
      t('callFamily') === 'Call Family'
        ? `Calling ${contactName}`
        : `${contactName} அழைக்கிறோம்`
    );
    
    if (user?.guardianPhoneNumber) {
      window.open(`tel:${user.guardianPhoneNumber}`);
    }
  };

  const startWhatsAppCall = (type: 'video' | 'audio') => {
    speechService.speak(
      type === 'video' 
        ? 'Starting WhatsApp video call'
        : 'Starting WhatsApp audio call'
    );
    
    if (user?.guardianPhoneNumber) {
      const phoneNumber = user.guardianPhoneNumber.replace(/[^0-9]/g, '');
      window.open(`https://wa.me/${phoneNumber}`, '_blank');
    }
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

      <div className="space-y-6">
        {/* Music Section */}
        <div>
          <h3 className="text-lg font-semibold text-teal-800 mb-3 flex items-center gap-2">
            <Music className="w-6 h-6" />
            🎵 {t('playMusic')}
          </h3>

          <div className="space-y-4">
            <button
              onClick={startVoiceCommand}
              disabled={isListening}
              className={`w-full p-4 rounded-2xl font-bold text-lg transition-all duration-200 flex items-center justify-center gap-3 ${
                isListening
                  ? 'bg-red-500 text-white animate-pulse'
                  : 'bg-blue-600 hover:bg-blue-700 text-white'
              }`}
            >
              <Mic className="w-6 h-6" />
              {isListening ? t('listening') : '🎤 Voice Command'}
            </button>

            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => playSong('Lord Krishna songs')}
                className="p-4 bg-white border-2 border-teal-200 hover:border-teal-300 rounded-2xl font-semibold text-gray-700 transition-all duration-200"
              >
                🙏 Krishna Songs
              </button>
              <button
                onClick={() => playSong('Tamil devotional songs')}
                className="p-4 bg-white border-2 border-teal-200 hover:border-teal-300 rounded-2xl font-semibold text-gray-700 transition-all duration-200"
              >
                🎵 Devotional
              </button>
              <button
                onClick={() => playSong('Tamil folk songs')}
                className="p-4 bg-white border-2 border-teal-200 hover:border-teal-300 rounded-2xl font-semibold text-gray-700 transition-all duration-200"
              >
                🎭 Folk Songs
              </button>
              <button
                onClick={() => playSong('Tamil melody songs')}
                className="p-4 bg-white border-2 border-teal-200 hover:border-teal-300 rounded-2xl font-semibold text-gray-700 transition-all duration-200"
              >
                🎶 Melody
              </button>
            </div>
          </div>

          {isPlaying && currentSong && (
            <div className="mt-4 p-4 bg-teal-100 rounded-2xl border border-teal-200">
              <div className="flex items-center justify-center gap-2">
                <Music className="w-5 h-5 text-teal-600 animate-pulse" />
                <p className="text-teal-800 font-semibold">
                  🎶 Now playing: {currentSong}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Family Communication Section */}
        <div>
          <h3 className="text-lg font-semibold text-teal-800 mb-3 flex items-center gap-2">
            <Users className="w-6 h-6" />
            👨‍👩‍👧 {t('callFamily')}
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <button
              onClick={callFamily}
              className="p-4 bg-green-600 hover:bg-green-700 text-white rounded-2xl font-bold text-lg transition-all duration-200 flex items-center justify-center gap-3"
            >
              <Phone className="w-6 h-6" />
              📞 Call
            </button>

            <button
              onClick={() => startWhatsAppCall('video')}
              className="p-4 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl font-bold text-lg transition-all duration-200 flex items-center justify-center gap-3"
            >
              <Video className="w-6 h-6" />
              📹 Video Call
            </button>

            <button
              onClick={() => startWhatsAppCall('audio')}
              className="p-4 bg-purple-600 hover:bg-purple-700 text-white rounded-2xl font-bold text-lg transition-all duration-200 flex items-center justify-center gap-3"
            >
              <MessageCircle className="w-6 h-6" />
              💬 WhatsApp
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SocialWellbeing;