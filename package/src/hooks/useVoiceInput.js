/**
 * useVoiceInput (MOD-UI-07)
 * Standalone, enterprise-grade React voice-to-text hook.
 * Inspired by react-voice-to-text-converter, elevated with:
 * - Real-time spoken punctuation conversion ("comma", "period", "question mark", "new line")
 * - Smart number conversion ("twenty five" -> 25, "one hundred" -> 100)
 * - Continuous dictation with auto-restart resilience against browser silence drops
 * - Base text appending capability for inputs & textareas
 * - Zero external dependencies, pure Web Speech API with SSR safety.
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { SpeechToText } from '../speech/SpeechToText.js';
import { SpeechFormatter } from '../speech/SpeechFormatter.js';

export function useVoiceInput(options = {}) {
  const {
    onTranscript,
    language = 'en-US',
    continuous = true,
    interimResults = true,
    autoPunctuation = true,
    smartNumbers = true,
    autoRestart = true,
    baseText: initialBaseText = '',
    disabled = false
  } = options;

  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [error, setError] = useState(null);

  // Transcripts
  const [baseText, setBaseTextState] = useState(initialBaseText);
  const [finalTranscript, setFinalTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [transcript, setTranscript] = useState(initialBaseText);

  const sttRef = useRef(null);
  const isListeningRef = useRef(false);
  const baseTextRef = useRef(initialBaseText);
  const optionsRef = useRef(options);
  optionsRef.current = options;

  // Sync initial base text if prop changes and not dirty
  useEffect(() => {
    if (initialBaseText && !baseTextRef.current) {
      baseTextRef.current = initialBaseText;
      setBaseTextState(initialBaseText);
      setTranscript(initialBaseText);
    }
  }, [initialBaseText]);

  // Check browser support on mount
  useEffect(() => {
    setIsSupported(SpeechToText.isSupported());
  }, []);

  // Update base text programmatically
  const setBaseText = useCallback((text) => {
    const safeText = text || '';
    baseTextRef.current = safeText;
    setBaseTextState(safeText);
    setTranscript(safeText);
  }, []);

  // Clear all transcripts
  const clearTranscript = useCallback(() => {
    baseTextRef.current = '';
    setBaseTextState('');
    setFinalTranscript('');
    setInterimTranscript('');
    setTranscript('');
  }, []);

  // Internal helper to combine baseText with speech transcript
  const combineWithBaseText = useCallback((speechText) => {
    const base = baseTextRef.current ? baseTextRef.current.trim() : '';
    const speech = speechText ? speechText.trim() : '';
    if (!base) return speech;
    if (!speech) return base;
    return `${base} ${speech}`;
  }, []);

  // Stop listening
  const stopListening = useCallback(() => {
    isListeningRef.current = false;
    setIsListening(false);
    if (sttRef.current) {
      sttRef.current.stop();
    }
  }, []);

  // Start listening
  const startListening = useCallback(() => {
    if (disabled || !SpeechToText.isSupported()) {
      if (!SpeechToText.isSupported()) {
        setError('SpeechRecognition API is not supported in this browser.');
      }
      return;
    }

    setError(null);
    stopListening();

    if (!sttRef.current) {
      sttRef.current = new SpeechToText();
    }

    isListeningRef.current = true;
    setIsListening(true);

    sttRef.current.start({
      lang: language,
      continuous,
      interimResults,
      autoPunctuation,
      smartNumbers,
      autoRestart,
      onStart: () => {
        setIsListening(true);
        isListeningRef.current = true;
      },
      onInterimResult: (rawInterim) => {
        const formattedInterim = SpeechFormatter.format(rawInterim, {
          autoPunctuation,
          smartNumbers
        });
        setInterimTranscript(formattedInterim);

        const currentFinal = finalTranscript ? finalTranscript.trim() : '';
        const speechChunk = currentFinal ? `${currentFinal} ${formattedInterim}` : formattedInterim;
        const full = combineWithBaseText(speechChunk);
        setTranscript(full);

        if (optionsRef.current.onTranscript) {
          optionsRef.current.onTranscript(full, false);
        }
      },
      onFinalResult: (rawFinal) => {
        const formattedFinal = SpeechFormatter.format(rawFinal, {
          autoPunctuation,
          smartNumbers
        });

        setFinalTranscript((prev) => {
          const nextFinal = prev ? `${prev.trim()} ${formattedFinal}` : formattedFinal;
          const full = combineWithBaseText(nextFinal);
          setTranscript(full);
          setInterimTranscript('');

          if (optionsRef.current.onTranscript) {
            optionsRef.current.onTranscript(full, true);
          }
          return nextFinal;
        });
      },
      onError: (err) => {
        setError(err.message || 'Speech recognition encountered an error.');
        if (err.code === 'MIC_PERMISSION_DENIED') {
          setIsListening(false);
          isListeningRef.current = false;
        }
      },
      onEnd: () => {
        if (!autoRestart || !isListeningRef.current) {
          setIsListening(false);
          isListeningRef.current = false;
        }
      }
    });
  }, [
    disabled,
    language,
    continuous,
    interimResults,
    autoPunctuation,
    smartNumbers,
    autoRestart,
    finalTranscript,
    combineWithBaseText,
    stopListening
  ]);

  // Toggle listening
  const toggleListening = useCallback(() => {
    if (isListeningRef.current) {
      stopListening();
    } else {
      startListening();
    }
  }, [startListening, stopListening]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isListeningRef.current = false;
      if (sttRef.current) {
        sttRef.current.abort();
        sttRef.current = null;
      }
    };
  }, []);

  return {
    isListening,
    isSupported,
    error,
    transcript,
    interimTranscript,
    finalTranscript,
    baseText,
    startListening,
    stopListening,
    toggleListening,
    clearTranscript,
    setBaseText,
    setTranscript
  };
}

