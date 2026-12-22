import React, { useState, useRef, useEffect, useCallback } from 'react';
import { SpeechToText } from '../speech/SpeechToText.js';
import { SpeechFormatter } from '../speech/SpeechFormatter.js';
import { AnswerProcessor } from '../engine/AnswerProcessor.js';
import { FormFiller } from '../engine/FormFiller.js';
import { SEMANTIC_TYPES } from '../understanding/FieldDictionary.js';
import { SPEECH_LOCALES } from '../language/LanguageManager.js';
import { ModernMicIcon, ModernMicListeningIcon } from './Icons.jsx';
import './VoiceForm.css';

/**
 * InlineVoiceInput (MOD-CMP-08)
 * Per-field microphone button for inline voice dictation directly into HTML inputs & textareas.
 * Features:
 * - Real-time live streaming into input value
 * - Automatic spoken punctuation & smart numbers conversion
 * - Preserves existing text by appending seamlessly
 * - Highlights target input while recording
 */
export function InlineVoiceInput({
  target,
  targetInput, // alias for target
  language = 'hinglish',
  semanticType = '',
  autoPunctuation = true,
  smartNumbers = true,
  title = 'Click to dictate into this field',
  onTranscript,
  className = '',
  style = {}
}) {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const sttRef = useRef(null);
  const baseTextRef = useRef('');
  const activeInputRef = useRef(null);

  const resolvedTarget = targetInput || target;

  useEffect(() => {
    setIsSupported(SpeechToText.isSupported());
  }, []);

  const getTargetElement = useCallback(() => {
    if (!resolvedTarget && typeof document !== 'undefined') return null;
    if (typeof resolvedTarget === 'string') {
      return document.querySelector(resolvedTarget);
    }
    if (resolvedTarget && resolvedTarget.current) {
      return resolvedTarget.current;
    }
    if (resolvedTarget && resolvedTarget.nodeType) {
      return resolvedTarget;
    }
    return null;
  }, [resolvedTarget]);

  const resolveLocale = useCallback(() => {
    if (SPEECH_LOCALES[language]) {
      return SPEECH_LOCALES[language].recognition;
    }
    if (language.includes('-')) return language;
    return 'en-IN';
  }, [language]);

  const stopListening = useCallback(() => {
    setIsListening(false);
    if (sttRef.current) {
      sttRef.current.stop();
    }
    if (activeInputRef.current) {
      try {
        activeInputRef.current.classList.remove('uvf-active-field');
      } catch (e) { }
    }
  }, []);

  const formatSpokenText = useCallback((rawSpeech) => {
    if (!rawSpeech) return '';
    const clean = rawSpeech.trim();

    if (semanticType === SEMANTIC_TYPES.EMAIL_ADDRESS) {
      return AnswerProcessor.normalizeEmail(clean);
    }
    if (semanticType === SEMANTIC_TYPES.PHONE_MOBILE) {
      return AnswerProcessor.spokenToDigits(clean).replace(/\D/g, '');
    }
    if (semanticType === SEMANTIC_TYPES.DATE_OF_BIRTH) {
      const parsed = AnswerProcessor.normalizeDate(clean);
      return parsed || clean;
    }

    return SpeechFormatter.format(clean, {
      autoPunctuation,
      smartNumbers
    });
  }, [semanticType, autoPunctuation, smartNumbers]);

  const startListening = useCallback(() => {
    if (!SpeechToText.isSupported()) return;

    const inputElem = getTargetElement();
    if (!inputElem) return;
    activeInputRef.current = inputElem;

    // Capture base text if input already contains content
    baseTextRef.current = inputElem.value ? String(inputElem.value).trim() : '';

    if (!sttRef.current) {
      sttRef.current = new SpeechToText();
    }

    setIsListening(true);
    try {
      inputElem.focus();
      inputElem.classList.add('uvf-active-field');
    } catch (e) { }

    const locale = resolveLocale();

    sttRef.current.start({
      lang: locale,
      continuous: true,
      interimResults: true,
      autoRestart: true,
      onStart: () => {
        setIsListening(true);
      },
      onInterimResult: (rawInterim) => {
        const formatted = formatSpokenText(rawInterim);
        const base = baseTextRef.current;
        const combined = base ? `${base} ${formatted}` : formatted;

        FormFiller.fill(inputElem, combined);
        onTranscript?.(combined, false);
      },
      onFinalResult: (rawFinal) => {
        const formatted = formatSpokenText(rawFinal);
        const base = baseTextRef.current;
        const combined = base ? `${base} ${formatted}` : formatted;

        FormFiller.fill(inputElem, combined);
        onTranscript?.(combined, true);
      },
      onError: () => {
        stopListening();
      },
      onEnd: () => {
        setIsListening(false);
        if (inputElem) {
          try {
            inputElem.classList.remove('uvf-active-field');
          } catch (e) { }
        }
      }
    });
  }, [getTargetElement, resolveLocale, formatSpokenText, onTranscript, stopListening]);

  const handleToggle = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  useEffect(() => {
    return () => {
      if (sttRef.current) {
        sttRef.current.abort();
      }
      if (activeInputRef.current) {
        try {
          activeInputRef.current.classList.remove('uvf-active-field');
        } catch (e) { }
      }
    };
  }, []);

  if (!isSupported) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={handleToggle}
      className={`uvf-inline-mic-btn ${isListening ? 'listening' : ''} ${className}`}
      title={isListening ? 'Stop recording' : title}
      aria-label={isListening ? 'Stop recording voice input' : title}
      style={style}
    >
      {isListening ? (
        <ModernMicListeningIcon size={16} color="#ef4444" />
      ) : (
        <ModernMicIcon size={16} color="currentColor" />
      )}
    </button>
  );
}

