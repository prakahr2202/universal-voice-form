import React, { useState, useEffect, useRef, useMemo } from 'react';
import { FormEngine, ENGINE_STATES } from '../engine/FormEngine.js';
import { FormFiller } from '../engine/FormFiller.js';
import { QuestionGenerator } from '../engine/QuestionGenerator.js';
import { VoiceInputButton } from './VoiceInputButton.jsx';
import { ProgressBar } from './ProgressBar.jsx';
import { QuestionDisplay } from './QuestionDisplay.jsx';
import { ReviewScreen } from './ReviewScreen.jsx';
import { RemoteMicModal } from './RemoteMicModal.jsx';
import { RemoteMicBridge } from '../remote/RemoteMicBridge.js';
import { SpeechFormatter } from '../speech/SpeechFormatter.js';
import './VoiceForm.css';

const normalizeGenderDisplay = (text, field) => {
  if (!text || typeof text !== 'string') return text;
  const isGender =
    field?.semanticType === 'GENDER' ||
    field?.name === 'biologicalSex' ||
    field?.id === 'biologicalSex' ||
    field?.options?.some((o) => /^(?:male|female|intersex)$/i.test(o.value || o.label));
  if (isGender) {
    if (/^\s*mail\s*$/i.test(text)) return 'Male';
    if (/^\s*femal\s*$/i.test(text)) return 'Female';
  }
  return text;
};

/**
 * VoiceForm (MOD-CMP-01)
 * Primary drop-in React overlay component for universal voice form filling.
 * Supports both PC desktop microphone and Wireless Mobile Phone Microphone via QR Code.
 */
export function VoiceForm({
  source,
  form,
  tabs,
  tabSelector,
  onTabChange,
  language = 'hinglish',
  theme = 'light',
  position = 'bottom-right',
  autoShowQrOnMic = true,
  showReviewScreen = false,
  customDictionary,
  onFieldFilled,
  onComplete,
  onError,
  onLanguageChange
}) {
  const resolvedSource = useMemo(() => {
    if (source) return source;
    if (form) {
      if (typeof form === 'string' || (typeof form === 'object' && form.nodeType)) {
        return { type: 'html', element: form };
      }
      return { type: 'json', schema: form };
    }
    return null;
  }, [source, form]);

  // Stable source key preventing engine destruction on parent state re-renders
  const sourceKey = useMemo(() => {
    if (!source && !form) return null;
    if (source) {
      const elemKey =
        typeof source.element === 'string'
          ? source.element
          : (source.element?.id || source.element?.tagName || 'elem');
      const schemaKey = source.schema?.formId || '';
      return `${source.type}:${elemKey}:${schemaKey}`;
    }
    return typeof form === 'string' ? form : (form.id || 'form');
  }, [
    source?.type,
    typeof source?.element === 'string' ? source?.element : source?.element?.id,
    source?.schema?.formId,
    form
  ]);

  const [engineState, setEngineState] = useState(ENGINE_STATES.IDLE);
  const [isOpen, setIsOpen] = useState(false);
  const [currentQuestionData, setCurrentQuestionData] = useState(null);
  const [transcript, setTranscript] = useState({ interim: '', final: '' });
  const [currentLanguage, setCurrentLanguage] = useState(language === 'auto' ? 'hinglish' : language);
  const currentLanguageRef = useRef(language === 'auto' ? 'hinglish' : language);
  currentLanguageRef.current = currentLanguage;
  const prevPropLangRef = useRef(language);
  const [formMode, setFormMode] = useState('interview'); // 'interview' (Option 1) | 'rapid' (Option 2)
  const [voiceCommandToast, setVoiceCommandToast] = useState(null);
  const voiceCommandTimerRef = useRef(null);
  const [answers, setAnswers] = useState({});
  const [fields, setFields] = useState([]);
  const [activeFieldIndex, setActiveFieldIndex] = useState(0);

  // Mobile Remote Microphone State
  const [sessionId, setSessionId] = useState(() => RemoteMicBridge.generateSessionId());
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [isRemotePaired, setIsRemotePaired] = useState(false);
  const [hasPromptedQr, setHasPromptedQr] = useState(false);

  const engineRef = useRef(null);
  const bridgeRef = useRef(null);
  const formModeRef = useRef('interview');
  formModeRef.current = formMode;
  const isRemotePairedRef = useRef(false);
  const isCardDismissedRef = useRef(false);
  const latestHandlersRef = useRef({});

  const handleModeChange = (newMode) => {
    setFormMode(newMode);
    formModeRef.current = newMode;
    if (engineRef.current) {
      engineRef.current.setMode(newMode);
    }
    const activeField = engineRef.current?.session?.getActiveField() || (engineRef.current?.session?.fields?.[0] || null);
    const qData = (activeField ? QuestionGenerator.generate(activeField, currentLanguage) : null) || currentQuestionData?.question;
    let safeField = null;
    if (activeField) {
      const { element, ...rest } = activeField;
      safeField = rest;
    }
    bridgeRef.current?.sendState({
      field: safeField,
      question: qData,
      progress: {
        current: (engineRef.current?.session?.currentFieldIndex || 0) + 1,
        total: engineRef.current?.session?.fields?.length || fields.length || 1
      },
      language: currentLanguage,
      mode: newMode,
      engineState: engineRef.current?.state || 'IDLE',
      isComplete: false
    });
  };

  const handleDisconnectMobile = () => {
    setIsRemotePaired(false);
    isRemotePairedRef.current = false;
    engineRef.current?.setRemotePaired?.(false);
    bridgeRef.current?.sendCommand('disconnectMobile');
    const newSid = RemoteMicBridge.generateSessionId();
    setSessionId(newSid);
  };

  // Initialize RemoteMicBridge
  useEffect(() => {
    const bridge = new RemoteMicBridge({
      sessionId,
      role: 'desktop',
      onTranscript: ({ interim, final }) => {
        if (
          engineRef.current?.state === ENGINE_STATES.CONFIRMING ||
          engineRef.current?.state === ENGINE_STATES.COMPLETED
        ) {
          return;
        }
        if (interim) {
          engineRef.current?.stopSpeaking();
          const activeField = engineRef.current?.session?.getActiveField();
          const slashInterim = SpeechFormatter.convertSpokenSlash(interim);
          setTranscript({ interim: normalizeGenderDisplay(slashInterim, activeField), final: '' });
          if (engineRef.current) {
            engineRef.current.processInterim(slashInterim);
          }
        }
        if (final) {
          engineRef.current?.stopSpeaking();
          const activeField = engineRef.current?.session?.getActiveField();
          const slashFinal = SpeechFormatter.convertSpokenSlash(final);
          setTranscript({ interim: '', final: normalizeGenderDisplay(slashFinal, activeField) });
          if (engineRef.current) {
            engineRef.current.processTranscript(slashFinal);
          }
        }
      },
      onStatusChange: ({ paired }) => {
        setIsRemotePaired(paired);
        isRemotePairedRef.current = paired;
        engineRef.current?.setRemotePaired?.(paired);
        if (paired) {
          // Auto close QR modal and hide question card overlay so user can watch the form fill!
          setIsQrModalOpen(false);
          setIsOpen(false);
          isCardDismissedRef.current = true;
          // Immediately silence desktop speech so desktop speakers do not clash with mobile!
          engineRef.current?.stopSpeaking();
        }
        if (paired && bridgeRef.current) {
          const activeField = engineRef.current?.session?.getActiveField() || (engineRef.current?.session?.fields?.[0] || null);
          const qData = (activeField ? QuestionGenerator.generate(activeField, currentLanguage) : null) || currentQuestionData?.question;
          let safeField = null;
          if (activeField) {
            const { element, ...rest } = activeField;
            safeField = rest;
          }
          bridgeRef.current.sendState({
            field: safeField,
            question: qData,
            progress: {
              current: (engineRef.current?.session?.currentFieldIndex || 0) + 1,
              total: engineRef.current?.session?.fields?.length || fields.length || 1
            },
            language: currentLanguage,
            mode: formModeRef.current,
            engineState: engineRef.current?.state || 'IDLE',
            isComplete: false
          });
        }
      },
      onCommand: ({ action, payload }) => {
        if (action === 'start') {
          if (engineRef.current) {
            if (engineRef.current.state === ENGINE_STATES.IDLE || engineRef.current.state === 'idle') {
              engineRef.current.start();
            }
            // Silence desktop audio so question is vocalized strictly on the phone speaker
            engineRef.current.stopSpeaking();
          }
        }
        if (action === 'skip') latestHandlersRef.current.handleSkip?.();
        if (action === 'next' || action === 'nextField') latestHandlersRef.current.handleNext?.();
        if (action === 'previous' || action === 'previousField' || action === 'back') {
          latestHandlersRef.current.handlePrevious?.();
        }
        if (action === 'nextTab') engineRef.current?._transitionToNextTab();
        if (action === 'previousTab') engineRef.current?._transitionToPreviousTab();
        if (action === 'repeat') latestHandlersRef.current.handleRepeat?.();
        if (action === 'restart' || action === 'refill') latestHandlersRef.current.handleReFill?.();
        if (action === 'clear' || action === 'clearField') {
          engineRef.current?.clearCurrentField();
        }
        if (action === 'stopSpeaking') {
          engineRef.current?.stopSpeaking();
        }
        if (action === 'setMode') {
          const newMode = payload?.mode || 'interview';
          setFormMode(newMode);
          formModeRef.current = newMode;
          if (engineRef.current) {
            engineRef.current.setMode(newMode);
          }
        }
        if (action === 'setLanguage' || action === 'changeLanguage') {
          const newLang = typeof payload === 'string' ? payload : (payload?.language || 'hi');
          latestHandlersRef.current.handleLanguageChange?.(newLang);
        }
      }
    });

    bridgeRef.current = bridge;

    return () => {
      bridge.destroy();
    };
  }, [sessionId]);

  // Sync state to mobile phone whenever current question/field updates
  useEffect(() => {
    if (bridgeRef.current) {
      const isComplete =
        engineState === ENGINE_STATES.CONFIRMING ||
        engineState === ENGINE_STATES.COMPLETED;

      if (isComplete) {
        bridgeRef.current.sendState({
          field: null,
          question: null,
          progress: { current: fields.length, total: fields.length },
          language: currentLanguage,
          mode: formMode,
          engineState,
          isComplete: true
        });
        return;
      }

      let safeField = null;
      if (currentQuestionData?.field) {
        const { element, ...rest } = currentQuestionData.field;
        safeField = rest;
      }

      bridgeRef.current.sendState({
        field: safeField,
        question: currentQuestionData?.question,
        progress: { current: activeFieldIndex + 1, total: fields.length },
        language: currentLanguage,
        mode: formMode,
        engineState,
        isComplete: false,
        tabs: engineRef.current?.tabManager?.getTabInfo() || null
      });
    }
  }, [currentQuestionData, activeFieldIndex, fields.length, currentLanguage, formMode, engineState, isRemotePaired]);

  // Theme resolution (light / dark / auto)
  const resolvedThemeClass = useMemo(() => {
    if (theme === 'dark') return 'uvf-theme-dark';
    if (theme === 'auto' && typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'uvf-theme-dark'
        : 'uvf-theme-light';
    }
    return 'uvf-theme-light';
  }, [theme]);

  // Position class
  const positionClass = `uvf-pos-${position}`;

  // Initialize FormEngine
  useEffect(() => {
    if (!resolvedSource) return;

    const engine = new FormEngine({
      form: resolvedSource?.element || form,
      container: resolvedSource?.element || form,
      tabs,
      tabSelector,
      onTabChange,
      language: currentLanguage,
      mode: formModeRef.current,
      isRemotePaired: isRemotePairedRef.current
    });
    engineRef.current = engine;

    engine.on('tabChanged', ({ tab, tabInfo }) => {
      if (engine.session?.fields) {
        setFields([...engine.session.fields]);
      }
      bridgeRef.current?.sendState({
        tabs: tabInfo,
        field: null,
        question: null,
        progress: {
          current: (engine.session?.currentFieldIndex || 0) + 1,
          total: engine.session?.fields?.length || 1
        },
        language: currentLanguageRef.current,
        engineState: 'SPEAKING',
        isComplete: false
      });
    });

    engine.on('stateChange', (newState) => {
      setEngineState(newState);
      if (newState === ENGINE_STATES.CONFIRMING) {
        setCurrentQuestionData(null);
        if (showReviewScreen) {
          setIsOpen(true);
        } else {
          setIsOpen(false);
          // Directly auto-confirm and finalize without popping up the review screen!
          setTimeout(() => {
            if (engineRef.current) {
              if (engineRef.current.session?.fields) {
                engineRef.current.session.fields.forEach((f) => {
                  if (f.element) {
                    f.element.classList.remove('uvf-active-field');
                  }
                });
              }
              engineRef.current.confirmAndFinalize();
            }
          }, 0);
        }
      } else if (newState === ENGINE_STATES.COMPLETED) {
        setCurrentQuestionData(null);
        setIsOpen(false);
      } else if (newState === ENGINE_STATES.SPEAKING || newState === ENGINE_STATES.LISTENING) {
        if (!isRemotePairedRef.current && !isCardDismissedRef.current) {
          setIsOpen(true);
        }
      }
    });

    engine.on('question', ({ field, question }) => {
      setCurrentQuestionData({ field, question });
      setTranscript({ interim: '', final: '' });
      if (engine.session) {
        setActiveFieldIndex(engine.session.currentFieldIndex);
      }
      // When mobile is paired, mute desktop audio immediately so desktop doesn't speak over phone!
      if (isRemotePairedRef.current) {
        engine.stopSpeaking();
      }
      let safeField = null;
      if (field) {
        const { element, ...rest } = field;
        safeField = rest;
      }
      bridgeRef.current?.sendState({
        field: safeField,
        question,
        progress: {
          current: (engine.session?.currentFieldIndex || 0) + 1,
          total: engine.session?.fields?.length || 1
        },
        language: currentLanguageRef.current,
        engineState: 'LISTENING',
        isComplete: false
      });
    });

    engine.on('transcript', (t) => {
      const activeField = engine.session?.getActiveField();
      setTranscript({
        interim: t.interim ? normalizeGenderDisplay(t.interim, activeField) : '',
        final: t.final ? normalizeGenderDisplay(t.final, activeField) : ''
      });
    });

    engine.on('voiceCommand', ({ command, text, label }) => {
      setVoiceCommandToast({ command, text, label });
      if (voiceCommandTimerRef.current) clearTimeout(voiceCommandTimerRef.current);
      voiceCommandTimerRef.current = setTimeout(() => {
        setVoiceCommandToast(null);
      }, 2500);
    });

    engine.on('fieldCleared', ({ field }) => {
      setAnswers((prev) => {
        const next = { ...prev };
        delete next[field.name || field.id];
        return next;
      });
      setTranscript({ interim: '', final: '' });
    });

    engine.on('fieldCompleted', ({ field, value }) => {
      setAnswers((prev) => ({
        ...prev,
        [field.name || field.id]: value
      }));
      onFieldFilled?.(field.id, value);
      if (field.name && field.name !== field.id) {
        onFieldFilled?.(field.name, value);
      }
    });

    engine.on('error', (err) => {
      onError?.(err);
    });

    engine.on('complete', (completedJson) => {
      onComplete?.(completedJson);
      setIsOpen(false);
    });

    try {
      const session = engine.initialize(resolvedSource, {
        language: currentLanguage,
        preserveOrder: true
      });
      setFields(session.fields);
      // Immediately prepare Question 1 so it is ready before user even speaks
      if (session.fields && session.fields.length > 0) {
        const firstField = session.fields[0];
        const firstQuestion = QuestionGenerator.generate(firstField, currentLanguage);
        setCurrentQuestionData({ field: firstField, question: firstQuestion });
      }
    } catch (err) {
      onError?.({ code: 'INITIALIZATION_FAILED', message: err.message });
    }

    return () => {
      engine.destroy();
    };
  }, [sourceKey]);

  // Language change handler
  const handleLanguageChange = (newLang) => {
    setCurrentLanguage(newLang);
    currentLanguageRef.current = newLang;
    if (engineRef.current) {
      engineRef.current.languageManager.setLanguage(newLang);
      const activeField = engineRef.current.session?.getActiveField() || (engineRef.current.session?.fields?.[0] || null);
      if (activeField) {
        const newQuestion = QuestionGenerator.generate(activeField, newLang);
        setCurrentQuestionData({ field: activeField, question: newQuestion });
        let safeField = null;
        if (activeField) {
          const { element, ...rest } = activeField;
          safeField = rest;
        }
        bridgeRef.current?.sendState({
          field: safeField,
          question: newQuestion,
          progress: {
            current: (engineRef.current.session?.currentFieldIndex || 0) + 1,
            total: engineRef.current.session?.fields?.length || fields.length || 1
          },
          language: newLang,
          engineState
        });
      } else {
        bridgeRef.current?.sendState({
          field: null,
          question: null,
          progress: { current: 1, total: fields.length || 1 },
          language: newLang,
          engineState
        });
      }
    } else {
      bridgeRef.current?.sendState({
        field: null,
        question: null,
        progress: { current: 1, total: fields.length || 1 },
        language: newLang,
        engineState: 'IDLE'
      });
    }
    onLanguageChange?.(newLang);
  };

  // Synchronize when parent prop `language` changes (e.g. user toggles CRA language in Header)
  useEffect(() => {
    if (language !== prevPropLangRef.current) {
      prevPropLangRef.current = language;
      const targetLang = language === 'auto' ? 'hinglish' : language;
      if (targetLang && targetLang !== currentLanguageRef.current) {
        handleLanguageChange(targetLang);
      }
    }
  }, [language]);

  // Trigger button click
  const handleToggle = () => {
    if (!engineRef.current) return;

    engineRef.current.stopSpeaking();

    if (!isOpen) {
      isCardDismissedRef.current = false;
      setIsOpen(true);
      if (autoShowQrOnMic && !isRemotePaired && !hasPromptedQr) {
        setIsQrModalOpen(true);
        setHasPromptedQr(true);
      }
      if (engineState === ENGINE_STATES.IDLE) {
        engineRef.current.start();
      } else if (engineState === ENGINE_STATES.PAUSED) {
        engineRef.current.resume();
      }
    } else {
      if (engineState === ENGINE_STATES.CONFIRMING) {
        setIsOpen(false);
      } else {
        isCardDismissedRef.current = true;
        setIsOpen(false);
      }
    }
  };

  const handleRepeat = () => {
    if (engineRef.current && currentQuestionData?.field) {
      engineRef.current._speakFieldQuestion(currentQuestionData.field);
    }
  };

  const handleSkip = () => {
    if (engineRef.current) {
      engineRef.current.skip();
    }
  };

  const handleNext = () => {
    if (engineRef.current) {
      engineRef.current.nextField();
    }
  };

  const handlePrevious = () => {
    if (engineRef.current) {
      engineRef.current.previousField();
    }
  };

  const handleManualSubmit = (val) => {
    if (engineRef.current && currentQuestionData?.field) {
      engineRef.current.manualInputFallback(currentQuestionData.field.id, val);
      engineRef.current.session.nextField();
      engineRef.current._runTurn();
    }
  };

  const handleConfirmReview = () => {
    if (engineRef.current) {
      if (engineRef.current.session?.fields) {
        engineRef.current.session.fields.forEach((f) => {
          const val = answers[f.name || f.id] || f.value;
          if (val !== undefined && val !== null && f.element) {
            FormFiller.fill(f.element, val, f);
            onFieldFilled?.(f.id, val);
            if (f.name && f.name !== f.id) {
              onFieldFilled?.(f.name, val);
            }
          }
        });
      }
      engineRef.current.confirmAndFinalize();
    }
  };

  const handleEditField = (fieldId, val) => {
    if (engineRef.current) {
      engineRef.current.manualInputFallback(fieldId, val);
      setAnswers({ ...engineRef.current.session.answers });
    }
  };

  const handleClearAll = () => {
    if (engineRef.current?.session) {
      engineRef.current.session.fields.forEach((f) => {
        f.value = null;
        f.status = 'pending';
        if (f.element) {
          f.element.value = '';
          f.element.dispatchEvent(new Event('input', { bubbles: true }));
          f.element.dispatchEvent(new Event('change', { bubbles: true }));
        }
      });
      engineRef.current.session.answers = {};
      engineRef.current.session.currentFieldIndex = 0;
      setAnswers({});
      setActiveFieldIndex(0);
      setTranscript({ interim: '', final: '' });
      engineRef.current.start();
    }
  };

  const handleReFill = () => {
    if (engineRef.current) {
      setAnswers({});
      setActiveFieldIndex(0);
      setTranscript({ interim: '', final: '' });
      if (isRemotePairedRef.current) {
        isCardDismissedRef.current = true;
        setIsOpen(false);
      } else {
        isCardDismissedRef.current = false;
        setIsOpen(true);
      }
      engineRef.current.restart();

      const activeField = engineRef.current.session?.getActiveField();
      if (activeField && (!engineRef.current.tabManager?.hasTabs || engineRef.current.tabManager.currentTabIndex === 0)) {
        const qData = QuestionGenerator.generate(activeField, currentLanguage);
        setCurrentQuestionData({ field: activeField, question: qData });
        let safeField = null;
        if (activeField) {
          const { element, ...rest } = activeField;
          safeField = rest;
        }
        bridgeRef.current?.sendState({
          field: safeField,
          question: qData,
          progress: { current: 1, total: engineRef.current.session?.fields?.length || fields.length || 1 },
          language: currentLanguage,
          engineState: 'LISTENING',
          isComplete: false,
          tabs: engineRef.current.tabManager?.getTabInfo() || null
        });
      }
    }
  };

  // Synchronize latest handlers for stable WebSocket callbacks
  useEffect(() => {
    latestHandlersRef.current = {
      handleSkip,
      handleNext,
      handlePrevious,
      handleRepeat,
      handleLanguageChange,
      handleReFill
    };
  });

  const isReviewMode = engineState === ENGINE_STATES.CONFIRMING;

  return (
    <div className={`uvf-container ${positionClass} ${resolvedThemeClass}`}>
      {/* Floating or Inline Mic Trigger Button */}
      <VoiceInputButton
        state={engineState}
        isRemotePaired={isRemotePaired}
        onOpenQrModal={() => setIsQrModalOpen(true)}
        onClick={handleToggle}
      />

      {/* Remote Microphone QR Code Pairing Modal */}
      <RemoteMicModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
        sessionId={sessionId}
        isPaired={isRemotePaired}
        onDisconnectMobile={handleDisconnectMobile}
        lastTranscript={transcript.final || transcript.interim}
      />

      {/* Interactive Modal Card */}
      {isOpen && (
        <div className="uvf-modal-overlay" role="presentation">
          <div className="uvf-card">
            {isReviewMode && showReviewScreen ? (
              <ReviewScreen
                fields={fields}
                answers={answers}
                onConfirm={handleConfirmReview}
                onEditField={handleEditField}
                onClearAll={handleClearAll}
                onReFill={handleReFill}
                onClose={() => setIsOpen(false)}
              />
            ) : isReviewMode ? null : (
              <>
                {/* Option 1 vs Option 2 Mode Switcher */}
                <div className="uvf-mode-switcher">
                  <button
                    type="button"
                    className={`uvf-mode-pill ${formMode === 'interview' ? 'active' : ''}`}
                    onClick={() => handleModeChange('interview')}
                    title="Option 1: सवाल बोलकर पूछेगा (Conversational Interview Mode)"
                  >
                    <span>💬 Option 1: बातचीत</span>
                  </button>
                  <button
                    type="button"
                    className={`uvf-mode-pill ${formMode === 'rapid' ? 'active' : ''}`}
                    onClick={() => handleModeChange('rapid')}
                    title="Option 2: बिना सवाल, सक्रिय फ़ील्ड हाइलाइट होकर सीधे डिक्टेशन (Rapid Dictation Mode)"
                  >
                    <span>⚡ Option 2: तेज़ डिक्टेशन</span>
                  </button>
                </div>

                {formMode === 'rapid' && (
                  <div className="uvf-rapid-banner">
                    <span style={{ fontSize: '15px' }}>⚡</span>
                    <span>द्रुत डिक्टेशन मोड: फ़ॉर्म पर सक्रिय फ़ील्ड हाइलाइट है — बिना सवाल सीधे बोलिए!</span>
                  </div>
                )}

                <ProgressBar
                  current={activeFieldIndex + 1}
                  total={fields.length}
                />

                <QuestionDisplay
                  question={currentQuestionData?.question?.displayPrompt || 'Analyzing form fields...'}
                  subtext={currentQuestionData?.question?.subtext || ''}
                  transcript={transcript}
                  language={currentLanguage}
                  isRequired={Boolean(currentQuestionData?.field?.required)}
                  isRemotePaired={isRemotePaired}
                  onOpenRemoteModal={() => setIsQrModalOpen(true)}
                  onLanguageChange={handleLanguageChange}
                  onRepeat={handleRepeat}
                  onSkip={handleSkip}
                  onManualSubmit={handleManualSubmit}
                  onClose={() => {
                    isCardDismissedRef.current = true;
                    setIsOpen(false);
                  }}
                />
              </>
            )}
          </div>
        </div>
      )}

      {/* Floating Voice Command Feedback Toast */}
      {voiceCommandToast && (
        <div className="uvf-voice-command-toast">
          <span>⚡</span>
          <span>{voiceCommandToast.label}</span>
        </div>
      )}
    </div>
  );
}

