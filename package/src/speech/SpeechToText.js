/**
 * SpeechToText (MOD-SPE-01)
 * Defensive wrapper around browser Web Speech Recognition API.
 * Supports en-IN, en-US, hi-IN, multilingual locales, interim streaming,
 * auto-restart resilience, and smart formatting (punctuation + numbers).
 */

import { SpeechFormatter } from './SpeechFormatter.js';

const getSpeechRecognitionClass = () => {
  if (typeof window !== 'undefined') {
    return window.SpeechRecognition || window.webkitSpeechRecognition || null;
  }
  if (typeof globalThis !== 'undefined') {
    return globalThis.SpeechRecognition || globalThis.webkitSpeechRecognition || null;
  }
  return null;
};

export class SpeechToText {
  constructor(options = {}) {
    this.options = options;
    this.defaultLang = options.lang || 'en-IN';
    this.recognition = null;
    this.isListening = false;
    this.shouldListen = false;
    this.restartTimer = null;
    this.accumulatedFinalText = '';
    this.currentSessionFinal = '';
    this._sessionToken = 0;
  }

  /**
   * Checks if browser supports Speech Recognition.
   * @returns {boolean}
   */
  static isSupported() {
    return getSpeechRecognitionClass() !== null;
  }

  /**
   * Resets accumulated speech history for a fresh question/field turn.
   */
  reset() {
    this.accumulatedFinalText = '';
    this.currentSessionFinal = '';
  }

  /**
   * Starts capturing microphone audio.
   * @param {object} config
   * @param {string} [config.lang]
   * @param {boolean} [config.continuous]
   * @param {boolean} [config.interimResults]
   * @param {boolean} [config.autoPunctuation]
   * @param {boolean} [config.smartNumbers]
   * @param {boolean} [config.autoRestart]
   * @param {boolean} [config.isLongForm]
   * @param {() => void} [config.onStart]
   * @param {(text: string) => void} [config.onInterimResult]
   * @param {(text: string) => void} [config.onFinalResult]
   * @param {(error: object) => void} [config.onError]
   * @param {() => void} [config.onEnd]
   */
  start(config = {}) {
    const effectiveConfig = { ...this.options, ...config };
    const RecognitionClass = getSpeechRecognitionClass();
    if (!RecognitionClass) {
      (config.onError || this.options?.onError)?.({
        code: 'SPEECH_RECOGNITION_UNSUPPORTED',
        message: 'SpeechRecognition API is not supported in this browser environment.'
      });
      return;
    }

    const myToken = ++this._sessionToken;
    const initialText = typeof effectiveConfig.initialText === 'string' ? effectiveConfig.initialText.trim() : '';
    this.shouldListen = true;
    this.accumulatedFinalText = initialText;
    this.currentSessionFinal = '';
    if (this.restartTimer) {
      clearTimeout(this.restartTimer);
      this.restartTimer = null;
    }

    if (this.recognition) {
      const oldRecognition = this.recognition;
      this.recognition = null;
      try {
        oldRecognition.onstart = null;
        oldRecognition.onresult = null;
        oldRecognition.onerror = null;
        oldRecognition.onend = null;
        oldRecognition.abort();
      } catch (e) { }
      this.isListening = false;
    }

    const recognition = new RecognitionClass();
    this.recognition = recognition;
    recognition.lang = effectiveConfig.lang || this.defaultLang;
    recognition.continuous = effectiveConfig.continuous || false;
    recognition.interimResults =
      effectiveConfig.interimResults !== undefined ? effectiveConfig.interimResults : true;

    let hadResultInRun = false;
    let lastError = null;
    let runStartedAt = Date.now();
    let restartCount = 0;
    let sessionLatestInterim = '';

    recognition.onstart = () => {
      if (this._sessionToken !== myToken || this.recognition !== recognition) return;
      runStartedAt = Date.now();
      this.isListening = true;
      effectiveConfig.onStart?.();
    };

    recognition.onresult = (event) => {
      if (this._sessionToken !== myToken || this.recognition !== recognition) return;
      hadResultInRun = true;
      lastError = null;
      let sessionFinal = '';
      let sessionInterim = '';

      for (let i = 0; i < event.results.length; ++i) {
        const item = event.results[i];
        const text = (item[0]?.transcript || '').trim();
        if (!text) continue;

        if (item.isFinal === false) {
          sessionInterim += (sessionInterim ? ' ' : '') + text;
        } else {
          sessionFinal += (sessionFinal ? ' ' : '') + text;
        }
      }
      this.currentSessionFinal = sessionFinal;
      sessionLatestInterim = sessionInterim;

      // Combine with accumulated final text from previous auto-restart sessions so nothing is lost
      const fullFinal = this.accumulatedFinalText
        ? (sessionFinal ? `${this.accumulatedFinalText} ${sessionFinal}` : this.accumulatedFinalText)
        : sessionFinal;

      const fullInterim = fullFinal
        ? (sessionInterim ? `${fullFinal} ${sessionInterim}` : fullFinal)
        : sessionInterim;

      const applyFormatting = effectiveConfig.autoPunctuation || effectiveConfig.smartNumbers;

      if ((sessionInterim || sessionFinal) && effectiveConfig.onInterimResult) {
        let processedInterim = fullInterim.trim();
        if (applyFormatting) {
          processedInterim = SpeechFormatter.format(processedInterim, {
            autoPunctuation: effectiveConfig.autoPunctuation,
            smartNumbers: effectiveConfig.smartNumbers,
            isLongForm: effectiveConfig.isLongForm,
            language: effectiveConfig.lang
          });
        }
        effectiveConfig.onInterimResult(processedInterim);
      }

      if (sessionFinal && effectiveConfig.onFinalResult) {
        let processedFinal = fullFinal.trim();
        if (applyFormatting) {
          processedFinal = SpeechFormatter.format(processedFinal, {
            autoPunctuation: effectiveConfig.autoPunctuation,
            smartNumbers: effectiveConfig.smartNumbers,
            isLongForm: effectiveConfig.isLongForm,
            language: effectiveConfig.lang
          });
        }
        effectiveConfig.onFinalResult(processedFinal);
      }
    };

    recognition.onerror = (event) => {
      if (this._sessionToken !== myToken || this.recognition !== recognition) return;
      const errType = event.error || 'unknown';
      lastError = errType;
      let code = 'SPEECH_RECOGNITION_ERROR';

      if (errType === 'not-allowed' || errType === 'service-not-allowed') {
        code = 'MIC_PERMISSION_DENIED';
      } else if (errType === 'no-speech') {
        code = 'NO_SPEECH_DETECTED';
      } else if (errType === 'network') {
        code = 'NETWORK_ERROR';
      }

      // Never auto-restart on permission, abort, audio-capture, network, or idle no-speech
      // (prevents Android Chrome from looping its mic-on chime infinitely)
      if (['not-allowed', 'service-not-allowed', 'aborted', 'audio-capture', 'network', 'no-speech'].includes(errType)) {
        this.shouldListen = false;
      }

      effectiveConfig.onError?.({
        code,
        originalError: errType,
        message: event.message || `Speech recognition error: ${errType}`
      });
    };

    recognition.onend = () => {
      if (this._sessionToken !== myToken || this.recognition !== recognition) return;
      this.isListening = false;

      const runDuration = Date.now() - runStartedAt;
      const canAutoRestart =
        this.shouldListen &&
        effectiveConfig.autoRestart &&
        !lastError &&
        hadResultInRun &&
        restartCount < 5 &&
        runDuration >= 400;

      if (canAutoRestart) {
        const chunkToCommit = (this.currentSessionFinal || sessionLatestInterim || '').trim();
        if (chunkToCommit) {
          this.accumulatedFinalText = this.accumulatedFinalText
            ? `${this.accumulatedFinalText} ${chunkToCommit}`
            : chunkToCommit;
          this.currentSessionFinal = '';
          sessionLatestInterim = '';
        }
        hadResultInRun = false;
        restartCount++;
        effectiveConfig.onEnd?.();
        this.restartTimer = setTimeout(() => {
          if (this._sessionToken !== myToken || this.recognition !== recognition || !this.shouldListen) return;
          runStartedAt = Date.now();
          try {
            recognition.start();
          } catch (e) {
            this.shouldListen = false;
            this.isListening = false;
          }
        }, 350);
        return;
      }

      this.shouldListen = false;
      effectiveConfig.onEnd?.();
    };

    try {
      recognition.start();
    } catch (err) {
      this.isListening = false;
      effectiveConfig.onError?.({
        code: 'START_FAILED',
        message: err.message
      });
    }
  }

  /**
   * Stops recognition cleanly.
   */
  stop() {
    this._sessionToken++;
    this.shouldListen = false;
    this.accumulatedFinalText = '';
    this.currentSessionFinal = '';
    if (this.restartTimer) {
      clearTimeout(this.restartTimer);
      this.restartTimer = null;
    }
    if (this.recognition) {
      const rec = this.recognition;
      this.recognition = null;
      try {
        rec.onstart = null;
        rec.onresult = null;
        rec.onerror = null;
        rec.onend = null;
        rec.stop();
      } catch (e) {
        // Ignore if already stopped
      }
      this.isListening = false;
    }
  }

  /**
   * Immediately aborts recognition session.
   */
  abort() {
    this._sessionToken++;
    this.shouldListen = false;
    this.accumulatedFinalText = '';
    this.currentSessionFinal = '';
    if (this.restartTimer) {
      clearTimeout(this.restartTimer);
      this.restartTimer = null;
    }
    if (this.recognition) {
      const rec = this.recognition;
      this.recognition = null;
      try {
        rec.onstart = null;
        rec.onresult = null;
        rec.onerror = null;
        rec.onend = null;
        rec.abort();
      } catch (e) {
        // Ignore if already aborted
      }
      this.isListening = false;
    }
  }
}

