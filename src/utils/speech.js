// Text-to-Speech Utility using Web Speech API

export const isSpeechSupported = () => {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
};

let voices = [];

// Initialize voices list
const loadVoices = () => {
  if (!isSpeechSupported()) return;
  voices = window.speechSynthesis.getVoices();
};

if (isSpeechSupported()) {
  loadVoices();
  if (window.speechSynthesis.onvoiceschanged !== undefined) {
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }
}

// Helper to get English voice (prefer en-US)
const getEnglishVoice = () => {
  if (voices.length === 0) {
    loadVoices();
  }
  
  // 1. Try to find en-US voice
  const enUSVoice = voices.find(v => v.lang.toLowerCase() === 'en-us');
  if (enUSVoice) return enUSVoice;

  // 2. Try to find any English voice
  const enVoice = voices.find(v => v.lang.toLowerCase().startsWith('en'));
  if (enVoice) return enVoice;

  // 3. Fallback to default
  return null;
};

/**
 * Speak text in English
 * @param {string} text - Text to speak
 * @param {string} speed - 'slow' (0.75) or 'normal' (0.95)
 * @param {function} onEnd - Optional callback on completion
 * @param {function} onError - Optional callback on error
 */
export const speakText = (text, speed = 'slow', onEnd = null, onError = null) => {
  if (!isSpeechSupported()) {
    if (onError) onError('Speech synthesis not supported');
    return;
  }

  // Cancel any ongoing speaking first
  window.speechSynthesis.cancel();

  // Clean the text slightly (remove square brackets e.g. [Tên] or [Tên] -> Name/blank)
  // If text contains "[Tên]", we can replace it with "Name" or just leave it for pronunciation, but replacing it is cleaner.
  const cleanedText = text.replace(/\[Tên\]/g, "Name");

  const utterance = new SpeechSynthesisUtterance(cleanedText);
  utterance.lang = 'en-US';

  // Set Speed
  if (speed === 'slow') {
    utterance.rate = 0.75;
  } else {
    utterance.rate = 0.95;
  }

  // Assign voice
  const voice = getEnglishVoice();
  if (voice) {
    utterance.voice = voice;
  }

  // Callbacks
  if (onEnd) {
    utterance.onend = onEnd;
  }
  if (onError) {
    utterance.onerror = (e) => {
      // Ignore 'interrupted' errors since they happen by calling cancel() intentionally
      if (e.error !== 'interrupted' && onError) {
        onError(e);
      }
    };
  }

  // Speak!
  window.speechSynthesis.speak(utterance);
};

// Cancel any ongoing speech
export const stopSpeaking = () => {
  if (isSpeechSupported()) {
    window.speechSynthesis.cancel();
  }
};
