import { useState, useRef, useEffect, useCallback } from 'react';

export function useVoiceInput({ onTranscript, onError, lang = 'en-US' } = {}) {
  const SpeechRecognitionApi =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition || null
      : null;

  const isSupported = Boolean(SpeechRecognitionApi);
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);
  const onTranscriptRef = useRef(onTranscript);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onTranscriptRef.current = onTranscript;
    onErrorRef.current = onError;
  }, [onTranscript, onError]);

  const stopListening = useCallback(() => {
    try {
      recognitionRef.current?.stop();
    } catch {
      // Ignore stop errors if already ended
    }
    setIsListening(false);
  }, []);

  const startListening = useCallback(() => {
    if (!SpeechRecognitionApi) {
      onErrorRef.current?.('Voice input is not supported in this browser.');
      return;
    }

    try {
      recognitionRef.current?.abort();
    } catch {
      // Ignore abort errors
    }

    const recognition = new SpeechRecognitionApi();
    recognition.lang = lang;
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsListening(true);
    };

    let finalDispatched = false;
    recognition.onresult = (event) => {
      let transcript = '';
      let hasFinal = false;
      for (let i = 0; i < event.results.length; i += 1) {
        transcript += event.results[i][0]?.transcript || '';
        if (event.results[i].isFinal) hasFinal = true;
      }
      const clean = transcript.trim();
      if (!clean) return;
      if (hasFinal && !finalDispatched) {
        finalDispatched = true;
        onTranscriptRef.current?.(clean, true);
        try {
          recognition.stop();
        } catch {
          // Ignore stop errors
        }
      } else if (!hasFinal) {
        onTranscriptRef.current?.(clean, false);
      }
    };

    recognition.onerror = (event) => {
      setIsListening(false);
      const code = event?.error;
      if (code === 'not-allowed' || code === 'service-not-allowed') {
        onErrorRef.current?.('Microphone permission denied.');
      } else if (code === 'no-speech') {
        onErrorRef.current?.('No speech detected. Try again.');
      } else if (code && code !== 'aborted') {
        onErrorRef.current?.(`Voice input error (${code}).`);
      }
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch {
      setIsListening(false);
      onErrorRef.current?.('Unable to start microphone.');
    }
  }, [SpeechRecognitionApi, lang]);

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.abort();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, []);

  return {
    isSupported,
    isListening,
    startListening,
    stopListening,
    toggleListening,
  };
}
