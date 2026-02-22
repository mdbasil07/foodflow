import React from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { speechService } from '../utils/speech';

const VoiceToggle: React.FC = () => {
  const [isEnabled, setIsEnabled] = React.useState(speechService.getEnabled());

  const toggleVoice = () => {
    const newState = !isEnabled;
    setIsEnabled(newState);
    speechService.setEnabled(newState);
    
    if (newState) {
      speechService.speak('Voice assistance enabled');
    }
  };

  return (
    <button
      onClick={toggleVoice}
      className={`fixed bottom-4 right-4 p-4 rounded-full shadow-lg border-2 transition-all duration-200 z-50 ${
        isEnabled
          ? 'bg-green-500 border-green-600 text-white hover:bg-green-600'
          : 'bg-gray-300 border-gray-400 text-gray-600 hover:bg-gray-400'
      }`}
      aria-label={`${isEnabled ? 'Disable' : 'Enable'} voice assistance`}
    >
      {isEnabled ? (
        <Volume2 className="w-6 h-6" />
      ) : (
        <VolumeX className="w-6 h-6" />
      )}
    </button>
  );
};

export default VoiceToggle;