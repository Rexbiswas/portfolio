import { useState, useRef, useEffect, useCallback } from 'react';

export function useJarvisVoice({ enabledByDefault = true } = {}) {
  const supported =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance !== 'undefined';

  const [voiceEnabled, setVoiceEnabled] = useState(enabledByDefault);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const enabledRef = useRef(voiceEnabled);

  useEffect(() => {
    enabledRef.current = voiceEnabled;
    if (!voiceEnabled && supported) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, [voiceEnabled, supported]);

  const stopSpeaking = useCallback(() => {
    if (!supported) return;
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
  }, [supported]);

  const speak = useCallback(
    (rawText) => {
      if (!supported || !enabledRef.current) return;
      const clean = String(rawText || '')
        .replace(/https?:\/\/\S+/g, '')
        .replace(/[•*#`]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
      if (!clean) return;

      window.speechSynthesis.cancel();
      const utterance = new window.SpeechSynthesisUtterance(clean.slice(0, 700));
      const voices = window.speechSynthesis.getVoices?.() || [];
      const preferred =
        voices.find((v) => /daniel|george|ryan|arthur|uk english male/i.test(v.name)) ||
        voices.find((v) => v.lang?.startsWith('en-GB')) ||
        voices.find((v) => v.lang?.startsWith('en'));

      if (preferred) utterance.voice = preferred;
      utterance.rate = 1.0;
      utterance.pitch = 0.92;

      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);

      try {
        window.speechSynthesis.speak(utterance);
      } catch {
        setIsSpeaking(false);
      }
    },
    [supported]
  );

  useEffect(() => {
    return () => {
      if (supported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [supported]);

  return {
    supported,
    voiceEnabled,
    setVoiceEnabled,
    toggleVoice: () => setVoiceEnabled((v) => !v),
    isSpeaking,
    speak,
    stopSpeaking,
  };
}
