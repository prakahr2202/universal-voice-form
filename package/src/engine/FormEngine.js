/**
 * FormEngine (MOD-ENG-04)
 * Central dialogue and conversational FSM orchestrator.
 * Implements the deterministic 11-state machine:
 * IDLE -> INITIALIZING -> ANALYZING_FORM -> QUESTION_LOOP (SPEAKING -> LISTENING -> PROCESSING -> FILLING_FIELD / RETRY_PROMPT) -> CONFIRMING -> COMPLETED
 */

import { FormDetector } from '../detection/FormDetector.js';
import { HTMLFormDetector } from '../detection/HTMLFormDetector.js';
import { FieldClassifier } from '../understanding/FieldClassifier.js';
import { QuestionGenerator } from './QuestionGenerator.js';
import { AnswerProcessor, CALENDAR_MONTHS } from './AnswerProcessor.js';
import { FieldValidator } from '../validation/FieldValidator.js';
import { FormFiller } from './FormFiller.js';
import { SpeechAdapter } from '../speech/SpeechAdapter.js';
import { TtsPhoneticNormalizer } from '../speech/TtsPhoneticNormalizer.js';
import { LanguageManager } from '../language/LanguageManager.js';
import { FormSession } from '../session/FormSession.js';
import { SYSTEM_MESSAGES } from '../language/translations.js';
import { SEMANTIC_TYPES } from '../understanding/FieldDictionary.js';
import { SpeechFormatter } from '../speech/SpeechFormatter.js';
import { VoiceCommandHandler, VOICE_COMMANDS } from './VoiceCommandHandler.js';
import { MultiTabManager } from './MultiTabManager.js';

export const ENGINE_STATES = Object.freeze({
  IDLE: 'IDLE',
  INITIALIZING: 'INITIALIZING',
  ANALYZING_FORM: 'ANALYZING_FORM',
  QUESTION_LOOP: 'QUESTION_LOOP',
  SPEAKING: 'SPEAKING',
  LISTENING: 'LISTENING',
  PROCESSING: 'PROCESSING',
  FILLING_FIELD: 'FILLING_FIELD',
  RETRY_PROMPT: 'RETRY_PROMPT',
  CONFIRMING: 'CONFIRMING',
  COMPLETED: 'COMPLETED',
  PAUSED: 'PAUSED',
  ERROR: 'ERROR'
});

const sanitizeString = (str) => {
  if (!str || typeof str !== 'string') return '';
  return str.replace(/[&<>"']/g, (match) => {
    const escape = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#x27;'
    };
    return escape[match];
  });
};

export class FormEngine {
  constructor(config = {}) {
    this.config = config;
    this.state = ENGINE_STATES.IDLE;
    this.session = null;
    this.languageManager = new LanguageManager(config.language || 'hinglish');
    this.speechAdapter = config.speechAdapter || new SpeechAdapter({
      lang: this.languageManager.getSpeechRecognitionLocale()
    });
    this.mode = config.mode || 'interview'; // 'interview' (Option 1) | 'rapid' (Option 2)
    this.isRemotePaired = Boolean(config.isRemotePaired);

    this._listeners = new Map();
    this._isPaused = false;
    this._activeUtterance = null;
    this._silenceTimer = null;
    this._silenceTimeoutMs = 10000; // 10-second user grace period before re-asking question
    this._turnTransitionTimer = null;
    const isTest = typeof process !== 'undefined' && process.env?.NODE_ENV === 'test';
    this._turnTransitionDelayMs = config.turnTransitionDelayMs !== undefined ? config.turnTransitionDelayMs : (isTest ? 0 : 300);
    this.tabManager = null;
    this._isTransitioningTab = false;
    this._hasStarted = false;
    this._pendingManualTabRefresh = false;
    this._isRefillSession = false;
    this._clearedTabIndicesOnRefill = new Set();
  }

  /**
   * Sets whether a remote microphone (Mobile smartphone) is actively paired.
   * When paired, desktop TTS and desktop microphone are muted/disabled so audio never overlaps.
   * @param {boolean} isPaired
   */
  setRemotePaired(isPaired) {
    this.isRemotePaired = Boolean(isPaired);
    if (this.isRemotePaired) {
      this.stopSpeaking();
      this._clearSilenceTimer();
      try {
        this.speechAdapter?.stop?.();
      } catch (e) { }
    }
  }

  /**
   * Clears any active turn transition timer.
   */
  _clearTurnTransitionTimer() {
    if (this._turnTransitionTimer) {
      clearTimeout(this._turnTransitionTimer);
      this._turnTransitionTimer = null;
    }
  }

  /**
   * Clears any active 10-second silence / re-ask timer.
   */
  _clearSilenceTimer() {
    if (this._silenceTimer) {
      clearTimeout(this._silenceTimer);
      this._silenceTimer = null;
    }
  }

  /**
   * Keeps idle silence wait clean without restarting STT or wiping existing text.
   * Disabled so silence pauses during dictation (especially paragraphs) never force a new input reset.
   * @param {object} field
   */
  _armSilenceTimer(field) {
    this._clearSilenceTimer();
  }

  /**
   * Immediately halts all ongoing TTS speech synthesis (background question vocalization).
   */
  stopSpeaking() {
    this._clearSilenceTimer();
    if (this.speechAdapter) {
      try {
        this.speechAdapter.stop();
      } catch (e) { }
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) { }
    }
  }

  /**
   * Switches dialogue mode between Option 1 ('interview') and Option 2 ('rapid').
   * - 'interview' (Option 1): Conversational question vocalization via TTS + auto-listen.
   * - 'rapid' (Option 2): Fast dictation mode. Active field is visually highlighted,
   *   spoken questions are skipped, and mic continuously captures input for rapid form filling.
   * @param {'interview' | 'rapid'} newMode
   */
  setMode(newMode) {
    if (newMode === 'rapid' || newMode === 'interview') {
      this.mode = newMode;
      this.emit('modeChange', newMode);
      if (newMode === 'rapid') {
        this.stopSpeaking();
        const activeField = this.session?.getActiveField();
        if (activeField && (this.state === ENGINE_STATES.SPEAKING || this.state === ENGINE_STATES.QUESTION_LOOP)) {
          this._startListening(activeField);
        }
      }
    }
  }

  /**
   * Event emitter registration.
   * @param {string} event
   * @param {Function} callback
   * @returns {() => void} Unsubscribe function
   */
  on(event, callback) {
    if (!this._listeners.has(event)) {
      this._listeners.set(event, new Set());
    }
    this._listeners.get(event).add(callback);
    return () => this.off(event, callback);
  }

  /**
   * Remove event listener.
   * @param {string} event
   * @param {Function} callback
   */
  off(event, callback) {
    if (this._listeners.has(event)) {
      this._listeners.get(event).delete(callback);
    }
  }

  /**
   * Emit internal event.
   * @param {string} event
   * @param {any} data
   */
  emit(event, data) {
    if (this._listeners.has(event)) {
      for (const listener of this._listeners.get(event)) {
        try {
          listener(data);
        } catch (err) {
          console.error(`Error in FormEngine listener for [${event}]:`, err);
        }
      }
    }
  }

  /**
   * Sets FSM state and emits stateChange event.
   * @param {string} newState
   */
  _setState(newState) {
    this.state = newState;
    if (this.session) {
      this.session.status = newState;
    }
    this.emit('stateChange', newState);
  }

  /**
   * Initializes FormEngine by inspecting source and compiling AST into FormSession.
   * @param {{ type: 'html' | 'json', element?: HTMLElement | string, schema?: object }} source
   * @param {object} [options={}]
   */
  initialize(rawSource, options = {}) {
    this._setState(ENGINE_STATES.INITIALIZING);

    let source = rawSource;
    if (typeof source === 'string' || (source && (source.nodeType === 1 || typeof source.querySelectorAll === 'function'))) {
      source = { type: 'html', element: source };
    }

    if (options.language) {
      this.languageManager.setLanguage(options.language);
    }

    this._setState(ENGINE_STATES.ANALYZING_FORM);

    let rawFields = [];
    let formId = 'voice_form';

    try {
      if (source.type === 'html') {
        const containerEl = typeof source.element === 'string'
          ? (typeof document !== 'undefined' ? document.querySelector(source.element) : null)
          : source.element;

        if (containerEl) {
          this.tabManager = new MultiTabManager(containerEl, {
            ...this.config,
            onManualTabClick: () => {
              if (!this._hasStarted) {
                this._pendingManualTabRefresh = true;
              }
            }
          });
        }

        const onlyVisible = Boolean(this.tabManager?.hasTabs || this.config.onlyVisible);
        if (containerEl && onlyVisible) {
          rawFields = HTMLFormDetector.detect(containerEl, { onlyVisible: true });
        } else {
          rawFields = FormDetector.detect(source);
        }

        if (typeof source.element === 'string') {
          formId = source.element.replace(/^#/, '');
        } else if (source.element && source.element.id) {
          formId = source.element.id;
        }
      } else if (source.type === 'json' && source.schema) {
        formId = source.schema.formId || 'json_form';
        rawFields = (source.schema.fields || []).map((f, idx) => ({
          ...f,
          rawLabel: f.label || f.name,
          type: f.type || 'text',
          tagName: f.type === 'select' ? 'select' : 'input'
        }));
      } else {
        throw new Error(`Unsupported source type: "${source?.type}"`);
      }

      if (!rawFields || rawFields.length === 0) {
        throw new Error('NO_FIELDS_DETECTED: Target source contains no detectable input fields.');
      }

      const consolidatedFields = this._prepareFields(rawFields);

      this.session = new FormSession({
        formId,
        sourceType: source.type,
        language: this.languageManager.getLanguage(),
        fields: consolidatedFields,
        preserveOrder: Boolean(options.preserveOrder)
      });

      this._hasStarted = false;
      this._pendingManualTabRefresh = false;
      this._setState(ENGINE_STATES.IDLE);
      return this.session;
    } catch (err) {
      this._setState(ENGINE_STATES.ERROR);
      this.emit('error', {
        code: 'INITIALIZATION_FAILED',
        message: err.message
      });
      throw err;
    }
  }

  _prepareFields(rawFields = []) {
    const classifiedFields = FieldClassifier.classifyAll(rawFields);

    // Safety consolidation: Ensure duplicate radio & checkbox fields with the same name are merged into a single field
    const consolidatedFields = [];
    const seenRadioNames = new Set();
    const seenCheckboxNames = new Set();

    for (const field of classifiedFields) {
      const isRadio =
        field.inputType === 'radio' ||
        field.type === 'radio' ||
        field.element?.type === 'radio';

      if (isRadio && field.name) {
        if (seenRadioNames.has(field.name)) continue;
        seenRadioNames.add(field.name);
      }

      const isCheckbox =
        field.inputType === 'checkbox' ||
        field.type === 'checkbox' ||
        field.element?.type === 'checkbox' ||
        field.type === 'checkbox-group';

      if (isCheckbox && field.name) {
        const sameNameCheckboxes = rawFields.filter(
          (rf) => (rf.type === 'checkbox' || rf.element?.type === 'checkbox') && rf.name === field.name
        );
        if (sameNameCheckboxes.length > 1) {
          if (seenCheckboxNames.has(field.name)) continue;
          seenCheckboxNames.add(field.name);
          field.type = 'checkbox-group';
          field.semanticType = SEMANTIC_TYPES.MULTI_SELECT_TAGS;
          field.options = sameNameCheckboxes.map((c) => {
            const cVal = c.element?.value || c.value || '';
            const cLabel = c.rawLabel || cVal;
            return { label: cLabel, value: cVal };
          });
          const groupContainer = field.element?.closest('.form-group, fieldset, .form-row, .field, [role="group"]') || field.element?.parentElement?.parentElement;
          if (groupContainer) {
            const labelEl = groupContainer.querySelector('.form-label, legend, label:not(.checkbox-card):not(.checkbox-label):not(.checkbox-item)');
            if (labelEl && labelEl.textContent) {
              field.rawLabel = labelEl.textContent.trim();
            }
          }
        }
      }

      consolidatedFields.push(field);
    }

    for (const field of consolidatedFields) {
      field._initialDomValue = field.element ? field.element.value : null;
    }

    return consolidatedFields;
  }

  /**
   * Starts the conversational form-filling loop.
   */
  start() {
    if (!this.session) {
      this.emit('error', {
        code: 'NOT_INITIALIZED',
        message: 'FormEngine must be initialized before calling start().'
      });
      return;
    }

    if (this._pendingManualTabRefresh && this.tabManager?.hasTabs) {
      this._pendingManualTabRefresh = false;
      const targetContainer = this.tabManager.getActivePanel(this.config.form) || this.config.form;
      if (targetContainer) {
        try {
          const visibleRaw = HTMLFormDetector.detect(targetContainer, { onlyVisible: true });
          if (visibleRaw.length > 0) {
            const prepared = this._prepareFields(visibleRaw);
            this.session = new FormSession({
              formId: this.session.formId,
              sourceType: this.session.sourceType,
              language: this.languageManager.getLanguage(),
              fields: prepared,
              preserveOrder: this.session.preserveOrder
            });
          }
        } catch (e) { }
      }
    }

    this._hasStarted = true;
    this._isPaused = false;
    this._setState(ENGINE_STATES.QUESTION_LOOP);
    this._runTurn();
  }

  /**
   * Retrieves the next pending field respecting preserveOrder.
   * @returns {object | null}
   */
  _getNextPending() {
    if (!this.session) return null;
    return this.session.preserveOrder
      ? this.session.fields.find((f) => f.status !== 'completed' && f.status !== 'skipped')
      : QuestionGenerator.getNextPendingField(this.session.fields || []);
  }

  /**
   * Executes a single turn of the dialogue cycle.
   */
  _runTurn() {
    if (this._isPaused) return;

    const nextPending = this._getNextPending();
    if (!nextPending) {
      if (this.tabManager && this.tabManager.hasNextTab()) {
        this._transitionToNextTab();
        return;
      }
      this._enterConfirmation();
      return;
    }

    // Auto-advance if DOM element was dynamically populated by dynamic form calculations (e.g. Age computed from DOB)
    const isAutoCalculatedField =
      Boolean(nextPending.element?.readOnly || nextPending.element?.disabled) ||
      (nextPending.semanticType === SEMANTIC_TYPES.AGE && Boolean(this.session?.answers && (this.session.answers.dob || this.session.answers.date_of_birth))) ||
      (nextPending.semanticType === SEMANTIC_TYPES.BMI && Boolean(this.session?.answers && (this.session.answers.heightCm || this.session.answers.height)));

    if (isAutoCalculatedField && nextPending.element && typeof nextPending.element.value === 'string') {
      const domVal = nextPending.element.value.trim();
      const initialDomVal = (nextPending._initialDomValue || '').trim();
      const isUnvisited = nextPending.value === null || nextPending.value === undefined || nextPending.value === '';
      if (domVal !== '' && domVal !== initialDomVal && isUnvisited) {
        const validation = FieldValidator.validate(domVal, nextPending.validationRules || {}, nextPending);
        if (validation.isValid) {
          nextPending.value = domVal;
          nextPending.status = 'completed';
          this.session.answers[nextPending.name || nextPending.id] = domVal;
          if (nextPending.element.classList) {
            nextPending.element.classList.remove('uvf-active-field');
          }
          if (typeof nextPending.element.blur === 'function') {
            nextPending.element.blur();
          }
          this.emit('fieldCompleted', { field: nextPending, value: domVal });
          return this._runTurn();
        }
      }
    }

    this.session.setActiveField(nextPending);
    this._speakFieldQuestion(nextPending);
  }

  /**
   * Vocalizes question prompt for target field via TTS.
   * Supports multi-step date questions (Day in num -> Month in num -> Year in num).
   * @param {object} field
   */
  _speakFieldQuestion(field) {
    if (this._isPaused) return;

    this._clearSilenceTimer();
    this._setState(ENGINE_STATES.SPEAKING);

    // Dynamically refresh select options from live DOM (critical for dependent / cascading selects)
    if (field.element && field.element.tagName === 'SELECT') {
      const liveOptions = Array.from(field.element.querySelectorAll('option'))
        .map((opt) => ({
          label: (opt.textContent || opt.value || '').trim(),
          value: opt.value
        }))
        .filter((o) => o.value !== '');
      if (liveOptions.length > 0) {
        field.options = liveOptions;
      }
    }

    // Highlight and focus target element in DOM
    if (typeof document !== 'undefined') {
      try {
        // Blur active element so previous inputs (e.g. Age) lose their native focus ring
        if (document.activeElement && typeof document.activeElement.blur === 'function') {
          document.activeElement.blur();
        }
        document.querySelectorAll('input:focus, select:focus, textarea:focus').forEach((el) => {
          try { el.blur(); } catch (e) { }
        });
        document.querySelectorAll('.uvf-active-field').forEach((el) => {
          el.classList.remove('uvf-active-field');
        });
      } catch (e) { }
    }

    if (field.element) {
      try {
        const isRadioOrCheckbox =
          field.type === 'radio' ||
          field.type === 'checkbox' ||
          field.inputType === 'radio' ||
          field.inputType === 'checkbox' ||
          field.element.type === 'radio' ||
          field.element.type === 'checkbox';

        const targetHighlight = isRadioOrCheckbox
          ? (field.element.closest('.radio-pill-group, .radio-card-grid, .radio-group, .checkbox-grid, fieldset, .form-group') || field.element)
          : field.element;

        if (typeof field.element.focus === 'function' && !isRadioOrCheckbox) {
          field.element.focus();
        }

        if (targetHighlight && typeof targetHighlight.scrollIntoView === 'function') {
          targetHighlight.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }

        if (targetHighlight && targetHighlight.classList) {
          targetHighlight.classList.add('uvf-active-field');
        }
      } catch (e) {
        // Ignore in headless DOM
      }
    }

    const lang = this.languageManager.getLanguage();

    const isDateField =
      field.semanticType === SEMANTIC_TYPES.DATE_OF_BIRTH ||
      field.inputType === 'date';

    let questionData;
    if (isDateField) {
      if (!field._dateState) {
        field._dateState = { step: 'day', day: null, month: null, year: null };
      }
      questionData = QuestionGenerator.generateDateStepPrompt(
        field,
        field._dateState.step,
        lang,
        field._dateState
      );
    } else {
      questionData = QuestionGenerator.generate(field, lang);
    }

    this.emit('question', {
      field,
      question: questionData
    });

    // When Mobile Phone (Remote Mic) is paired, Mobile Phone handles both TTS vocalization & STT.
    // Desktop must remain 100% silent and never play audio or run timers that clash with phone!
    if (this.isRemotePaired) {
      this._clearSilenceTimer();
      this._setState(ENGINE_STATES.LISTENING);
      return;
    }

    // Option 2 (Rapid Dictation Mode): Skip spoken prompt, start listening immediately for speed
    if (this.mode === 'rapid') {
      this._startListening(field);
      return;
    }

    // Option 1 (Interview Mode): Vocalize prompt aloud via TTS in matching field language
    const promptLocale =
      questionData.speechLocale ||
      TtsPhoneticNormalizer.detectSpeechLocale(questionData.spokenPrompt, lang);

    this.speechAdapter.speak(questionData.spokenPrompt, {
      lang: promptLocale,
      onEnd: () => {
        if (!this._isPaused && this.state === ENGINE_STATES.SPEAKING) {
          this._startListening(field);
        }
      },
      onError: (err) => {
        // Fallback directly to listening if TTS encounters issue
        if (!this._isPaused && this.state === ENGINE_STATES.SPEAKING) {
          this._startListening(field);
        }
      }
    });
  }

  /**
   * Activates microphone via STT to capture user answer.
   * Uses continuous listening with generous paragraph pause retention
   * so brief silences never erase previously dictated text.
   * @param {object} field
   */
  _startListening(field) {
    if (this._isPaused) return;

    // Strict guard: cancel any running TTS so mic starts in 100% silence
    this.stopSpeaking();

    this._setState(ENGINE_STATES.LISTENING);

    // If remote mic is paired, desktop mic must NOT be activated
    if (this.isRemotePaired) {
      this._clearSilenceTimer();
      return;
    }

    this._clearSilenceTimer();

    const fieldTag = (field?.element?.tagName || field?.tagName || '').toLowerCase();
    const fieldType = (field?.type || field?.inputType || '').toLowerCase();
    const fieldHintStr = `${field?.id || ''} ${field?.name || ''} ${field?.rawLabel || ''} ${field?.placeholder || ''}`;
    const isLongField =
      fieldTag === 'textarea' ||
      fieldType === 'textarea' ||
      field?.semanticType === SEMANTIC_TYPES.FREEFORM_NOTES ||
      field?.element?.getAttribute?.('contenteditable') === 'true' ||
      (fieldTag !== 'input' &&
        fieldTag !== 'select' &&
        /(?:complaint|incident|narrative|statement|remark|summary|notes|description|freeform|modus)/i.test(fieldHintStr));
    const isTestEnv = typeof process !== 'undefined' && process.env?.NODE_ENV === 'test';

    let activeTurnTranscript = typeof field?._turnSpokenText === 'string' ? field._turnSpokenText : '';
    let turnDebounceTimer = null;

    const commitTurn = (text) => {
      if (this._isPaused || this.state !== ENGINE_STATES.LISTENING) return;
      if (turnDebounceTimer) {
        clearTimeout(turnDebounceTimer);
        turnDebounceTimer = null;
      }
      this._clearSilenceTimer();
      const clean = sanitizeString(text || activeTurnTranscript).trim();
      if (clean) {
        if (field) delete field._turnSpokenText;
        this.emit('transcript', {
          interim: '',
          final: clean
        });
        // Stop listening before processing/speaking next question
        try {
          this.speechAdapter.stop();
        } catch (e) { }
        this.processTranscript(clean, field);
      }
    };

    this.speechAdapter.listen({
      lang: this.languageManager.getSpeechRecognitionLocale(),
      continuous: true,
      autoRestart: isLongField,
      initialText: activeTurnTranscript,
      interimResults: true,
      isLongForm: isLongField,
      onStart: () => {
        // Guarantee no background audio while mic is open
        this.stopSpeaking();
      },
      onInterimResult: (interim) => {
        // User is actively speaking: clear idle timer
        this._clearSilenceTimer();
        activeTurnTranscript = interim;
        if (field) field._turnSpokenText = interim;
        this.processInterim(interim, field);

        const hasMultiWords = interim.trim().split(/\s+/).length >= 4;
        const silenceTimeout = isLongField ? 8000 : (hasMultiWords ? 3500 : 2200);

        // Fallback endpoint timer: if browser doesn't send final, commit after silence
        if (turnDebounceTimer) clearTimeout(turnDebounceTimer);
        turnDebounceTimer = setTimeout(() => {
          commitTurn(activeTurnTranscript);
        }, silenceTimeout);
      },
      onFinalResult: (final) => {
        this._clearSilenceTimer();
        activeTurnTranscript = final;
        if (field) field._turnSpokenText = final;

        // For live browser paragraph dictation, keep listening through brief pauses so multi-sentence paragraphs aren't cut off
        if (isLongField && !isTestEnv) {
          this.processInterim(final, field);
          if (turnDebounceTimer) clearTimeout(turnDebounceTimer);
          turnDebounceTimer = setTimeout(() => {
            commitTurn(activeTurnTranscript);
          }, 8000);
          return;
        }

        if (turnDebounceTimer) {
          clearTimeout(turnDebounceTimer);
          turnDebounceTimer = null;
        }
        commitTurn(final);
      },
      onError: (err) => {
        // Ignore NO_SPEECH_DETECTED during active listening window
        if (err.code !== 'NO_SPEECH_DETECTED') {
          this.emit('error', err);
        }
      }
    });
  }

  /**
   * Live streams interim transcript directly into the target form input in real-time.
   * Formats on the fly with smart punctuation, smart numbers, email normalization, or digits.
   * @param {string} rawInterim
   * @param {object} [targetField]
   */
  processInterim(rawInterim, targetField) {
    if (this._isPaused) return;
    if (this.state === ENGINE_STATES.CONFIRMING || this.state === ENGINE_STATES.COMPLETED) {
      return;
    }

    const field = targetField || this.session?.getActiveField();
    if (!field || !rawInterim) return;

    const cleanInterim = sanitizeString(rawInterim);

    this.emit('transcript', {
      interim: cleanInterim,
      final: ''
    });

    if (field.element && cleanInterim) {
      try {
        const tagName = field.element.tagName ? field.element.tagName.toLowerCase() : '';
        const inputType = field.element.type ? field.element.type.toLowerCase() : '';

        if (
          tagName === 'textarea' ||
          (tagName === 'input' && ['text', 'search', 'tel', 'email', 'url', 'date', ''].includes(inputType))
        ) {
          let preview = cleanInterim;
          if (field.semanticType === SEMANTIC_TYPES.EMAIL_ADDRESS || inputType === 'email') {
            preview = AnswerProcessor.normalizeEmail(cleanInterim);
          } else if (field.semanticType === SEMANTIC_TYPES.PHONE_MOBILE || inputType === 'tel') {
            preview = AnswerProcessor.spokenToDigits(cleanInterim).replace(/\D/g, '');
          } else if (field.semanticType === SEMANTIC_TYPES.DATE_OF_BIRTH || inputType === 'date') {
            const parsed = AnswerProcessor.normalizeDate(cleanInterim);
            if (parsed) preview = parsed;
          } else {
            const isLong =
              tagName === 'textarea' ||
              inputType === 'textarea' ||
              field?.type === 'textarea' ||
              field?.semanticType === SEMANTIC_TYPES.FREEFORM_NOTES ||
              field.element.getAttribute?.('contenteditable') === 'true';
            preview = SpeechFormatter.format(cleanInterim, {
              autoPunctuation: isLong,
              smartNumbers: true,
              isLongForm: isLong,
              language: this.languageManager.getLanguage()
            });
          }
          try {
            FormFiller.setInputValue(field.element, preview);
          } catch {
            field.element.value = preview;
            field.element.dispatchEvent(new Event('input', { bubbles: true }));
          }
        }
      } catch (e) {
        // Ignore in headless test DOM
      }
    }
  }

  /**
   * Normalizes raw spoken transcript and validates against constraints.
   * Handles multi-step Date sub-dialogue (Day -> Month -> Year) and full-date shortcuts.
   * @param {string} rawTranscript
   * @param {object} [targetField]
   */
  processTranscript(rawTranscript, targetField) {
    if (this._isPaused) return;
    if (this.state === ENGINE_STATES.CONFIRMING || this.state === ENGINE_STATES.COMPLETED) {
      const voiceCommand = VoiceCommandHandler.detectCommand(rawTranscript);
      if (voiceCommand === VOICE_COMMANDS.SUBMIT) {
        this.confirmAndFinalize();
      }
      return;
    }

    const field = targetField || this.session.getActiveField();
    if (!field) return;

    // Check for hands-free voice navigation and correction commands
    const voiceCommand = VoiceCommandHandler.detectCommand(rawTranscript);
    if (voiceCommand) {
      this._executeVoiceCommand(voiceCommand, field, rawTranscript);
      return;
    }

    // Verbal skip command for optional fields
    if (field.required === false && AnswerProcessor.isSkipCommand(rawTranscript, field)) {
      if (field._dateState) delete field._dateState;
      if (field.element && field.element.classList) {
        field.element.classList.remove('uvf-active-field');
      }
      this.session.setFieldSkipped(field);
      this.session.nextField();

      const nextPending = this._getNextPending();
      if (!nextPending) {
        if (this.tabManager && this.tabManager.hasNextTab()) {
          this._transitionToNextTab();
          return;
        }
        this._clearSilenceTimer();
        this._clearTurnTransitionTimer();
        this.stopSpeaking();
        this._enterConfirmation();
        return;
      }

      this._setState(ENGINE_STATES.QUESTION_LOOP);
      this._runTurn();
      return;
    }

    const isDateField =
      field.semanticType === SEMANTIC_TYPES.DATE_OF_BIRTH ||
      field.inputType === 'date';

    if (isDateField && field._dateState) {
      // 1. Universal One-Shot: if user spoke complete date in any EN/HI format, finalize immediately
      const fullDate = AnswerProcessor.normalizeDate(rawTranscript);
      if (/^\d{4}-\d{2}-\d{2}$/.test(fullDate)) {
        const validation = FieldValidator.validate(fullDate, field.validationRules, field);
        if (validation.isValid) {
          delete field._dateState;
          this._finalizeField(field, fullDate);
          return;
        }
      }

      // 2. Multi-component intelligent extraction:
      // Capture any date components (day, month, year) present in this single utterance
      const hasNamedMonth = Object.keys(CALENDAR_MONTHS).some((m) => new RegExp(`\\b${m}\\b`, 'i').test(rawTranscript));
      const hasFourDigitYear = /\b(19\d{2}|20\d{2})\b/.test(rawTranscript);
      const digitCount = (rawTranscript.match(/\b\d+\b/g) || []).length;

      let extractedDay = null;
      let extractedMonth = null;
      let extractedYear = null;

      if (field._dateState.step === 'day') {
        extractedDay = AnswerProcessor.extractDateComponent(rawTranscript, 'day');
        if (hasNamedMonth || digitCount >= 2) {
          extractedMonth = AnswerProcessor.extractDateComponent(rawTranscript, 'month');
        }
        if (hasFourDigitYear || digitCount >= 3) {
          extractedYear = AnswerProcessor.extractDateComponent(rawTranscript, 'year');
        }
      } else if (field._dateState.step === 'month') {
        extractedMonth = AnswerProcessor.extractDateComponent(rawTranscript, 'month');
        if (digitCount >= 2 || (hasNamedMonth && digitCount >= 1)) {
          extractedDay = AnswerProcessor.extractDateComponent(rawTranscript, 'day');
        }
        if (hasFourDigitYear || digitCount >= 2) {
          extractedYear = AnswerProcessor.extractDateComponent(rawTranscript, 'year');
        }
      } else if (field._dateState.step === 'year') {
        extractedYear = AnswerProcessor.extractDateComponent(rawTranscript, 'year');
        if (hasNamedMonth) {
          extractedMonth = AnswerProcessor.extractDateComponent(rawTranscript, 'month');
        }
        if (digitCount >= 2) {
          extractedDay = AnswerProcessor.extractDateComponent(rawTranscript, 'day');
        }
      }

      if (extractedDay) field._dateState.day = extractedDay;
      if (extractedMonth) field._dateState.month = extractedMonth;
      if (extractedYear) field._dateState.year = extractedYear;

      // If all three components are now present, finalize immediately!
      if (field._dateState.day && field._dateState.month && field._dateState.year) {
        const assembledDate = `${field._dateState.year}-${field._dateState.month}-${field._dateState.day}`;
        const validation = FieldValidator.validate(assembledDate, field.validationRules, field);
        if (validation.isValid) {
          delete field._dateState;
          this._finalizeField(field, assembledDate);
          return;
        }
      }

      // If day and month are present, but year is missing (e.g. user said "22 sep" or "22 august"):
      if (field._dateState.day && field._dateState.month && !field._dateState.year) {
        field._dateState.step = 'year';
        this._setState(ENGINE_STATES.QUESTION_LOOP);
        this._speakFieldQuestion(field);
        return;
      }

      // If month and year are present, but day is missing:
      if (field._dateState.month && field._dateState.year && !field._dateState.day) {
        field._dateState.step = 'day';
        this._setState(ENGINE_STATES.QUESTION_LOOP);
        this._speakFieldQuestion(field);
        return;
      }

      // If day and year are present, but month is missing:
      if (field._dateState.day && field._dateState.year && !field._dateState.month) {
        field._dateState.step = 'month';
        this._setState(ENGINE_STATES.QUESTION_LOOP);
        this._speakFieldQuestion(field);
        return;
      }

      // Advance to whichever component is still pending:
      if (!field._dateState.day) {
        field._dateState.step = 'day';
        this._setState(ENGINE_STATES.QUESTION_LOOP);
        this._speakFieldQuestion(field);
        return;
      }

      if (!field._dateState.month) {
        field._dateState.step = 'month';
        this._setState(ENGINE_STATES.QUESTION_LOOP);
        this._speakFieldQuestion(field);
        return;
      }

      if (!field._dateState.year) {
        field._dateState.step = 'year';
        this._setState(ENGINE_STATES.QUESTION_LOOP);
        this._speakFieldQuestion(field);
        return;
      }
    }

    if (field._dateState) delete field._dateState;
    field._engineLang = this.languageManager.getLanguage();
    const normalizedValue = AnswerProcessor.process(
      rawTranscript,
      field.semanticType,
      field
    );
    this._finalizeField(field, normalizedValue);
  }

  /**
   * Finalizes field value, performs validation, updates DOM element, and advances queue.
   * @param {object} field
   * @param {any} normalizedValue
   */
  _finalizeField(field, normalizedValue) {
    if (field?._turnSpokenText) delete field._turnSpokenText;
    this._clearSilenceTimer();
    this._setState(ENGINE_STATES.PROCESSING);

    const validation = FieldValidator.validate(
      normalizedValue,
      field.validationRules,
      field
    );

    if (validation.isValid) {
      this._setState(ENGINE_STATES.FILLING_FIELD);

      if (field.element) {
        const isRadioOrCheckbox =
          field.type === 'radio' ||
          field.type === 'checkbox' ||
          field.inputType === 'radio' ||
          field.inputType === 'checkbox' ||
          field.element.type === 'radio' ||
          field.element.type === 'checkbox';

        const targetHighlight = isRadioOrCheckbox
          ? (field.element.closest('.radio-pill-group, .radio-card-grid, .radio-group, .checkbox-grid, fieldset, .form-group') || field.element)
          : field.element;

        if (targetHighlight && targetHighlight.classList) {
          targetHighlight.classList.remove('uvf-active-field');
          targetHighlight.classList.add('uvf-field-success');
          setTimeout(() => {
            try { targetHighlight?.classList?.remove('uvf-field-success'); } catch (e) { }
          }, 800);
        }
        try {
          FormFiller.fill(field.element, normalizedValue, field);
        } catch (fillErr) {
          console.warn('FormFiller error:', fillErr);
        }
      }

      this.session.setFieldValue(field, normalizedValue);

      this.emit('fieldCompleted', {
        field,
        value: normalizedValue
      });

      // Advance to next field in queue
      this.session.nextField();

      const nextPending = this._getNextPending();
      if (!nextPending) {
        if (this.tabManager && this.tabManager.hasNextTab()) {
          this._transitionToNextTab();
          return;
        }
        this._clearSilenceTimer();
        this._clearTurnTransitionTimer();
        this.stopSpeaking();
        this._enterConfirmation();
        return;
      }

      // Natural transition delay: 600ms breathing room for user in interview mode,
      // and instant (40ms) snapping in rapid dictation mode
      const advanceTurn = () => {
        if (!this._isPaused && this.state !== ENGINE_STATES.CONFIRMING && this.state !== ENGINE_STATES.COMPLETED) {
          this._setState(ENGINE_STATES.QUESTION_LOOP);
          this._runTurn();
        }
      };

      const delay = this.mode === 'rapid' ? 40 : this._turnTransitionDelayMs;
      if (delay > 0) {
        this._clearTurnTransitionTimer();
        this._turnTransitionTimer = setTimeout(advanceTurn, delay);
      } else {
        advanceTurn();
      }
    } else {
      const lang = this.languageManager.getLanguage();
      const retryMessage = validation.errorMessage?.[lang] || SYSTEM_MESSAGES.retry[lang];
      this._speakRetry(field, retryMessage);
    }
  }

  /**
   * Speaks retry guidance and restarts turn listening.
   * @param {object} field
   * @param {string} retryMessage
   */
  _speakRetry(field, retryMessage) {
    this._clearSilenceTimer();
    this._setState(ENGINE_STATES.RETRY_PROMPT);
    this.speechAdapter.speak(retryMessage, {
      lang: this.languageManager.getSpeechSynthesisLocale(),
      onEnd: () => {
        if (!this._isPaused) {
          this._speakFieldQuestion(field);
        }
      },
      onError: () => {
        if (!this._isPaused) {
          this._speakFieldQuestion(field);
        }
      }
    });
  }

  /**
   * Manual keyboard input fallback.
   * Directly validates value and synchronizes state bypassing voice.
   * @param {string} fieldId
   * @param {any} rawValue
   * @returns {{ isValid: boolean, error?: object }}
   */
  manualInputFallback(fieldId, rawValue) {
    if (!this.session) {
      return { isValid: false, error: { message: 'Session not initialized' } };
    }

    const field = this.session.fields.find(
      (f) => f.id === fieldId || f.name === fieldId
    );
    if (!field) {
      return { isValid: false, error: { message: 'Field not found' } };
    }

    if (field._dateState) delete field._dateState;

    const validation = FieldValidator.validate(rawValue, field.validationRules, field);
    if (validation.isValid) {
      if (field.element) {
        if (field.element.classList) {
          field.element.classList.remove('uvf-active-field');
        }
        FormFiller.fill(field.element, rawValue, field);
      }
      this.session.setFieldValue(field.id, rawValue);

      this.emit('fieldCompleted', {
        field,
        value: rawValue
      });

      if (this.session.isComplete()) {
        if (this.tabManager && this.tabManager.hasNextTab()) {
          this._transitionToNextTab();
        } else {
          this._enterConfirmation();
        }
      }

      return { isValid: true };
    }

    return { isValid: false, error: validation };
  }

  /**
   * Automatically transitions to the next tab or wizard step when current tab is finished.
   */
  _transitionToNextTab() {
    if (!this.tabManager || !this.tabManager.hasNextTab() || this._isTransitioningTab) return;
    this._isTransitioningTab = true;

    this._clearSilenceTimer();
    this._clearTurnTransitionTimer();
    this.stopSpeaking();
    if (this.speechAdapter?.stt) {
      try { this.speechAdapter.stt.abort(); } catch { }
    }

    const nextTab = this.tabManager.getNextTab();
    const nextNum = this.tabManager.currentTabIndex + 2;
    const total = this.tabManager.tabs.length;
    const title = nextTab?.label || '';
    const lang = this.languageManager.getLanguage();

    const transitionMessage = typeof SYSTEM_MESSAGES.tabTransition?.[lang] === 'function'
      ? SYSTEM_MESSAGES.tabTransition[lang](title, nextNum, total)
      : (lang === 'hi'
        ? `भाग ${nextNum}: ${title} शुरू कर रहे हैं।`
        : `Moving to Part ${nextNum}: ${title}.`);

    this._setState(ENGINE_STATES.SPEAKING);

    const executeSwitch = () => {
      // 1. Programmatically switch tab via DOM click / callback
      this.tabManager.switchToNextTab();

      // 2. Allow 350ms for React / DOM to mount new tab controls
      setTimeout(() => {
        this._isTransitioningTab = false;
        if (this._isPaused) return;

        // 3. Detect fields inside newly active tab
        const targetContainer = this.tabManager.getActivePanel(this.config.form) || this.config.form || (typeof document !== 'undefined' ? document : null);
        let newRawFields = [];
        if (targetContainer) {
          try {
            newRawFields = HTMLFormDetector.detect(targetContainer, { onlyVisible: true });
          } catch (e) {
            console.warn('Tab transition field detection warning:', e);
          }
        }

        if (newRawFields.length > 0) {
          const prepared = this._prepareFields(newRawFields);
          const currentTabIdx = this.tabManager.currentTabIndex;
          if (this._isRefillSession && !this._clearedTabIndicesOnRefill.has(currentTabIdx)) {
            this._clearedTabIndicesOnRefill.add(currentTabIdx);
            prepared.forEach((f) => {
              f.value = null;
              f._initialDomValue = '';
              if (f.element) {
                try {
                  FormFiller.fill(f.element, '', f);
                  f.element.classList?.remove('uvf-active-field', 'uvf-field-success');
                } catch (e) {
                  try { f.element.value = ''; } catch { }
                }
              }
            });
          }
          this.session.appendFields(prepared);
        }

        // 4. Emit tabChanged event
        this.emit('tabChanged', {
          tab: this.tabManager.getCurrentTab(),
          tabInfo: this.tabManager.getTabInfo()
        });

        // 5. Advance to next pending field in new tab
        const nextPending = this._getNextPending();
        if (nextPending) {
          this.session.setActiveField(nextPending);
          this._setState(ENGINE_STATES.QUESTION_LOOP);
          this._runTurn();
        } else {
          // If no fields in this tab, advance further or confirm
          if (this.tabManager.hasNextTab()) {
            this._transitionToNextTab();
          } else {
            this._enterConfirmation();
          }
        }
      }, 350);
    };

    if (this.isRemotePaired) {
      this.emit('tabTransition', {
        message: transitionMessage,
        tabInfo: this.tabManager.getTabInfo()
      });
      executeSwitch();
    } else {
      this.speechAdapter.speak(transitionMessage, {
        lang: this.languageManager.getSpeechSynthesisLocale(),
        onEnd: executeSwitch,
        onError: executeSwitch
      });
    }
  }

  /**
   * Transitions backward to the preceding tab or wizard step.
   */
  _transitionToPreviousTab() {
    if (!this.tabManager || !this.tabManager.hasPreviousTab() || this._isTransitioningTab) return;
    this._isTransitioningTab = true;

    this.stopSpeaking();
    this._clearSilenceTimer();
    this._clearTurnTransitionTimer();

    const prevTab = this.tabManager.getPreviousTab();
    const prevNum = this.tabManager.currentTabIndex; // 1-based previous number
    const title = prevTab?.label || '';
    const lang = this.languageManager.getLanguage();

    const msg = lang === 'hi'
      ? `भाग ${prevNum}: ${title} पर वापस जा रहे हैं।`
      : `Going back to Part ${prevNum}: ${title}.`;

    const executePrev = () => {
      this.tabManager.switchToPreviousTab();

      setTimeout(() => {
        this._isTransitioningTab = false;
        if (this._isPaused) return;

        this.emit('tabChanged', {
          tab: this.tabManager.getCurrentTab(),
          tabInfo: this.tabManager.getTabInfo()
        });

        const targetContainer = this.tabManager.getActivePanel(this.config.form) || this.config.form;
        let visibleFields = [];
        if (targetContainer) {
          try {
            visibleFields = HTMLFormDetector.detect(targetContainer, { onlyVisible: true });
          } catch (e) { }
        }

        if (visibleFields.length > 0) {
          const firstVisibleId = visibleFields[0].id || visibleFields[0].name;
          const matchingSessionField = this.session.fields.find(
            (f) => f.id === firstVisibleId || f.name === firstVisibleId
          );
          if (matchingSessionField) {
            matchingSessionField.status = 'pending';
            this.session.setActiveField(matchingSessionField);
            this._setState(ENGINE_STATES.QUESTION_LOOP);
            this._speakFieldQuestion(matchingSessionField);
            return;
          }
        }

        this._setState(ENGINE_STATES.QUESTION_LOOP);
        this._runTurn();
      }, 350);
    };

    if (this.isRemotePaired) {
      this.emit('tabTransition', {
        message: msg,
        tabInfo: this.tabManager.getTabInfo()
      });
      executePrev();
    } else {
      this.speechAdapter.speak(msg, {
        lang: this.languageManager.getSpeechSynthesisLocale(),
        onEnd: executePrev,
        onError: executePrev
      });
    }
  }

  /**
   * Transitions engine into the CONFIRMING state (Review Screen).
   */
  _enterConfirmation() {
    this._clearSilenceTimer();
    this._clearTurnTransitionTimer();
    this.stopSpeaking();
    if (this.speechAdapter?.stt) {
      this.speechAdapter.stt.abort();
    }

    if (typeof document !== 'undefined') {
      try {
        document.querySelectorAll('.uvf-active-field').forEach((el) => {
          el.classList.remove('uvf-active-field');
        });
      } catch (e) { }
    }

    this._setState(ENGINE_STATES.CONFIRMING);
    const lang = this.languageManager.getLanguage();
    const completeAnnouncement = SYSTEM_MESSAGES.completed[lang];

    this.speechAdapter.speak(completeAnnouncement, {
      lang: this.languageManager.getSpeechSynthesisLocale()
    });
  }

  /**
   * Called when user confirms review on the Review Screen.
   * Prepares and emits the canonical output payload.
   * @returns {object} Canonical output JSON
   */
  confirmAndFinalize() {
    this._setState(ENGINE_STATES.COMPLETED);
    const output = this.session.exportJSON();
    this.emit('complete', output);
    return output;
  }

  /**
   * Executes recognized hands-free voice navigation and correction commands.
   * @param {string} command
   * @param {object} field
   * @param {string} rawTranscript
   */
  _executeVoiceCommand(command, field, rawTranscript) {
    const lang = this.languageManager.getLanguage();
    const label = VoiceCommandHandler.getCommandLabel(command, lang);

    this.emit('voiceCommand', {
      command,
      text: rawTranscript,
      label,
      field
    });

    switch (command) {
      case VOICE_COMMANDS.CLEAR: {
        this.clearCurrentField(field);
        break;
      }

      case VOICE_COMMANDS.PREVIOUS: {
        this.previousField();
        break;
      }

      case VOICE_COMMANDS.NEXT: {
        this.nextField();
        break;
      }

      case VOICE_COMMANDS.SKIP: {
        this.skip(field);
        break;
      }

      case VOICE_COMMANDS.SUBMIT: {
        this._enterConfirmation();
        break;
      }

      case VOICE_COMMANDS.REPEAT: {
        this.repeatPrompt();
        break;
      }

      case VOICE_COMMANDS.NEXT_TAB: {
        if (this.tabManager && this.tabManager.hasNextTab()) {
          this._transitionToNextTab();
        }
        break;
      }

      case VOICE_COMMANDS.PREVIOUS_TAB: {
        if (this.tabManager && this.tabManager.hasPreviousTab()) {
          this._transitionToPreviousTab();
        }
        break;
      }
    }
  }

  /**
   * Clears active field value in DOM and session, and continues listening.
   * @param {object} [targetField]
   */
  clearCurrentField(targetField) {
    const field = targetField || this.session?.getActiveField();
    if (!field) return;

    if (field._dateState) delete field._dateState;
    if (field._turnSpokenText) delete field._turnSpokenText;

    if (field.element) {
      try {
        field.element.value = '';
        field.element.dispatchEvent(new Event('input', { bubbles: true }));
        field.element.dispatchEvent(new Event('change', { bubbles: true }));
        field.element.classList.add('uvf-field-cleared');
        setTimeout(() => {
          if (field.element?.classList) {
            field.element.classList.remove('uvf-field-cleared');
          }
        }, 800);
      } catch (e) { }
    }

    this.session.setFieldValue(field.id, '');
    field.status = 'pending';

    this.emit('fieldCleared', { field });

    if (this.mode === 'rapid') {
      this._startListening(field);
    } else {
      const lang = this.languageManager.getLanguage();
      const clearNotice = lang === 'hi'
        ? 'फ़ील्ड हटा दिया गया है। कृपया दोबारा बोलें।'
        : lang === 'hinglish'
          ? 'Field hata diya gaya hai. Kripya dobara bole.'
          : 'Field cleared. Please speak again.';
      this.speechAdapter.speak(clearNotice, {
        lang: this.languageManager.getSpeechSynthesisLocale(),
        onEnd: () => this._startListening(field),
        onError: () => this._startListening(field)
      });
    }
  }

  /**
   * Resets entire session and all DOM form elements, switches back to Tab 1 if multi-tab,
   * re-binds live DOM controls, and restarts dialogue from Field 1.
   */
  restart() {
    if (!this.session) return;

    this.stopSpeaking();
    this._clearSilenceTimer();
    this._clearTurnTransitionTimer();
    this._isTransitioningTab = false;
    this._isPaused = false;
    this._hasStarted = true;
    this._pendingManualTabRefresh = false;

    const clearLiveField = (f) => {
      f.value = null;
      f.status = 'pending';
      if (f._dateState) delete f._dateState;
      if (f._turnSpokenText) delete f._turnSpokenText;
      f._initialDomValue = '';
      if (f.element && (typeof document === 'undefined' || document.contains(f.element))) {
        try {
          FormFiller.fill(f.element, '', f);
          f.element.classList?.remove('uvf-active-field', 'uvf-field-success');
        } catch (e) {
          try { f.element.value = ''; } catch { }
        }
      }
    };

    // 1. Clear currently mounted fields before any tab switch
    this.session.fields.forEach(clearLiveField);

    const finalizeRestartWithFreshFields = (fieldsToUse) => {
      fieldsToUse.forEach(clearLiveField);
      this.session = new FormSession({
        formId: this.session.formId,
        sourceType: this.session.sourceType,
        language: this.languageManager.getLanguage(),
        fields: fieldsToUse,
        preserveOrder: this.session.preserveOrder
      });
      const firstField = this.session.fields[0] || null;
      if (firstField) {
        this.session.setActiveField(firstField);
      }
      this._setState(ENGINE_STATES.QUESTION_LOOP);
      if (firstField) {
        this._speakFieldQuestion(firstField);
      }
    };

    // 2. For multi-tab forms, switch back to Tab 1 and re-detect freshly mounted Tab 1 DOM controls
    if (this.tabManager?.hasTabs) {
      this._isRefillSession = true;
      this._clearedTabIndicesOnRefill = new Set([0]);
      const needsTabSwitch = this.tabManager.currentTabIndex !== 0;

      const rebindFirstTab = () => {
        const targetContainer = this.tabManager.getActivePanel(this.config.form) || this.config.form || (typeof document !== 'undefined' ? document : null);
        let freshPrepared = null;
        if (targetContainer) {
          try {
            const raw = HTMLFormDetector.detect(targetContainer, { onlyVisible: true });
            if (raw.length > 0) {
              freshPrepared = this._prepareFields(raw);
            }
          } catch (e) { }
        }
        const fieldsToUse = freshPrepared && freshPrepared.length > 0 ? freshPrepared : this.session.fields;
        finalizeRestartWithFreshFields(fieldsToUse);
        this.emit('tabChanged', {
          tab: this.tabManager.getCurrentTab(),
          tabInfo: this.tabManager.getTabInfo()
        });
      };

      if (needsTabSwitch) {
        this.tabManager.switchToTab(0);
        setTimeout(rebindFirstTab, 350);
        return;
      }

      rebindFirstTab();
      return;
    }

    // 3. Single-tab / standard form: re-detect if any element became detached from DOM
    const hasDetachedElement =
      typeof document !== 'undefined' &&
      this.session.fields.some((f) => f.element && !document.contains(f.element));

    if (hasDetachedElement && this.config.form) {
      try {
        const raw = FormDetector.detect({ type: 'html', element: this.config.form });
        if (raw.length > 0) {
          finalizeRestartWithFreshFields(this._prepareFields(raw));
          return;
        }
      } catch (e) { }
    }

    finalizeRestartWithFreshFields(this.session.fields);
  }

  /**
   * Moves conversational pointer backward to preceding field.
   * @returns {object | null}
   */
  previousField() {
    if (!this.session) return null;

    this.stopSpeaking();
    this._clearSilenceTimer();
    this._clearTurnTransitionTimer();

    const currentField = this.session.getActiveField();
    if (currentField?._dateState) delete currentField._dateState;
    if (currentField?._turnSpokenText) delete currentField._turnSpokenText;

    if (currentField?.element?.classList) {
      currentField.element.classList.remove('uvf-active-field');
    }

    const prevField = this.session.previousField();
    if (!prevField) return null;

    this.session.setActiveField(prevField);
    this._setState(ENGINE_STATES.QUESTION_LOOP);
    this._speakFieldQuestion(prevField);
    return prevField;
  }

  /**
   * Advances conversational pointer forward to next field and speaks question.
   * @returns {object | null}
   */
  nextField() {
    if (!this.session) return null;

    this.stopSpeaking();
    this._clearSilenceTimer();
    this._clearTurnTransitionTimer();

    const currentField = this.session.getActiveField();
    if (currentField?._dateState) delete currentField._dateState;
    if (currentField?._turnSpokenText) delete currentField._turnSpokenText;

    if (currentField?.element?.classList) {
      currentField.element.classList.remove('uvf-active-field');
    }

    let next = null;
    if (this.session.preserveOrder && this.session.currentFieldIndex < this.session.fields.length - 1) {
      this.session.currentFieldIndex++;
      next = this.session.fields[this.session.currentFieldIndex];
    } else {
      next = this.session.nextField();
    }

    if (!next) {
      if (this.tabManager && this.tabManager.hasNextTab()) {
        this._transitionToNextTab();
        return null;
      }
      this.stopSpeaking();
      this._clearSilenceTimer();
      this._clearTurnTransitionTimer();
      this._enterConfirmation();
      return null;
    }

    this.session.setActiveField(next);
    this._setState(ENGINE_STATES.QUESTION_LOOP);
    this._speakFieldQuestion(next);
    return next;
  }

  /**
   * Skips target field and proceeds to next pending field.
   * @param {object} [targetField]
   */
  skip(targetField) {
    if (!this.session) return;

    this.stopSpeaking();
    this._clearSilenceTimer();
    this._clearTurnTransitionTimer();

    const field = targetField || this.session?.getActiveField();
    if (!field) return;

    if (field._dateState) delete field._dateState;
    if (field._turnSpokenText) delete field._turnSpokenText;
    if (field.element?.classList) {
      field.element.classList.remove('uvf-active-field');
    }

    this.session.setFieldSkipped(field, true);
    let next = null;
    if (this.session.preserveOrder && this.session.currentFieldIndex < this.session.fields.length - 1) {
      this.session.currentFieldIndex++;
      next = this.session.fields[this.session.currentFieldIndex];
    } else {
      next = this.session.nextField();
    }

    if (!next) {
      this.stopSpeaking();
      this._clearSilenceTimer();
      this._clearTurnTransitionTimer();
      this._enterConfirmation();
      return;
    }

    this.session.setActiveField(next);
    this._setState(ENGINE_STATES.QUESTION_LOOP);
    this._speakFieldQuestion(next);
  }

  /**
   * Repeats spoken prompt for the active field.
   */
  repeatPrompt() {
    const field = this.session?.getActiveField();
    if (field) {
      this._speakFieldQuestion(field);
    }
  }

  /**
   * Pauses the dialogue engine.
   */
  pause() {
    this._isPaused = true;
    this._clearSilenceTimer();
    this._clearTurnTransitionTimer();
    this.speechAdapter.stop();
    this._setState(ENGINE_STATES.PAUSED);
  }

  /**
   * Resumes the dialogue engine from paused state.
   */
  resume() {
    if (this._isPaused) {
      this._isPaused = false;
      this._setState(ENGINE_STATES.QUESTION_LOOP);
      this._runTurn();
    }
  }

  /**
   * Halts the engine and resets to IDLE.
   */
  stop() {
    this._isPaused = true;
    this._clearSilenceTimer();
    this._clearTurnTransitionTimer();
    this.speechAdapter.stop();
    this._setState(ENGINE_STATES.IDLE);
  }

  /**
   * Destroys engine instance and speech audio resources (08_SECURITY.md).
   */
  destroy() {
    this.stop();
    this._clearSilenceTimer();
    this._clearTurnTransitionTimer();
    this.tabManager?.destroy?.();
    this.speechAdapter.destroy();
    this._listeners.clear();
    if (typeof document !== 'undefined') {
      try {
        document.querySelectorAll('.uvf-active-field').forEach((el) => {
          el.classList.remove('uvf-active-field');
        });
      } catch (e) { }
    }
  }
}

