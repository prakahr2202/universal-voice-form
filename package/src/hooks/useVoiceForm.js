/**
 * useVoiceForm
 * Zero-AI, deterministic React hook for voice-guided form completion.
 * Drop into any React component or form without modifying existing code.
 *
 * Usage:
 * const { start, stop, isListening, currentQuestion, answers } = useVoiceForm('#my-form', {
 *   language: 'hi', // 'hi' | 'en' | 'hinglish'
 *   onComplete: (data) => console.log('Form complete:', data)
 * });
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { FormEngine, ENGINE_STATES } from '../engine/FormEngine.js';
import { FormFiller } from '../engine/FormFiller.js';

export function useVoiceForm(formTarget, options = {}) {
  const {
    language = 'hinglish',
    autoStart = false,
    onFieldFilled,
    onComplete,
    onError,
    onStateChange
  } = options;

  const [engineState, setEngineState] = useState(ENGINE_STATES.IDLE);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [currentField, setCurrentField] = useState(null);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [answers, setAnswers] = useState({});
  const [isSupported, setIsSupported] = useState(true);

  const engineRef = useRef(null);
  const optionsRef = useRef(options);
  optionsRef.current = options;

  // Initialize FormEngine on mount or when formTarget / language changes
  useEffect(() => {
    if (!formTarget && typeof document === 'undefined') return;

    let targetElement = null;
    if (typeof formTarget === 'string') {
      targetElement = document.querySelector(formTarget);
    } else if (formTarget && formTarget.current) {
      targetElement = formTarget.current;
    } else if (formTarget && typeof formTarget === 'object') {
      targetElement = formTarget;
    }

    if (!targetElement) return;

    const source = targetElement.nodeType ? { type: 'html', element: targetElement } : targetElement;
    const engine = new FormEngine({ language });
    engineRef.current = engine;

    engine.on('stateChange', (newState) => {
      setEngineState(newState);
      onStateChange?.(newState);
    });

    engine.on('question', ({ field, question }) => {
      setCurrentField(field);
      setCurrentQuestion(question);
      if (engine.session) {
        setProgress({
          current: engine.session.currentFieldIndex + 1,
          total: engine.session.fields.length
        });
      }
    });

    engine.on('fieldCompleted', ({ field, value }) => {
      setAnswers((prev) => ({
        ...prev,
        [field.name || field.id]: value
      }));

      // Fire callbacks for both field.id and field.name
      optionsRef.current.onFieldFilled?.(field.id, value, field);
      if (field.name && field.name !== field.id) {
        optionsRef.current.onFieldFilled?.(field.name, value, field);
      }
    });

    engine.on('complete', (completedJson) => {
      optionsRef.current.onComplete?.(completedJson);
    });

    engine.on('error', (err) => {
      optionsRef.current.onError?.(err);
    });

    try {
      const session = engine.initialize(source, { language });
      setProgress({ current: 1, total: session.fields.length });

      if (autoStart) {
        engine.start();
      }
    } catch (err) {
      optionsRef.current.onError?.(err);
    }

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
  }, [formTarget, language, autoStart]);

  const start = useCallback(() => {
    if (engineRef.current) {
      if (engineState === ENGINE_STATES.PAUSED) {
        engineRef.current.resume();
      } else {
        engineRef.current.start();
      }
    }
  }, [engineState]);

  const stop = useCallback(() => {
    engineRef.current?.stop();
  }, []);

  const pause = useCallback(() => {
    engineRef.current?.pause();
  }, []);

  const resume = useCallback(() => {
    engineRef.current?.resume();
  }, []);

  const repeat = useCallback(() => {
    if (engineRef.current && currentField) {
      engineRef.current._speakFieldQuestion(currentField);
    }
  }, [currentField]);

  const skip = useCallback(() => {
    if (engineRef.current?.session) {
      const current = engineRef.current.session.getActiveField();
      if (current && !current.required) {
        engineRef.current.session.setFieldSkipped(current.id);
        engineRef.current.session.nextField();
        engineRef.current._runTurn();
      }
    }
  }, []);

  const setAnswer = useCallback((fieldIdentifier, value) => {
    if (engineRef.current?.session) {
      const field = engineRef.current.session.fields.find(
        (f) => f.id === fieldIdentifier || f.name === fieldIdentifier
      );
      if (field && field.element) {
        FormFiller.fill(field.element, value, field);
        engineRef.current.manualInputFallback(field.id, value);
        setAnswers((prev) => ({ ...prev, [field.name || field.id]: value }));
      }
    }
  }, []);

  return {
    start,
    stop,
    pause,
    resume,
    repeat,
    skip,
    setAnswer,
    state: engineState,
    isListening: engineState === ENGINE_STATES.LISTENING,
    isSpeaking: engineState === ENGINE_STATES.SPEAKING,
    currentQuestion,
    currentField,
    progress,
    answers,
    isSupported
  };
}

