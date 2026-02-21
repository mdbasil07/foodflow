export class SpeechService {
  private synthesis: SpeechSynthesis;
  private recognition: any;
  private currentLang: string = 'ta-IN';
  private isEnabled: boolean = true;
  private isListening: boolean = false;

  constructor() {
    this.synthesis = window.speechSynthesis;
    
    // Initialize Speech Recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = false;
      this.recognition.interimResults = false;
    }
  }

  setLanguage(lang: 'ta' | 'en') {
    this.currentLang = lang === 'ta' ? 'ta-IN' : 'en-US';
    if (this.recognition) {
      this.recognition.lang = this.currentLang;
    }
  }

  setEnabled(enabled: boolean) {
    this.isEnabled = enabled;
    if (!enabled) {
      this.stop();
    }
  }

  speak(text: string, priority: 'high' | 'normal' = 'normal') {
    if (!this.isEnabled || !this.isSupported()) return;

    // Cancel previous speech if high priority
    if (priority === 'high') {
      this.synthesis.cancel();
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = this.currentLang;
    utterance.rate = 0.8; // Slower for elderly users
    utterance.volume = 0.9;
    utterance.pitch = 1.0;

    this.synthesis.speak(utterance);
  }

  stop() {
    this.synthesis.cancel();
  }

  isSupported(): boolean {
    return 'speechSynthesis' in window;
  }

  getEnabled(): boolean {
    return this.isEnabled;
  }

  startListening(callback: (result: string) => void) {
    if (!this.recognition || !this.isEnabled) return;

    this.isListening = true;
    this.recognition.lang = this.currentLang;
    
    this.recognition.onresult = (event: any) => {
      const result = event.results[0][0].transcript.toLowerCase();
      callback(result);
      this.isListening = false;
    };

    this.recognition.onerror = () => {
      this.isListening = false;
    };

    this.recognition.onend = () => {
      this.isListening = false;
    };

    this.recognition.start();
  }

  stopListening() {
    if (this.recognition) {
      this.recognition.stop();
      this.isListening = false;
    }
  }

  isCurrentlyListening(): boolean {
    return this.isListening;
  }

  isRecognitionSupported(): boolean {
    return !!this.recognition;
  }
}

export const speechService = new SpeechService();