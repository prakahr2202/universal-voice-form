import React, { useState, useEffect, useRef } from 'react';
import { RemoteMicBridge } from '../remote/RemoteMicBridge.js';
import { SpeechToText } from '../speech/SpeechToText.js';
import { TextToSpeech } from '../speech/TextToSpeech.js';
import { SpeechFormatter } from '../speech/SpeechFormatter.js';
import { TtsPhoneticNormalizer } from '../speech/TtsPhoneticNormalizer.js';
import { QuestionGenerator, cleanLabelForPrompt, isGenericLabel } from '../engine/QuestionGenerator.js';
import { AnswerProcessor } from '../engine/AnswerProcessor.js';
import { VoiceCommandHandler, VOICE_COMMANDS } from '../engine/VoiceCommandHandler.js';
import { ModernMicIcon, ModernMicListeningIcon } from './Icons.jsx';

const normalizeGenderDisplay = (text, field) => {
  if (!text || typeof text !== 'string') return text;
  const isGender =
    field?.semanticType === 'GENDER' ||
    field?.name === 'biologicalSex' ||
    field?.id === 'biologicalSex' ||
    field?.options?.some((o) => /^(?:male|female|intersex)$/i.test(o.value || o.label)) ||
    /^(?:mail|male|femal|female|intersex|other|पुरुष|महिला|मेल|फीमेल)$/i.test(text.trim());
  if (isGender) {
    if (/^\s*(?:mail|male|मेल|पुरुष)\s*$/i.test(text)) return 'Male';
    if (/^\s*(?:femal|female|फीमेल|महिला)\s*$/i.test(text)) return 'Female';
    if (/^\s*(?:intersex|इंटरसेक्स)\s*$/i.test(text)) return 'Intersex';
    if (/^\s*(?:other|अन्य)\s*$/i.test(text)) return 'Other';
  }
  return text;
};

const isFieldLongForm = (field) => {
  if (!field) return false;
  const tag = (field.tagName || field.element?.tagName || '').toLowerCase();
  const type = (field.type || field.inputType || '').toLowerCase();
  if (tag === 'textarea' || type === 'textarea' || field.semanticType === 'FREEFORM_NOTES' || field.isContentEditable) {
    return true;
  }
  if (tag === 'input' || tag === 'select') {
    return false;
  }
  const str = `${field.id || ''} ${field.name || ''} ${field.label || ''} ${field.rawLabel || ''} ${field.placeholder || ''}`;
  return /(?:complaint|incident|narrative|statement|remark|summary|notes|description|freeform|modus)/i.test(str);
};

/**
 * RemoteMicView
 * Mobile handheld interface when scanning the QR code on a smartphone.
 * Captures speech via mobile microphone and transmits transcripts in real-time to the desktop form.
 * Vocalizes question prompts via mobile speaker using TextToSpeech.
 * Features:
 * - Interactive Select Option chips (visual display of choices with click/tap or voice selection)
 * - Hands-free voice commands: "वापस जाओ", "हटाओ", "छोड़ो", "फॉर्म सेव करो"
 * - Screen Wake Lock API: keeps phone screen awake during active dictation
 * - True multilingual switching (Hindi, English, Hinglish) synchronized with Desktop
 * - Touch-to-unlock Web Audio playback for mobile browsers
 * - Auto-discovery of active desktop session if query param was missing
 */
export function RemoteMicView({ sessionId }) {
  const queryParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const querySid = queryParams ? (queryParams.get('session') || queryParams.get('sessionId')) : null;
  const queryLang = queryParams ? queryParams.get('lang') : null;
  const initialSid = (sessionId && sessionId !== 'auto') ? sessionId : (querySid || '');
  const [activeSessionId, setActiveSessionId] = useState(initialSid);
  const [paired, setPaired] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [mode, setMode] = useState('interview'); // 'interview' (Option 1) | 'rapid' (Option 2)
  const [isListening, setIsListening] = useState(false);
  const [isSpeakingPrompt, setIsSpeakingPrompt] = useState(false);
  const [transcript, setTranscript] = useState({ interim: '', final: '' });
  const [desktopState, setDesktopState] = useState(null);
  const [language, setLanguage] = useState(queryLang || 'en');
  const [micError, setMicError] = useState(null);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const [voiceCommandToast, setVoiceCommandToast] = useState(null);
  const [isEditingTranscript, setIsEditingTranscript] = useState(false);
  const [editText, setEditText] = useState('');

  const bridgeRef = useRef(null);
  const sttRef = useRef(null);
  const ttsRef = useRef(null);
  const hasStartedRef = useRef(false);
  const modeRef = useRef('interview');
  const spokenFieldIdRef = useRef('');
  const lastSpokenTurnKeyRef = useRef('');
  const lastSpokenFieldAndLangRef = useRef('');
  const pendingPromptRef = useRef(null);
  const audioUnlockedRef = useRef(false);
  const isListeningRef = useRef(false);
  const isSpeakingPromptRef = useRef(false);
  const languageRef = useRef(language);
  const userExplicitLanguageRef = useRef(false);
  const speechTimeoutRef = useRef(null);
  const startListenTimerRef = useRef(null);
  const mobileFinalizeTimerRef = useRef(null);
  const wakeLockRef = useRef(null);
  const voiceCommandTimerRef = useRef(null);
  const accumulatedTextRef = useRef('');
  const finalizeSpeechRef = useRef(null);
  const desktopStateRef = useRef(null);
  const transcriptRef = useRef(transcript);
  const activeListeningFieldKeyRef = useRef('');

  desktopStateRef.current = desktopState;
  transcriptRef.current = transcript;

  const getFieldIdentityKey = (state) => {
    const f = state?.field;
    if (!f) return '';
    return `${state?.progress?.current ?? ''}_${f.id || f.name || f.label || f.rawLabel || ''}`;
  };

  // Screen Wake Lock API to prevent phone sleep during dictation
  const requestWakeLock = async () => {
    if (typeof navigator !== 'undefined' && 'wakeLock' in navigator) {
      try {
        wakeLockRef.current = await navigator.wakeLock.request('screen');
        setWakeLockActive(true);
        wakeLockRef.current.addEventListener('release', () => {
          setWakeLockActive(false);
        });
      } catch (err) {
        console.warn('Wake Lock error:', err.message);
      }
    }
  };

  useEffect(() => {
    requestWakeLock();

    const handleVisibilityChange = () => {
      if (typeof document !== 'undefined' && document.visibilityState === 'visible') {
        requestWakeLock();
      }
    };

    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', handleVisibilityChange);
    }

    return () => {
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', handleVisibilityChange);
      }
      if (wakeLockRef.current) {
        try {
          wakeLockRef.current.release();
        } catch { }
      }
    };
  }, []);

  // Keep languageRef and modeRef synchronized
  useEffect(() => {
    languageRef.current = language;
  }, [language]);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  // Helper to compute a canonical turn key to prevent duplicate speech triggers
  const getTurnKey = (state) => {
    if (!state) return '';
    const step = state.progress?.current ?? 1;
    const fieldId = state.field?.id || state.field?.name || '';
    const prompt = state.question?.spokenPrompt || state.question?.displayPrompt || '';
    return `${step}_${fieldId}_${prompt}`;
  };

  // Unlocks mobile audio on user tap
  const unlockAudio = () => {
    if (!audioUnlockedRef.current) {
      audioUnlockedRef.current = true;
      setAudioUnlocked(true);
      if (typeof window !== 'undefined') {
        try {
          if (window.speechSynthesis && typeof window.speechSynthesis.resume === 'function') {
            window.speechSynthesis.resume();
          }
        } catch { }
      }
    }
  };

  // Global user gesture listener: unlocks Web Audio on first tap anywhere on the screen
  useEffect(() => {
    const handleFirstGesture = () => {
      unlockAudio();
    };
    window.addEventListener('touchstart', handleFirstGesture, { passive: true });
    window.addEventListener('click', handleFirstGesture, { passive: true });
    return () => {
      window.removeEventListener('touchstart', handleFirstGesture);
      window.removeEventListener('click', handleFirstGesture);
    };
  }, []);

  // Map language to speech recognition locale
  const getLocale = (lang) => {
    switch (lang) {
      case 'hi':
        return 'hi-IN';
      case 'en':
      default:
        return 'en-IN';
    }
  };

  // Map language to text-to-speech locale
  const getTtsLocale = (lang) => {
    switch (lang) {
      case 'hi':
        return 'hi-IN';
      case 'en':
      default:
        return 'en-IN';
    }
  };

  // Cleanly stops mobile microphone listening
  const stopListening = () => {
    if (startListenTimerRef.current) {
      clearTimeout(startListenTimerRef.current);
      startListenTimerRef.current = null;
    }
    if (mobileFinalizeTimerRef.current) {
      clearTimeout(mobileFinalizeTimerRef.current);
      mobileFinalizeTimerRef.current = null;
    }
    isListeningRef.current = false;
    setIsListening(false);
    try {
      sttRef.current?.stop();
    } catch { }
  };

  // Starts capturing speech via mobile microphone
  const startListening = () => {
    if (!sttRef.current) {
      sttRef.current = new SpeechToText();
    }

    if (speechTimeoutRef.current) {
      clearTimeout(speechTimeoutRef.current);
      speechTimeoutRef.current = null;
    }
    if (startListenTimerRef.current) {
      clearTimeout(startListenTimerRef.current);
      startListenTimerRef.current = null;
    }
    if (mobileFinalizeTimerRef.current) {
      clearTimeout(mobileFinalizeTimerRef.current);
      mobileFinalizeTimerRef.current = null;
    }

    try {
      ttsRef.current?.stop();
    } catch { }
    isSpeakingPromptRef.current = false;
    setIsSpeakingPrompt(false);
    bridgeRef.current?.sendCommand('stopSpeaking');

    setMicError(null);
    isListeningRef.current = true;
    setIsListening(true);

    const activeStateSnapshot = desktopStateRef.current || desktopState;
    const currentFieldKey = getFieldIdentityKey(activeStateSnapshot);
    const isSameField = Boolean(currentFieldKey && activeListeningFieldKeyRef.current === currentFieldKey);
    const existingPrefix = isSameField
      ? (accumulatedTextRef.current || transcriptRef.current?.final || transcriptRef.current?.interim || '').trim()
      : '';

    activeListeningFieldKeyRef.current = currentFieldKey;
    if (!isSameField) {
      setTranscript({ interim: '', final: '' });
      accumulatedTextRef.current = '';
    } else {
      accumulatedTextRef.current = existingPrefix;
    }

    let accumulatedText = existingPrefix;
    let lastInterimText = existingPrefix;

    const finalizeMobileSpeech = () => {
      if (mobileFinalizeTimerRef.current) {
        clearTimeout(mobileFinalizeTimerRef.current);
        mobileFinalizeTimerRef.current = null;
      }
      const rawCandidate = (accumulatedTextRef.current || accumulatedText || '').trim();
      if (rawCandidate) {
        const rawText = rawCandidate;

        // Check if user spoke a hands-free voice command
        const cmd = VoiceCommandHandler.detectCommand(rawText);
        if (cmd) {
          const label = VoiceCommandHandler.getCommandLabel(cmd, languageRef.current);
          setVoiceCommandToast({ command: cmd, label });
          if (voiceCommandTimerRef.current) clearTimeout(voiceCommandTimerRef.current);
          voiceCommandTimerRef.current = setTimeout(() => setVoiceCommandToast(null), 2500);

          if (cmd === VOICE_COMMANDS.CLEAR) {
            accumulatedTextRef.current = '';
            setTranscript({ interim: '', final: '' });
            bridgeRef.current?.sendCommand('clear');
            if (modeRef.current === 'rapid') {
              startListening();
            }
            return;
          }

          if (cmd === VOICE_COMMANDS.PREVIOUS) {
            accumulatedTextRef.current = '';
            activeListeningFieldKeyRef.current = '';
            setTranscript({ interim: '', final: '' });
            bridgeRef.current?.sendCommand('previous');
            return;
          }

          if (cmd === VOICE_COMMANDS.NEXT) {
            accumulatedTextRef.current = '';
            activeListeningFieldKeyRef.current = '';
            setTranscript({ interim: '', final: '' });
            bridgeRef.current?.sendCommand('next');
            return;
          }

          if (cmd === VOICE_COMMANDS.SKIP) {
            accumulatedTextRef.current = '';
            activeListeningFieldKeyRef.current = '';
            setTranscript({ interim: '', final: '' });
            bridgeRef.current?.sendCommand('skip');
            return;
          }

          if (cmd === VOICE_COMMANDS.SUBMIT) {
            accumulatedTextRef.current = '';
            activeListeningFieldKeyRef.current = '';
            setTranscript({ interim: '', final: '' });
            bridgeRef.current?.sendCommand('submit');
            return;
          }
        }

        const activeFieldObj = desktopStateRef.current?.field || desktopState?.field;

        // Conversational voice correction ("Nahi, Rajesh nahi Ramesh" -> "Ramesh")
        const corrected = AnswerProcessor.extractCorrection(rawText, activeFieldObj);

        // Check if field is genuinely a long-form / paragraph field
        const isLongForm = isFieldLongForm(activeFieldObj);

        let punctuated = corrected;
        if (isLongForm) {
          punctuated = SpeechFormatter.restorePunctuation(punctuated, { isLongForm: true, language: languageRef.current });
        }

        // Apply spoken slash conversion ("by" / "BY" -> "/") immediately
        const rawTextSlash = SpeechFormatter.convertSpokenSlash(punctuated);
        const text = normalizeGenderDisplay(rawTextSlash, activeFieldObj);

        accumulatedTextRef.current = '';
        activeListeningFieldKeyRef.current = '';
        setTranscript({ interim: '', final: text });
        isListeningRef.current = false;
        setIsListening(false);
        try {
          sttRef.current?.stop();
        } catch { }
        bridgeRef.current?.sendTranscript('', text);
      }
    };
    finalizeSpeechRef.current = finalizeMobileSpeech;

    const currentField = activeStateSnapshot?.field || desktopState?.field;
    const isLongForm = isFieldLongForm(currentField);

    const config = {
      lang: getLocale(languageRef.current),
      continuous: true,
      autoRestart: isLongForm,
      initialText: existingPrefix,
      interimResults: true,
      isLongForm,
      onStart: () => {
        isListeningRef.current = true;
        setIsListening(true);
        bridgeRef.current?.sendCommand('stopSpeaking');
      },
      onInterimResult: (interim) => {
        const liveField = desktopStateRef.current?.field || currentField;
        const correctedInterim = AnswerProcessor.extractCorrection(interim, liveField);
        accumulatedText = correctedInterim;
        accumulatedTextRef.current = correctedInterim;
        const slashFormatted = SpeechFormatter.convertSpokenSlash(correctedInterim);
        let formatted = normalizeGenderDisplay(slashFormatted, liveField);

        // Apply real-time punctuation restoration ONLY for paragraph / long-form fields
        if (isLongForm) {
          formatted = SpeechFormatter.restorePunctuation(formatted, {
            isLongForm: true,
            language: languageRef.current
          });
        }

        setTranscript((prev) => ({ ...prev, interim: formatted }));
        bridgeRef.current?.sendTranscript(formatted, '');

        const trimmed = interim.trim().toLowerCase();
        const textChanged = trimmed !== lastInterimText.trim().toLowerCase();

        // Generous silence window: 8000ms for paragraph/long-form fields so breathing/thinking pauses never erase/cut off text
        const silenceTimeout = isLongForm ? 8000 : 2200;
        if (textChanged || !mobileFinalizeTimerRef.current) {
          lastInterimText = interim;
          if (mobileFinalizeTimerRef.current) clearTimeout(mobileFinalizeTimerRef.current);
          mobileFinalizeTimerRef.current = setTimeout(() => {
            finalizeMobileSpeech();
          }, silenceTimeout);
        }
      },
      onFinalResult: (final) => {
        const liveField = desktopStateRef.current?.field || currentField;
        const correctedFinal = AnswerProcessor.extractCorrection(final, liveField);
        accumulatedText = correctedFinal;
        accumulatedTextRef.current = correctedFinal;
        lastInterimText = '';
        const slashFormatted = SpeechFormatter.convertSpokenSlash(correctedFinal);
        let formatted = normalizeGenderDisplay(slashFormatted, liveField);

        // Apply real-time punctuation restoration ONLY for paragraph / long-form fields
        if (isLongForm) {
          formatted = SpeechFormatter.restorePunctuation(formatted, {
            isLongForm: true,
            language: languageRef.current
          });
        }

        setTranscript((prev) => ({ ...prev, interim: formatted }));
        bridgeRef.current?.sendTranscript(formatted, '');

        // Generous silence timeout (8000ms for paragraphs, 2200ms for short fields)
        const silenceTimeout = isLongForm ? 8000 : 2200;
        if (mobileFinalizeTimerRef.current) clearTimeout(mobileFinalizeTimerRef.current);
        mobileFinalizeTimerRef.current = setTimeout(() => {
          finalizeMobileSpeech();
        }, silenceTimeout);
      },
      onError: (err) => {
        console.warn('Mobile STT error:', err);
        if (err.code !== 'NO_SPEECH_DETECTED') {
          isListeningRef.current = false;
          setIsListening(false);
          if (err.code === 'MIC_PERMISSION_DENIED' || err.originalError === 'not-allowed') {
            setMicError('Microphone permission denied. Please allow microphone access in browser settings.');
          } else {
            setMicError(err.message || 'Speech recognition error. Tap mic to retry.');
          }
        }
      },
      onEnd: () => {
        if (!sttRef.current?.shouldListen) {
          isListeningRef.current = false;
          setIsListening(false);
        }
      }
    };

    try {
      sttRef.current.start(config);
    } catch (err) {
      setMicError(err.message || 'Speech recognition not available');
      isListeningRef.current = false;
      setIsListening(false);
    }
  };

  // Speaks question text on mobile speaker, then automatically starts mic when finished
  const speakQuestionAndListen = (text, lang = languageRef.current) => {
    if (modeRef.current === 'rapid') {
      startListening();
      return;
    }

    if (!text || typeof window === 'undefined') return;

    if (speechTimeoutRef.current) {
      clearTimeout(speechTimeoutRef.current);
      speechTimeoutRef.current = null;
    }
    if (startListenTimerRef.current) {
      clearTimeout(startListenTimerRef.current);
      startListenTimerRef.current = null;
    }
    if (mobileFinalizeTimerRef.current) {
      clearTimeout(mobileFinalizeTimerRef.current);
      mobileFinalizeTimerRef.current = null;
    }

    if (!ttsRef.current) {
      ttsRef.current = new TextToSpeech(getTtsLocale(lang));
    } else {
      try {
        ttsRef.current.stop();
      } catch (e) { }
    }

    // Stop listening cleanly before speech to avoid feedback loop and mic ducking
    isListeningRef.current = false;
    setIsListening(false);
    try {
      sttRef.current?.abort();
    } catch { }

    isSpeakingPromptRef.current = true;
    setIsSpeakingPrompt(true);

    let hasEnded = false;

    const onFinishedSpeaking = () => {
      if (hasEnded) return;
      hasEnded = true;
      if (speechTimeoutRef.current) {
        clearTimeout(speechTimeoutRef.current);
        speechTimeoutRef.current = null;
      }
      isSpeakingPromptRef.current = false;
      setIsSpeakingPrompt(false);

      // Automatically start listening for answer 350ms after question vocalization finishes
      if (startListenTimerRef.current) {
        clearTimeout(startListenTimerRef.current);
      }
      startListenTimerRef.current = setTimeout(() => {
        startListenTimerRef.current = null;
        if (!isSpeakingPromptRef.current) {
          startListening();
        }
      }, 350);
    };

    // Safety fallback: if mobile browser TTS hangs or is muted, proceed to mic automatically.
    // If browser is actively speaking, wait until speech completes so mic never clips or breaks audio.
    const estDuration = Math.max(4000, text.length * 150 + 2500);
    const checkAndFinish = () => {
      if (typeof window !== 'undefined' && window.speechSynthesis?.speaking) {
        speechTimeoutRef.current = setTimeout(checkAndFinish, 800);
        return;
      }
      onFinishedSpeaking();
    };
    speechTimeoutRef.current = setTimeout(checkAndFinish, estDuration);

    try {
      const phoneticText = TtsPhoneticNormalizer.prepareForSpeech(text, lang);
      const speechLocale = TtsPhoneticNormalizer.detectSpeechLocale(phoneticText, lang);
      ttsRef.current.speak(phoneticText, {
        lang: speechLocale,
        rate: 0.92,
        pitch: 0.94,
        onStart: () => {
          isSpeakingPromptRef.current = true;
          setIsSpeakingPrompt(true);
        },
        onEnd: () => {
          onFinishedSpeaking();
        },
        onError: (err) => {
          console.warn('Mobile TTS error:', err);
          onFinishedSpeaking();
        }
      });
    } catch (e) {
      console.warn('Mobile TTS exception:', e);
      onFinishedSpeaking();
    }
  };

  // Auto-discover active desktop session if sessionId is missing or 'auto'
  useEffect(() => {
    if (activeSessionId && activeSessionId !== 'auto') return;

    fetch('/api/remote-mic/status?role=mobile')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.sessionId) {
          setActiveSessionId(data.sessionId);
        }
      })
      .catch(() => { });
  }, [activeSessionId]);

  // Initialize RemoteMicBridge as 'mobile'
  useEffect(() => {
    if (!activeSessionId) return;

    ttsRef.current = new TextToSpeech();

    const bridge = new RemoteMicBridge({
      sessionId: activeSessionId,
      role: 'mobile',
      onStatusChange: ({ paired }) => {
        setPaired(paired);
      },
      onStateSync: (stateData) => {
        const nextFieldKey = getFieldIdentityKey(stateData);
        if (nextFieldKey && nextFieldKey !== activeListeningFieldKeyRef.current) {
          accumulatedTextRef.current = '';
          activeListeningFieldKeyRef.current = nextFieldKey;
          setTranscript({ interim: '', final: '' });
        }
        desktopStateRef.current = stateData;
        setDesktopState(stateData);
        if (!userExplicitLanguageRef.current && stateData.language && stateData.language !== languageRef.current) {
          setLanguage(stateData.language);
          languageRef.current = stateData.language;
        }
        if (stateData.mode && stateData.mode !== modeRef.current) {
          setMode(stateData.mode);
          modeRef.current = stateData.mode;
        }

        const isFormDone =
          stateData.isComplete ||
          stateData.engineState === 'CONFIRMING' ||
          stateData.engineState === 'COMPLETED';

        if (isFormDone) {
          if (speechTimeoutRef.current) {
            clearTimeout(speechTimeoutRef.current);
            speechTimeoutRef.current = null;
          }
          if (startListenTimerRef.current) {
            clearTimeout(startListenTimerRef.current);
            startListenTimerRef.current = null;
          }
          ttsRef.current?.stop();
          stopListening();
          isSpeakingPromptRef.current = false;
          setIsSpeakingPrompt(false);
          lastSpokenTurnKeyRef.current = 'DONE';
          spokenFieldIdRef.current = 'DONE';
          pendingPromptRef.current = null;
          return;
        }

        const prompt = stateData.question?.spokenPrompt || stateData.question?.displayPrompt;
        const turnKey = getTurnKey(stateData);
        const lang = stateData.language || languageRef.current;
        const fieldId = stateData.field?.id || stateData.field?.name || '';
        const step = stateData.progress?.current ?? 1;
        const fieldAndLangKey = `${step}_${fieldId}_${lang}`;

        pendingPromptRef.current = {
          prompt,
          lang,
          turnKey
        };

        // When user HAS already started, handle next field turn
        // Ensure we do NOT duplicate speech if handleLanguageSwitch already spoke this turn
        if (
          hasStartedRef.current &&
          turnKey !== lastSpokenTurnKeyRef.current &&
          fieldAndLangKey !== lastSpokenFieldAndLangRef.current
        ) {
          lastSpokenTurnKeyRef.current = turnKey;
          spokenFieldIdRef.current = turnKey;
          lastSpokenFieldAndLangRef.current = fieldAndLangKey;

          if (modeRef.current === 'rapid') {
            // Rapid mode: brief settle so previous recognition stops cleanly without double-beep
            if (!isListeningRef.current) {
              if (startListenTimerRef.current) clearTimeout(startListenTimerRef.current);
              startListenTimerRef.current = setTimeout(() => {
                startListenTimerRef.current = null;
                if (!isListeningRef.current && modeRef.current === 'rapid') {
                  startListening();
                }
              }, 220);
            }
          } else if (prompt) {
            // Interview mode: Speak question first, then mic
            speakQuestionAndListen(prompt, lang);
          }
        }
      }
    });

    bridgeRef.current = bridge;

    return () => {
      if (speechTimeoutRef.current) {
        clearTimeout(speechTimeoutRef.current);
        speechTimeoutRef.current = null;
      }
      if (startListenTimerRef.current) {
        clearTimeout(startListenTimerRef.current);
        startListenTimerRef.current = null;
      }
      if (mobileFinalizeTimerRef.current) {
        clearTimeout(mobileFinalizeTimerRef.current);
        mobileFinalizeTimerRef.current = null;
      }
      bridge.destroy();
      sttRef.current?.stop();
      ttsRef.current?.stop();
    };
  }, [activeSessionId]);

  // Toggle microphone
  const toggleListening = () => {
    unlockAudio();

    if (isListeningRef.current) {
      if (accumulatedTextRef.current && accumulatedTextRef.current.trim()) {
        finalizeSpeechRef.current?.();
      } else {
        stopListening();
      }
      return;
    }

    if (modeRef.current === 'rapid') {
      startListening();
      return;
    }

    const prompt = desktopState?.question?.spokenPrompt || desktopState?.question?.displayPrompt;
    const turnKey = getTurnKey(desktopState);

    if (prompt && lastSpokenTurnKeyRef.current !== turnKey) {
      lastSpokenTurnKeyRef.current = turnKey;
      spokenFieldIdRef.current = turnKey;
      speakQuestionAndListen(prompt, language);
    } else {
      startListening();
    }
  };

  // Mode switcher action (Option 1 vs Option 2)
  const handleModeSwitch = (newMode) => {
    unlockAudio();
    setMode(newMode);
    modeRef.current = newMode;

    // Send command to desktop
    bridgeRef.current?.sendCommand('setMode', { mode: newMode });

    if (newMode === 'rapid') {
      if (speechTimeoutRef.current) {
        clearTimeout(speechTimeoutRef.current);
        speechTimeoutRef.current = null;
      }
      try {
        ttsRef.current?.stop();
      } catch { }
      isSpeakingPromptRef.current = false;
      setIsSpeakingPrompt(false);

      if (hasStartedRef.current) {
        startListening();
      }
    } else {
      const prompt =
        desktopState?.question?.spokenPrompt ||
        desktopState?.question?.displayPrompt ||
        pendingPromptRef.current?.prompt;
      if (prompt && hasStartedRef.current) {
        speakQuestionAndListen(prompt, languageRef.current);
      }
    }
  };

  // Language switcher action
  const handleLanguageSwitch = (newLang) => {
    unlockAudio();

    // 1. Immediately abort any active speech and speech timeouts to prevent overlap
    if (speechTimeoutRef.current) {
      clearTimeout(speechTimeoutRef.current);
      speechTimeoutRef.current = null;
    }
    if (startListenTimerRef.current) {
      clearTimeout(startListenTimerRef.current);
      startListenTimerRef.current = null;
    }
    try {
      ttsRef.current?.stop();
    } catch { }
    try {
      sttRef.current?.stop();
    } catch { }
    isSpeakingPromptRef.current = false;
    setIsSpeakingPrompt(false);
    isListeningRef.current = false;
    setIsListening(false);

    setLanguage(newLang);
    languageRef.current = newLang;
    userExplicitLanguageRef.current = true;

    // 2. Send command to desktop
    bridgeRef.current?.sendCommand('changeLanguage', { language: newLang });

    // 3. Instantly update question prompt locally on mobile so UI text updates immediately
    if (desktopState?.field) {
      try {
        const localNewQ = QuestionGenerator.generate(desktopState.field, newLang);
        setDesktopState((prev) => ({
          ...prev,
          language: newLang,
          question: localNewQ
        }));
        if (localNewQ.spokenPrompt && hasStartedRef.current) {
          const prompt = localNewQ.spokenPrompt;
          const currentField = desktopState.field;
          const fieldId = currentField.id || currentField.name || '';
          const step = desktopState.progress?.current ?? 1;
          const turnKey = `${step}_${fieldId}_${prompt}`;
          const fieldAndLangKey = `${step}_${fieldId}_${newLang}`;

          lastSpokenTurnKeyRef.current = turnKey;
          spokenFieldIdRef.current = turnKey;
          lastSpokenFieldAndLangRef.current = fieldAndLangKey;

          speakQuestionAndListen(prompt, newLang);
        }
      } catch (e) {
        console.warn('Local question generation fallback:', e);
      }
    }
  };

  // Start Voice Form button handler (phone screen user gesture)
  const handleStartVoiceForm = () => {
    setHasStarted(true);
    hasStartedRef.current = true;
    unlockAudio();

    // Trigger desktop engine to start if currently idle
    bridgeRef.current?.sendCommand('start');

    if (modeRef.current === 'rapid') {
      // Option 2 (Rapid Mode): Do NOT vocalize question! Start mic immediately!
      const turnKey = getTurnKey(desktopState) || '1_rapid';
      lastSpokenTurnKeyRef.current = turnKey;
      spokenFieldIdRef.current = turnKey;
      startListening();
      return;
    }

    // Immediately speak Question 1 (Option 1: Interview Mode)
    const prompt =
      desktopState?.question?.spokenPrompt ||
      desktopState?.question?.displayPrompt ||
      pendingPromptRef.current?.prompt;

    const turnKey = getTurnKey(desktopState) || (prompt ? `1_${prompt}` : '1_initial');
    lastSpokenTurnKeyRef.current = turnKey;
    spokenFieldIdRef.current = turnKey;

    if (prompt) {
      speakQuestionAndListen(prompt, languageRef.current);
    } else {
      setTimeout(() => {
        if (!isListeningRef.current && !isSpeakingPromptRef.current) {
          startListening();
        }
      }, 500);
    }
  };

  // Re-fill form from scratch
  const handleRefillForm = () => {
    unlockAudio();
    if (speechTimeoutRef.current) {
      clearTimeout(speechTimeoutRef.current);
      speechTimeoutRef.current = null;
    }
    if (startListenTimerRef.current) {
      clearTimeout(startListenTimerRef.current);
      startListenTimerRef.current = null;
    }
    if (mobileFinalizeTimerRef.current) {
      clearTimeout(mobileFinalizeTimerRef.current);
      mobileFinalizeTimerRef.current = null;
    }
    try { ttsRef.current?.stop(); } catch { }
    try { sttRef.current?.stop(); } catch { }
    isSpeakingPromptRef.current = false;
    setIsSpeakingPrompt(false);
    isListeningRef.current = false;
    setIsListening(false);

    lastSpokenTurnKeyRef.current = '';
    lastSpokenFieldAndLangRef.current = '';
    spokenFieldIdRef.current = '';
    pendingPromptRef.current = null;
    accumulatedTextRef.current = '';
    activeListeningFieldKeyRef.current = '';
    setTranscript({ interim: '', final: '' });
    setHasStarted(true);
    hasStartedRef.current = true;
    bridgeRef.current?.sendCommand('restart');
  };

  // Option chip tap handler
  const handleSelectOption = (opt) => {
    unlockAudio();
    const val = opt.value;
    const lbl = opt.label || opt.value;
    accumulatedTextRef.current = '';
    activeListeningFieldKeyRef.current = '';
    setTranscript({ interim: '', final: lbl });
    bridgeRef.current?.sendTranscript('', val);
  };

  const handleSkip = () => {
    unlockAudio();
    if (speechTimeoutRef.current) {
      clearTimeout(speechTimeoutRef.current);
      speechTimeoutRef.current = null;
    }
    if (startListenTimerRef.current) {
      clearTimeout(startListenTimerRef.current);
      startListenTimerRef.current = null;
    }
    if (mobileFinalizeTimerRef.current) {
      clearTimeout(mobileFinalizeTimerRef.current);
      mobileFinalizeTimerRef.current = null;
    }
    try { ttsRef.current?.stop(); } catch { }
    try { sttRef.current?.stop(); } catch { }
    isSpeakingPromptRef.current = false;
    setIsSpeakingPrompt(false);
    isListeningRef.current = false;
    setIsListening(false);

    lastSpokenTurnKeyRef.current = '';
    lastSpokenFieldAndLangRef.current = '';
    spokenFieldIdRef.current = '';
    accumulatedTextRef.current = '';
    activeListeningFieldKeyRef.current = '';
    setTranscript({ interim: '', final: '' });
    bridgeRef.current?.sendCommand('skip');
  };

  const handleNext = () => {
    unlockAudio();
    if (speechTimeoutRef.current) {
      clearTimeout(speechTimeoutRef.current);
      speechTimeoutRef.current = null;
    }
    if (startListenTimerRef.current) {
      clearTimeout(startListenTimerRef.current);
      startListenTimerRef.current = null;
    }
    if (mobileFinalizeTimerRef.current) {
      clearTimeout(mobileFinalizeTimerRef.current);
      mobileFinalizeTimerRef.current = null;
    }
    try { ttsRef.current?.stop(); } catch { }
    try { sttRef.current?.stop(); } catch { }
    isSpeakingPromptRef.current = false;
    setIsSpeakingPrompt(false);
    isListeningRef.current = false;
    setIsListening(false);

    lastSpokenTurnKeyRef.current = '';
    lastSpokenFieldAndLangRef.current = '';
    spokenFieldIdRef.current = '';
    accumulatedTextRef.current = '';
    activeListeningFieldKeyRef.current = '';
    setTranscript({ interim: '', final: '' });
    bridgeRef.current?.sendCommand('next');
  };

  const handlePrevious = () => {
    unlockAudio();
    if (speechTimeoutRef.current) {
      clearTimeout(speechTimeoutRef.current);
      speechTimeoutRef.current = null;
    }
    if (startListenTimerRef.current) {
      clearTimeout(startListenTimerRef.current);
      startListenTimerRef.current = null;
    }
    if (mobileFinalizeTimerRef.current) {
      clearTimeout(mobileFinalizeTimerRef.current);
      mobileFinalizeTimerRef.current = null;
    }
    try { ttsRef.current?.stop(); } catch { }
    try { sttRef.current?.stop(); } catch { }
    isSpeakingPromptRef.current = false;
    setIsSpeakingPrompt(false);
    isListeningRef.current = false;
    setIsListening(false);

    lastSpokenTurnKeyRef.current = '';
    lastSpokenFieldAndLangRef.current = '';
    spokenFieldIdRef.current = '';
    accumulatedTextRef.current = '';
    activeListeningFieldKeyRef.current = '';
    setTranscript({ interim: '', final: '' });
    bridgeRef.current?.sendCommand('previous');
  };

  const handleClear = () => {
    unlockAudio();
    accumulatedTextRef.current = '';
    bridgeRef.current?.sendCommand('clear');
    setTranscript({ interim: '', final: '' });
    if (modeRef.current === 'rapid') {
      startListening();
    }
  };

  const handleRepeat = () => {
    setAudioUnlocked(true);
    audioUnlockedRef.current = true;
    bridgeRef.current?.sendCommand('repeat');
    const prompt =
      desktopState?.question?.spokenPrompt ||
      desktopState?.question?.displayPrompt ||
      pendingPromptRef.current?.prompt;
    if (prompt) {
      speakQuestionAndListen(prompt, language);
    }
  };

  const handleManualSend = () => {
    const raw = (accumulatedTextRef.current || transcript.final || transcript.interim || '').trim();
    if (raw) {
      const corrected = AnswerProcessor.extractCorrection(raw, desktopState?.field);
      const isLongForm = isFieldLongForm(desktopStateRef.current?.field || desktopState?.field);
      let formatted = corrected;
      if (isLongForm) {
        formatted = SpeechFormatter.restorePunctuation(formatted, {
          isLongForm: true,
          language: languageRef.current
        });
      }
      formatted = SpeechFormatter.convertSpokenSlash(formatted);
      formatted = normalizeGenderDisplay(formatted, desktopStateRef.current?.field || desktopState?.field);

      accumulatedTextRef.current = '';
      activeListeningFieldKeyRef.current = '';
      setTranscript({ interim: '', final: formatted });
      isListeningRef.current = false;
      setIsListening(false);
      try { sttRef.current?.stop(); } catch { }
      bridgeRef.current?.sendTranscript('', formatted);
    }
  };

  // Tap-to-Edit handlers
  const handleStartEdit = () => {
    // Stop microphone so ambient noise doesn't interfere with keyboard editing
    stopListening();
    const current = transcript.final || transcript.interim || accumulatedTextRef.current || '';
    setEditText(current);
    setIsEditingTranscript(true);
  };

  const handleSaveEdit = () => {
    const trimmed = (editText || '').trim();
    setIsEditingTranscript(false);
    accumulatedTextRef.current = trimmed;
    setTranscript({ interim: '', final: trimmed });
    if (trimmed) {
      bridgeRef.current?.sendTranscript('', trimmed);
    }
  };

  const handleCancelEdit = () => {
    setIsEditingTranscript(false);
    setEditText('');
  };

  const displayedQuestion = desktopState?.field
    ? QuestionGenerator.generate(desktopState.field, language)
    : desktopState?.question;

  const currentPrompt =
    displayedQuestion?.displayPrompt ||
    displayedQuestion?.spokenPrompt ||
    pendingPromptRef.current?.prompt ||
    desktopState?.field?.rawLabel ||
    (paired
      ? (language === 'hi' ? 'सवाल लोड हो रहा है, कृपया प्रतीक्षा करें...' : 'Waiting for question, please wait...')
      : (language === 'hi' ? 'कंप्यूटर से कनेक्ट हो रहा है...' : 'Connecting to PC... Please wait...'));

  const rapidFieldTitle = (() => {
    const f = desktopState?.field;
    const candidates = [
      f?.label,
      f?.rawLabel,
      displayedQuestion?.displayPrompt,
      desktopState?.question?.displayPrompt,
      f?.placeholder,
      f?.name,
      f?.id
    ];
    for (const cand of candidates) {
      const cleaned = cleanLabelForPrompt(cand, '');
      if (cleaned && !isGenericLabel(cleaned)) {
        return cleaned;
      }
    }
    return currentPrompt;
  })();

  const isOptional = desktopState?.field?.required === false;
  const isFormComplete =
    Boolean(desktopState?.isComplete) ||
    desktopState?.engineState === 'CONFIRMING' ||
    desktopState?.engineState === 'COMPLETED';

  // Extract candidate options for active field if any
  const fieldOptions = Array.isArray(desktopState?.field?.options)
    ? desktopState.field.options.filter((opt) => opt.value !== '' && opt.label)
    : [];

  if (!activeSessionId) {
    return (
      <div className="uvf-mobile-wrapper" style={{ padding: '24px 16px', textAlign: 'center', minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
        <div style={{ maxWidth: '420px', width: '100%', background: '#ffffff', borderRadius: '24px', padding: '36px 20px', boxShadow: '0 10px 30px rgba(0,0,0,0.08)', border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: '56px', marginBottom: '16px' }}>📷</div>
          <h2 style={{ fontSize: '20px', fontWeight: 800, color: '#0f172a', margin: '0 0 10px' }}>
            QR Code Scan Karein
          </h2>
          <p style={{ fontSize: '14px', color: '#64748b', lineHeight: '1.6', margin: '0 0 20px' }}>
            Kripya apne computer screen par dikh rahe QR code ko apne phone camera ya Google Lens se scan karein taaki wireless mic connect ho sake.
          </p>
          <div style={{ background: '#f8fafc', padding: '12px 16px', borderRadius: '12px', fontSize: '13px', color: '#334155', border: '1px dashed #cbd5e1' }}>
            💡 Computer par form me <strong>"Use Mobile Mic"</strong> dabane par QR code dikhai deta hai.
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="uvf-mobile-wrapper">
      {/* Mobile Header Bar */}
      <header className="uvf-mobile-header">
        <div className="uvf-mobile-brand">
          <span className="uvf-mobile-logo">
            <ModernMicIcon size={20} color="#2563eb" />
          </span>
          <div>
            <h1 className="uvf-mobile-title">Universal Voice Form</h1>
            <span className="uvf-mobile-subtitle">Mobile Dictaphone Terminal</span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {wakeLockActive && (
            <span className="uvf-wake-badge" title="Screen will stay awake during voice form">
              Screen Awake
            </span>
          )}
          <div className={`uvf-mobile-status-pill ${paired ? 'connected' : 'connecting'}`}>
            <span className="uvf-dot"></span>
            <span>{paired ? 'Paired' : 'Connecting...'}</span>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="uvf-mobile-body">
        {/* Mode Switcher: Option 1 (बातचीत) vs Option 2 (तेज़ डिक्टेशन) */}
        {!isFormComplete && (
          <div
            className="uvf-mobile-mode-switcher"
            style={{
              display: 'flex',
              background: '#f1f5f9',
              padding: '4px',
              borderRadius: '14px',
              marginBottom: '16px',
              border: '1px solid #cbd5e1',
              gap: '4px'
            }}
          >
            <button
              type="button"
              onClick={() => handleModeSwitch('interview')}
              style={{
                flex: 1,
                padding: '10px 8px',
                borderRadius: '10px',
                border: 'none',
                fontWeight: 700,
                fontSize: '12px',
                cursor: 'pointer',
                background: mode === 'interview' ? '#ffffff' : 'transparent',
                color: mode === 'interview' ? '#2563eb' : '#64748b',
                boxShadow: mode === 'interview' ? '0 2px 6px rgba(0,0,0,0.08)' : 'none',
                transition: 'all 0.15s ease',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px'
              }}
            >
              <span>💬</span>
              <span>{language === 'hi' ? 'विकल्प 1: बातचीत' : 'Option 1: Conversation'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch('rapid')}
              style={{
                flex: 1,
                padding: '10px 8px',
                borderRadius: '10px',
                border: 'none',
                fontWeight: 700,
                fontSize: '12px',
                cursor: 'pointer',
                background: mode === 'rapid' ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' : 'transparent',
                color: mode === 'rapid' ? '#ffffff' : '#64748b',
                boxShadow: mode === 'rapid' ? '0 2px 6px rgba(16,185,129,0.25)' : 'none',
                transition: 'all 0.15s ease',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px'
              }}
            >
              <span>⚡</span>
              <span>{language === 'hi' ? 'विकल्प 2: तेज़ डिक्टेशन' : 'Option 2: Rapid Dictation'}</span>
            </button>
          </div>
        )}

        {/* Tap to Unlock Audio Banner (if autoplay is restricted) */}
        {!audioUnlocked && paired && !isFormComplete && hasStarted && (
          <div
            onClick={unlockAudio}
            role="button"
            tabIndex={0}
            style={{
              marginBottom: '16px',
              padding: '12px 16px',
              background: 'linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%)',
              border: '2px dashed #3b82f6',
              borderRadius: '14px',
              textAlign: 'center',
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(59, 130, 246, 0.15)'
            }}
          >
            <span style={{ fontSize: '18px', marginRight: '6px' }}>🔊</span>
            <strong style={{ color: '#1d4ed8', fontSize: '14px' }}>
              {language === 'hi'
                ? 'आवाज़ सुनने और बोलने के लिए यहाँ टैप करें'
                : 'Tap here to enable speaker and microphone'}
            </strong>
          </div>
        )}

        {isFormComplete ? (
          <section
            className="uvf-mobile-question-card"
            style={{
              textAlign: 'center',
              borderColor: '#22c55e',
              background: '#f0fdf4',
              padding: '36px 20px',
              borderRadius: '16px',
              boxShadow: '0 4px 12px rgba(34, 197, 94, 0.12)'
            }}
          >
            <span style={{ fontSize: '48px', display: 'block', marginBottom: '12px' }}>🎉</span>
            <h2
              className="uvf-mobile-prompt-text"
              style={{ color: '#15803d', margin: '0 0 10px', fontSize: '22px', fontWeight: 700 }}
            >
              {language === 'hi' ? 'फ़ॉर्म पूरा हो गया!' : 'Form Completed!'}
            </h2>
            <p
              className="uvf-mobile-subtext"
              style={{ color: '#166534', fontSize: '15px', lineHeight: '1.5', margin: 0 }}
            >
              {language === 'hi' ? (
                <>सभी प्रश्न सफलतापूर्वक भर दिए गए हैं। कृपया अपने कंप्यूटर स्क्रीन पर विवरण जांचें और <strong>सबमिट करें</strong>।</>
              ) : (
                <>All questions have been successfully filled. Please review details on your desktop and tap <strong>Submit Form</strong>.</>
              )}
            </p>

            <button
              type="button"
              onClick={handleRefillForm}
              className="uvf-mobile-action-btn secondary"
              style={{
                marginTop: '24px',
                background: '#ffffff',
                border: '2px solid #16a34a',
                color: '#15803d',
                padding: '12px 24px',
                borderRadius: '12px',
                fontSize: '15px',
                fontWeight: 700,
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 2px 6px rgba(0,0,0,0.08)'
              }}
            >
              <span>🔄</span>
              <span>{language === 'hi' ? 'फॉर्म दोबारा भरें' : 'Re-fill Form'}</span>
            </button>
          </section>
        ) : !hasStarted ? (
          <section
            className="uvf-mobile-question-card"
            style={{
              textAlign: 'center',
              padding: '36px 20px',
              borderRadius: '20px',
              boxShadow: mode === 'rapid' ? '0 8px 24px rgba(16, 185, 129, 0.15)' : '0 8px 24px rgba(37, 99, 235, 0.12)',
              border: mode === 'rapid' ? '1.5px solid #a7f3d0' : '1.5px solid #bfdbfe',
              background: mode === 'rapid' ? 'linear-gradient(180deg, #ffffff 0%, #f0fdf4 100%)' : 'linear-gradient(180deg, #ffffff 0%, #f0f7ff 100%)'
            }}
          >
            <div
              style={{
                width: '68px',
                height: '68px',
                margin: '0 auto 16px',
                borderRadius: '50%',
                background: mode === 'rapid' ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' : 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '32px',
                boxShadow: mode === 'rapid' ? '0 6px 16px rgba(16, 185, 129, 0.25)' : '0 6px 16px rgba(37, 99, 235, 0.25)'
              }}
            >
              {mode === 'rapid' ? '⚡' : '🎙️'}
            </div>

            <h2
              style={{
                fontSize: '22px',
                fontWeight: 800,
                color: '#0f172a',
                margin: '0 0 8px'
              }}
            >
              {mode === 'rapid'
                ? (language === 'hi' ? 'तेज़ डिक्टेशन तैयार है' : 'Rapid Dictation Ready')
                : (language === 'hi' ? 'वॉइस फॉर्म तैयार है' : 'Voice Form Ready')}
            </h2>

            <p
              style={{
                fontSize: '14px',
                color: '#475569',
                lineHeight: '1.5',
                margin: '0 0 24px'
              }}
            >
              {mode === 'rapid'
                ? (language === 'hi'
                  ? 'कंप्यूटर से कनेक्ट हो गया है। शुरू करें बटन दबाएं, स्क्रीन पर हाइलाइटेड फ़ील्ड देखकर सीधे बोलें — बिना सवाल पूछे तुरंत भरता जाएगा।'
                  : 'Connected to PC. Tap Start, then speak directly into mic as fields highlight on screen with zero audio wait.')
                : (language === 'hi'
                  ? 'कंप्यूटर से कनेक्ट हो गया है। नीचे दिए गए शुरू करें बटन पर टैप करें, सवाल पूछा जाएगा और माइक चालू हो जाएगा।'
                  : 'Connected to PC. Tap Start below to hear the question and speak your answer hands-free.')}
            </p>

            {/* Big Prominent Start Button */}
            <button
              type="button"
              onClick={handleStartVoiceForm}
              style={{
                width: '100%',
                padding: '16px 24px',
                borderRadius: '16px',
                border: 'none',
                background: mode === 'rapid'
                  ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                  : 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
                color: '#ffffff',
                fontSize: '18px',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '10px',
                boxShadow: mode === 'rapid'
                  ? '0 8px 20px rgba(16, 185, 129, 0.35)'
                  : '0 8px 20px rgba(37, 99, 235, 0.35)',
                transition: 'transform 0.15s ease, box-shadow 0.15s ease'
              }}
            >
              <span style={{ fontSize: '20px' }}>{mode === 'rapid' ? '⚡' : '▶'}</span>
              <span>
                {mode === 'rapid'
                  ? (language === 'hi' ? 'शुरू करें' : 'Start Rapid Dictation')
                  : (language === 'hi' ? 'शुरू करें' : 'Start Voice Form')}
              </span>
            </button>
          </section>
        ) : (
          <>
            {/* Rapid Mode Banner */}
            {mode === 'rapid' && (
              <div
                style={{
                  background: 'linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%)',
                  border: '1.5px solid #10b981',
                  borderRadius: '14px',
                  padding: '12px 14px',
                  marginBottom: '14px',
                  boxShadow: '0 4px 12px rgba(16, 185, 129, 0.12)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span style={{ fontSize: '11px', fontWeight: 800, color: '#047857', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    {language === 'hi' ? '⚡ तेज़ डिक्टेशन' : '⚡ Rapid Dictation'}
                  </span>
                  <span style={{ fontSize: '11px', background: '#059669', color: '#fff', padding: '2px 8px', borderRadius: '8px', fontWeight: 700 }}>
                    Fast Auto-Jump
                  </span>
                </div>
                <div style={{ fontSize: '12px', color: '#065f46' }}>
                  {language === 'hi'
                    ? 'सवाल नहीं बोला जाएगा। स्क्रीन पर नीले रंग से हाइलाइटेड फ़ील्ड देखकर सीधे बोलें!'
                    : 'Audio prompts disabled. Look at highlighted field on screen and speak directly!'}
                </div>
              </div>
            )}

            {/* Active Question Card */}
            <section
              className="uvf-mobile-question-card"
              style={mode === 'rapid' ? { borderColor: '#10b981', background: '#f0fdf4' } : {}}
            >
              {/* Multi-Tab Indicator Pill */}
              {desktopState?.tabs?.hasTabs && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    marginBottom: '10px',
                    padding: '4px 10px',
                    borderRadius: '8px',
                    background: 'rgba(59, 130, 246, 0.1)',
                    border: '1px solid rgba(59, 130, 246, 0.25)',
                    width: 'fit-content'
                  }}
                >
                  <span style={{ fontSize: '13px' }}>📑</span>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: '#2563eb' }}>
                    {language === 'hi'
                      ? `भाग ${desktopState.tabs.current} / ${desktopState.tabs.total}`
                      : `Part ${desktopState.tabs.current} of ${desktopState.tabs.total}`}
                    {desktopState.tabs.title ? ` : ${desktopState.tabs.title}` : ''}
                  </span>
                </div>
              )}

              <div className="uvf-mobile-card-meta">
                {desktopState?.progress && (
                  <span className="uvf-mobile-progress-badge" style={mode === 'rapid' ? { background: '#dcfce7', color: '#166534' } : {}}>
                    {language === 'hi' ? `फ़ील्ड ${desktopState.progress.current} / ${desktopState.progress.total}` : `Field ${desktopState.progress.current} of ${desktopState.progress.total}`}
                  </span>
                )}
                <span className={`uvf-mobile-req-badge ${isOptional ? 'optional' : 'required'}`}>
                  {isOptional ? (language === 'hi' ? 'वैकल्पिक' : 'Optional') : (language === 'hi' ? 'अनिवार्य' : 'Required')}
                </span>
              </div>

              <h2 className="uvf-mobile-prompt-text" style={mode === 'rapid' ? { color: '#064e3b' } : {}}>
                {mode === 'rapid'
                  ? `👉 ${rapidFieldTitle}`
                  : currentPrompt}
              </h2>

              {desktopState?.question?.subtext && mode !== 'rapid' && (
                <p className="uvf-mobile-subtext">{desktopState.question.subtext}</p>
              )}

              {/* Candidate Option Chips for Select / Dropdown fields */}
              {fieldOptions.length > 0 && (
                <div style={{ marginTop: '16px' }}>
                  <span style={{ fontSize: '12px', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: '8px' }}>
                    {language === 'hi' ? 'विकल्प चुनें (बोलें या टैप करें):' : 'Select Option (Speak or Tap):'}
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                    {fieldOptions.map((opt, idx) => (
                      <button
                        key={opt.value || idx}
                        type="button"
                        onClick={() => handleSelectOption(opt)}
                        style={{
                          background: '#ffffff',
                          border: mode === 'rapid' ? '1.5px solid #86efac' : '1.5px solid #cbd5e1',
                          borderRadius: '12px',
                          padding: '10px 14px',
                          fontSize: '14px',
                          fontWeight: 600,
                          color: '#0f172a',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '8px',
                          cursor: 'pointer',
                          boxShadow: '0 2px 4px rgba(0,0,0,0.04)',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        <span style={{ background: mode === 'rapid' ? '#10b981' : '#3b82f6', color: '#fff', borderRadius: '50%', width: '22px', height: '22px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '12px', fontWeight: 700 }}>
                          {idx + 1}
                        </span>
                        <span>{opt.label || opt.value}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Hear Question Aloud Button (Option 1 only) */}
              {mode !== 'rapid' && (
                <div style={{ marginTop: '14px' }}>
                  <button
                    type="button"
                    className="uvf-mobile-action-btn secondary"
                    style={{ fontSize: '13px', padding: '8px 14px', width: 'auto' }}
                    onClick={() => {
                      setAudioUnlocked(true);
                      audioUnlockedRef.current = true;
                      const prompt = desktopState?.question?.spokenPrompt || desktopState?.question?.displayPrompt;
                      if (prompt) speakQuestionAndListen(prompt, language);
                    }}
                  >
                    <span>{isSpeakingPrompt ? (language === 'hi' ? '🔊 बोल रहे हैं...' : '🔊 Speaking...') : (language === 'hi' ? '🔊 सवाल सुनें' : '🔊 Hear Question')}</span>
                  </button>
                </div>
              )}
            </section>

            {/* Live Transcript Feedback Box with Tap-to-Edit */}
            <section className="uvf-mobile-transcript-box">
              <div className="uvf-mobile-transcript-header">
                <span className="uvf-mobile-transcript-label">
                  {language === 'hi' ? 'सक्रिय आवाज़:' : 'Live Speech:'}
                </span>
                {!isEditingTranscript && (
                  <button
                    type="button"
                    className="uvf-mobile-tap-edit-btn"
                    onClick={handleStartEdit}
                    title={language === 'hi' ? 'कीबोर्ड से सुधारें' : 'Edit with keyboard'}
                  >
                    ✏️ {language === 'hi' ? 'सुधारें' : 'Edit'}
                  </button>
                )}
              </div>

              {isEditingTranscript ? (
                <div className="uvf-mobile-edit-container">
                  <textarea
                    className="uvf-mobile-edit-input"
                    value={editText}
                    onChange={(e) => setEditText(e.target.value)}
                    placeholder={language === 'hi' ? 'यहाँ टाइप करके सुधारें...' : 'Type to edit here...'}
                    autoFocus
                    rows={3}
                  />
                  <div className="uvf-mobile-edit-actions">
                    <button
                      type="button"
                      className="uvf-mobile-edit-save"
                      onClick={handleSaveEdit}
                    >
                      ✓ {language === 'hi' ? 'सहेजें' : 'Save'}
                    </button>
                    <button
                      type="button"
                      className="uvf-mobile-edit-cancel"
                      onClick={handleCancelEdit}
                    >
                      ✕ {language === 'hi' ? 'रद्द करें' : 'Cancel'}
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  className="uvf-mobile-transcript-content"
                  onClick={handleStartEdit}
                  title={language === 'hi' ? 'टैप करके सुधारें' : 'Tap to edit'}
                  style={{ cursor: 'pointer' }}
                >
                  {transcript.interim ? (
                    <span className="uvf-mobile-interim">{transcript.interim}</span>
                  ) : transcript.final ? (
                    <span className="uvf-mobile-final">{transcript.final}</span>
                  ) : (
                    <span className="uvf-mobile-placeholder">
                      {isListening
                        ? (mode === 'rapid'
                          ? (language === 'hi' ? 'सुन रहे हैं... फ़ील्ड का मान बोलें' : 'Listening... Speak field value')
                          : (language === 'hi' ? 'सुन रहे हैं... अपना उत्तर बोलें' : 'Listening... Speak your answer'))
                        : (language === 'hi' ? 'माइक दबाएं और उत्तर बोलें (या टैप करके लिखें)' : 'Tap mic and speak (or tap to type)')}
                    </span>
                  )}
                </div>
              )}
            </section>

            {/* Error Notice */}
            {micError && (
              <div className="uvf-mobile-error-notice">
                <span>⚠️ {micError}</span>
              </div>
            )}

            {/* Big Mic Button */}
            <div className="uvf-mobile-mic-center">
              <button
                type="button"
                className={`uvf-mobile-mic-btn ${isListening ? 'listening' : 'idle'}`}
                style={mode === 'rapid' && isListening ? { borderColor: '#10b981', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)' } : {}}
                onClick={toggleListening}
                aria-label={isListening ? 'Stop listening' : 'Start microphone'}
              >
                {isListening ? (
                  <div className="uvf-mobile-mic-waves">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                ) : (
                  <span className="uvf-mobile-mic-glyph">
                    {mode === 'rapid' ? (
                      <span style={{ fontSize: '24px', fontWeight: 800 }}>⚡</span>
                    ) : (
                      <ModernMicIcon size={34} color="#ffffff" />
                    )}
                  </span>
                )}
              </button>
              <span className="uvf-mobile-mic-hint">
                {isListening
                  ? (mode === 'rapid'
                    ? (language === 'hi' ? 'माइक चालू है... सीधे बोलें' : 'Mic active... Speak directly')
                    : (language === 'hi' ? 'सुन रहे हैं... बोलते ही भरा जाएगा' : 'Listening... Filling automatically'))
                  : (language === 'hi' ? 'माइक दबाएं और बोलें' : 'Tap Mic & Speak')}
              </span>
            </div>

            {/* Action Controls */}
            <div className="uvf-mobile-controls">
              <button
                type="button"
                className="uvf-mobile-action-btn secondary"
                onClick={handlePrevious}
                title={language === 'hi' ? "वॉयस ट्रिगर: 'वापस जाओ'" : "Voice trigger: 'Previous'"}
              >
                ⬅️ {language === 'hi' ? 'पिछला' : 'Previous'}
              </button>

              <button
                type="button"
                className="uvf-mobile-action-btn secondary"
                onClick={handleClear}
                title={language === 'hi' ? "वॉयस ट्रिगर: 'हटाओ'" : "Voice trigger: 'Clear'"}
              >
                🗑️ {language === 'hi' ? 'हटाएं' : 'Clear'}
              </button>

              {mode !== 'rapid' && (
                <button
                  type="button"
                  className="uvf-mobile-action-btn secondary"
                  onClick={handleRepeat}
                >
                  🔄 {language === 'hi' ? 'दोहराएं' : 'Repeat'}
                </button>
              )}

              <button
                type="button"
                className="uvf-mobile-action-btn secondary"
                onClick={handleSkip}
                title={language === 'hi' ? "वॉयस ट्रिगर: 'छोड़ो'" : "Voice trigger: 'Skip'"}
              >
                ⏭️ {language === 'hi' ? 'छोड़ें' : 'Skip'}
              </button>

              {(transcript.interim || transcript.final) && (
                <button
                  type="button"
                  className="uvf-mobile-action-btn primary"
                  onClick={handleManualSend}
                >
                  ✓ {language === 'hi' ? 'भेजें' : 'Send'}
                </button>
              )}
            </div>

            {/* Hands-Free Voice Control Tip */}
            <div style={{ marginTop: '12px', textAlign: 'center', fontSize: '11px', color: '#64748b' }}>
              {language === 'hi' ? (
                <>💡 बोलकर कंट्रोल करें: <strong>"वापस जाओ"</strong>, <strong>"हटाओ"</strong>, <strong>"छोड़ो"</strong>, <strong>"फॉर्म सेव करो"</strong></>
              ) : (
                <>💡 Hands-free voice controls: <strong>"Previous"</strong>, <strong>"Clear"</strong>, <strong>"Skip"</strong>, <strong>"Submit"</strong></>
              )}
            </div>
          </>
        )}

        {/* Floating Voice Command Feedback Toast */}
        {voiceCommandToast && (
          <div className="uvf-voice-command-toast" style={{ bottom: '20px', left: '50%', transform: 'translateX(-50%)', right: 'auto' }}>
            <span>⚡</span>
            <span>{voiceCommandToast.label}</span>
          </div>
        )}

        {/* Language Quick Switcher */}
        <div className="uvf-mobile-lang-row">
          <span>{language === 'hi' ? 'भाषा:' : 'Language:'}</span>
          {[
            { id: 'hi', label: 'हिंदी' },
            { id: 'en', label: 'English' }
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              className={`uvf-mobile-lang-chip ${language === item.id ? 'active' : ''}`}
              onClick={() => handleLanguageSwitch(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
      </main>
    </div>
  );
}
