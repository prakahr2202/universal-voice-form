/**
 * TextToSpeech (MOD-SPE-02)
 * Defensive wrapper around browser SpeechSynthesis API.
 * Handles voice selection, speech queuing, and lifecycle events.
 */

import { TtsPhoneticNormalizer } from './TtsPhoneticNormalizer.js';

const getSpeechSynthesis = () => {
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    return window.speechSynthesis;
  }
  if (typeof globalThis !== 'undefined' && globalThis.speechSynthesis) {
    return globalThis.speechSynthesis;
  }
  return null;
};

const getUtteranceClass = () => {
  if (typeof window !== 'undefined' && window.SpeechSynthesisUtterance) {
    return window.SpeechSynthesisUtterance;
  }
  if (typeof globalThis !== 'undefined' && globalThis.SpeechSynthesisUtterance) {
    return globalThis.SpeechSynthesisUtterance;
  }
  return null;
};

export class TextToSpeech {
  constructor(defaultLang = 'en-IN') {
    this._speakTimeout = null;
    this.defaultLang = defaultLang;
    this.isSpeaking = false;
    this._voices = [];

    // Asynchronous voice loading listener for mobile Chrome/Android
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      this._voices = window.speechSynthesis.getVoices() || [];
      const onVoicesReady = () => {
        try {
          const fresh = window.speechSynthesis.getVoices();
          if (fresh && fresh.length > 0) {
            this._voices = fresh;
          }
        } catch (e) { }
      };

      if (typeof window.speechSynthesis.addEventListener === 'function') {
        window.speechSynthesis.addEventListener('voiceschanged', onVoicesReady);
      } else {
        window.speechSynthesis.onvoiceschanged = onVoicesReady;
      }
    }
  }

  /**
   * Checks if browser supports SpeechSynthesis.
   * @returns {boolean}
   */
  static isSupported() {
    return getSpeechSynthesis() !== null && getUtteranceClass() !== null;
  }

  /**
   * Retrieves available synthesizer voices.
   * @returns {Array<SpeechSynthesisVoice>}
   */
  getVoices() {
    const synth = getSpeechSynthesis();
    if (!synth || typeof synth.getVoices !== 'function') return this._voices || [];
    try {
      const live = synth.getVoices();
      if (live && live.length > 0) {
        this._voices = live;
      }
    } catch (e) { }
    return this._voices || [];
  }

  /**
   * Finds the highest quality, most natural sounding voice for the target locale.
   * Prioritizes natural neural Indian voices (Google Hindi, Google Indian English,
   * Swara, Madhur, Neerja) over low-grade robotic fallbacks.
   * @param {string} langCode e.g. 'en-IN' or 'hi-IN'
   * @returns {SpeechSynthesisVoice | null}
   */
  findVoice(langCode = this.defaultLang) {
    const voices = this.getVoices();
    if (!voices || voices.length === 0) return null;

    const targetLang = (langCode || 'hi-IN').toLowerCase();
    const isHindi = targetLang.startsWith('hi');

    if (isHindi) {
      // 1. Google Hindi voice (highest fidelity standard on all modern Android phones)
      const googleHindi = voices.find(
        (v) => /Google/i.test(v.name) && (/hi[-_]in/i.test(v.lang) || /हिन्दी|hindi/i.test(v.name))
      );
      if (googleHindi) return googleHindi;

      // 2. Microsoft / Apple / Natural Hindi voices
      const naturalHindi = voices.find((v) =>
        /Swara|Madhur|Kalpana|Hemant|Neerja|Lekha|Natural|Neural/i.test(v.name) &&
        (/hi/i.test(v.lang) || /hindi/i.test(v.name))
      );
      if (naturalHindi) return naturalHindi;

      // 3. Exact hi-IN or hi_IN language match
      const exactHindi = voices.find((v) => /hi[-_]in/i.test(v.lang));
      if (exactHindi) return exactHindi;

      // 4. Any voice starting with 'hi'
      const anyHindi = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('hi'));
      if (anyHindi) return anyHindi;

      // 5. Fallback: Indian English voice (sounds 100x more natural on Hinglish than American/UK voice)
      const indianEnglish = voices.find((v) => /en[-_]in/i.test(v.lang) || /India/i.test(v.name));
      if (indianEnglish) return indianEnglish;

      return null;
    }

    // English targets (prioritize Indian English for law enforcement context)
    const indianEnglish = voices.find((v) => /en[-_]in/i.test(v.lang) || /India/i.test(v.name));
    if (indianEnglish) return indianEnglish;

    const exact = voices.find((v) => v.lang && v.lang.toLowerCase() === targetLang);
    if (exact) return exact;

    const prefix = targetLang.slice(0, 2);
    const langMatch = voices.find((v) => v.lang && v.lang.toLowerCase().startsWith(prefix));
    if (langMatch) return langMatch;

    return voices.find((v) => v.default) || null;
  }

  /**
   * Vocalizes the given text string.
   * @param {string} text
   * @param {object} [options]
   * @param {string} [options.lang]
   * @param {number} [options.rate]
   * @param {number} [options.pitch]
   * @param {number} [options.volume]
   * @param {() => void} [options.onStart]
   * @param {() => void} [options.onEnd]
   * @param {(error: any) => void} [options.onError]
   * @returns {SpeechSynthesisUtterance | null}
   */
  speak(text = '', options = {}) {
    const synth = getSpeechSynthesis();
    const UtteranceClass = getUtteranceClass();

    if (!synth || !UtteranceClass) {
      options.onError?.({
        code: 'SPEECH_SYNTHESIS_UNSUPPORTED',
        message: 'SpeechSynthesis is not supported in this environment.'
      });
      return null;
    }

    if (!text || !text.trim()) {
      options.onEnd?.();
      return null;
    }

    // Cancel any previous speaking to avoid overlap
    let needCancelDelay = false;
    if (synth.speaking || synth.pending || this.isSpeaking) {
      this.stop();
      needCancelDelay = true;
    }

    if (synth.paused && typeof synth.resume === 'function') {
      try { synth.resume(); } catch (e) { }
    }

    const utterance = new UtteranceClass(text);
    this._currentUtterance = utterance; // Prevent GC dropping utterance in Chrome
    if (typeof window !== 'undefined') {
      window._activeSpeechUtterance = utterance;
    }

    const lang = options.lang || this.defaultLang;
    utterance.lang = lang;
    utterance.rate = options.rate !== undefined ? options.rate : 1.0;
    utterance.pitch = options.pitch !== undefined ? options.pitch : 1.0;
    utterance.volume = options.volume !== undefined ? options.volume : 1.0;

    const matchedVoice = this.findVoice(lang);
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    utterance.onstart = () => {
      this.isSpeaking = true;
      options.onStart?.();
    };

    utterance.onend = () => {
      this.isSpeaking = false;
      this._currentUtterance = null;
      if (typeof window !== 'undefined' && window._activeSpeechUtterance === utterance) {
        window._activeSpeechUtterance = null;
      }
      options.onEnd?.();
    };

    utterance.onerror = (err) => {
      this.isSpeaking = false;
      this._currentUtterance = null;
      if (typeof window !== 'undefined' && window._activeSpeechUtterance === utterance) {
        window._activeSpeechUtterance = null;
      }
      options.onError?.(err);
    };

    const doSpeak = () => {
      try {
        if (synth.paused && typeof synth.resume === 'function') {
          synth.resume();
        }
        synth.speak(utterance);
        if (synth.paused && typeof synth.resume === 'function') {
          synth.resume();
        }
      } catch (err) {
        this.isSpeaking = false;
        this._currentUtterance = null;
        if (typeof window !== 'undefined' && window._activeSpeechUtterance === utterance) {
          window._activeSpeechUtterance = null;
        }
        options.onError?.(err);
      }
    };

    doSpeak();

    return utterance;
  }

  /**
   * Stops active speech immediately.
   */
  stop() {
    if (this._speakTimeout) {
      clearTimeout(this._speakTimeout);
      this._speakTimeout = null;
    }
    const synth = getSpeechSynthesis();
    if (synth && typeof synth.cancel === 'function') {
      try {
        synth.cancel();
      } catch (e) {
        // Ignore
      }
      this.isSpeaking = false;
    }
  }

  /**
   * Pauses active speech.
   */
  pause() {
    const synth = getSpeechSynthesis();
    if (synth && typeof synth.pause === 'function') {
      try {
        synth.pause();
      } catch (e) {
        // Ignore
      }
    }
  }

  /**
   * Resumes paused speech.
   */
  resume() {
    const synth = getSpeechSynthesis();
    if (synth && typeof synth.resume === 'function') {
      try {
        synth.resume();
      } catch (e) {
        // Ignore
      }
    }
  }
}

