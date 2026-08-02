// Web Speech API wrapper for Speech-to-Text (Recognition) and Text-to-Speech (Synthesis)
// This enables SpeakWise AI to run out of the box without complex Azure setups.

export interface SpeechRecognitionErrorEvent {
  error: string;
  message?: string;
}

// Cross-browser Speech Recognition type definition
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SpeechRecognitionType = any;

const SpeechRecognitionClass: SpeechRecognitionType =
  (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

class SpeechService {
  private recognition: SpeechRecognitionType | null = null;
  private isListening = false;
  private synthesis = window.speechSynthesis;
  private activeUtterance: SpeechSynthesisUtterance | null = null;

  constructor() {
    if (SpeechRecognitionClass) {
      this.recognition = new SpeechRecognitionClass();
      if (this.recognition) {
        this.recognition.continuous = false; // Capture sentence by sentence
        this.recognition.interimResults = true;
        this.recognition.lang = 'en-US';
      }
    } else {
      console.warn('Speech Recognition API is not supported in this browser. Please use Chrome, Edge, or Safari.');
    }
  }

  // --- Speech-to-Text (STT) Recognition ---

  startListening(
    onResult: (text: string, isFinal: boolean) => void,
    onEnd: () => void,
    onError: (error: string) => void
  ) {
    if (!this.recognition) {
      onError('Speech recognition not supported in this browser.');
      return;
    }

    if (this.isListening) {
      return;
    }

    this.isListening = true;
    let finalTranscript = '';

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    this.recognition.onresult = (event: any) => {
      let interimTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        } else {
          interimTranscript += transcript;
        }
      }
      onResult(finalTranscript || interimTranscript, !!finalTranscript);
    };

    this.recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error('Speech recognition error:', event.error);
      this.isListening = false;
      onError(event.error);
    };

    this.recognition.onend = () => {
      this.isListening = false;
      onEnd();
    };

    try {
      this.recognition.start();
    } catch (e: any) {
      console.error('Failed to start speech recognition:', e);
      onError(e.message || 'Failed to start speech recognition');
    }
  }

  stopListening() {
    if (this.recognition && this.isListening) {
      this.recognition.stop();
      this.isListening = false;
    }
  }

  // --- Text-to-Speech (TTS) Synthesis ---

  speak(
    text: string,
    persona: 'sarah' | 'alex' | 'vance',
    onStart?: () => void,
    onEnd?: () => void,
    onError?: (err: any) => void
  ) {
    if (!this.synthesis) {
      onError?.('Speech synthesis not supported.');
      return;
    }

    // Cancel any playing speech
    this.stopSpeaking();

    // Clean text: remove emoji and double spaces
    const cleanText = text.replace(/[\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD00-\uDFFF]/g, '').trim();

    this.activeUtterance = new SpeechSynthesisUtterance(cleanText);
    
    // Choose voice based on persona
    const voices = this.synthesis.getVoices();
    let selectedVoice: SpeechSynthesisVoice | null = null;

    // Helper to find specific voices
    const findVoice = (names: string[], lang = 'en') => {
      return voices.find(
        (v) =>
          v.lang.startsWith(lang) &&
          names.some((name) => v.name.toLowerCase().includes(name.toLowerCase()))
      ) || null;
    };

    if (persona === 'sarah') {
      // Friendly English teacher - prefer natural female voices
      selectedVoice = findVoice(['samantha', 'zira', 'hazel', 'google US English', 'female']);
      this.activeUtterance.pitch = 1.05;
      this.activeUtterance.rate = 0.85; // Speak slower for basic
    } else if (persona === 'alex') {
      // Conversational partner - prefer natural male voices
      selectedVoice = findVoice(['david', 'google UK English Male', 'microsoft david', 'male']);
      this.activeUtterance.pitch = 0.95;
      this.activeUtterance.rate = 1.0;  // Normal speed
    } else {
      // HR recruiter - Vance - prefer mature, authoritative voices
      selectedVoice = findVoice(['mark', 'google UK English Female', 'microsoft hazel', 'steve']);
      this.activeUtterance.pitch = 0.85;
      this.activeUtterance.rate = 0.95; // Slightly slower, measured pace
    }

    if (selectedVoice) {
      this.activeUtterance.voice = selectedVoice;
    }

    if (onStart) this.activeUtterance.onstart = onStart;
    
    this.activeUtterance.onend = () => {
      this.activeUtterance = null;
      if (onEnd) onEnd();
    };

    this.activeUtterance.onerror = (e) => {
      console.error('Speech synthesis error:', e);
      this.activeUtterance = null;
      if (onError) onError(e);
    };

    this.synthesis.speak(this.activeUtterance);
  }

  stopSpeaking() {
    if (this.synthesis) {
      this.synthesis.cancel();
      this.activeUtterance = null;
    }
  }

  // Check if speech synthesis is actively speaking
  isSpeaking(): boolean {
    return this.synthesis?.speaking || false;
  }
}

export const speechService = new SpeechService();
export default speechService;
