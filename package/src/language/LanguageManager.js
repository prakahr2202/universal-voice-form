/**
 * LanguageManager (MOD-LNG-01)
 * Manages active language state, mid-session language switching,
 * and Web Speech API locale mapping.
 */

export const SUPPORTED_LANGUAGES = Object.freeze(['en', 'hi', 'hinglish', 'auto']);

export const SPEECH_LOCALES = Object.freeze({
  en: 'en-IN',
  hi: 'hi-IN',
  hinglish: 'hi-IN'
});

export class LanguageManager {
  /**
   * @param {'en' | 'hi' | 'hinglish' | 'auto'} initialLanguage
   */
  constructor(initialLanguage = 'hinglish') {
    this._listeners = new Set();
    this._language = this._resolveLanguage(initialLanguage);
  }

  /**
   * Resolves language code, handling 'auto' detection from browser environment.
   * @param {string} lang
   * @returns {'en' | 'hi' | 'hinglish'}
   */
  _resolveLanguage(lang) {
    if (lang === 'auto') {
      if (typeof navigator !== 'undefined' && navigator.language) {
        const navLang = navigator.language.toLowerCase();
        if (navLang.startsWith('hi')) return 'hi';
      }
      return 'en';
    }
    if (['en', 'hi', 'hinglish'].includes(lang)) {
      return lang;
    }
    return 'hinglish';
  }

  /**
   * Gets the active language code.
   * @returns {'en' | 'hi' | 'hinglish'}
   */
  getLanguage() {
    return this._language;
  }

  /**
   * Sets active language and notifies subscribers.
   * @param {'en' | 'hi' | 'hinglish' | 'auto'} newLang
   */
  setLanguage(newLang) {
    const resolved = this._resolveLanguage(newLang);
    if (resolved !== this._language) {
      this._language = resolved;
      this._notifyListeners(this._language);
    }
  }

  /**
   * Returns standard BCP 47 locale tag for Web Speech Recognition.
   * @param {'en' | 'hi' | 'hinglish'} [lang]
   * @returns {string}
   */
  getSpeechRecognitionLocale(lang = this._language) {
    return SPEECH_LOCALES[lang] || SPEECH_LOCALES.hinglish;
  }

  /**
   * Returns BCP 47 locale tag for Web SpeechSynthesis.
   * @param {'en' | 'hi' | 'hinglish'} [lang]
   * @returns {string}
   */
  getSpeechSynthesisLocale(lang = this._language) {
    if (lang === 'en') return 'en-IN';
    return 'hi-IN';
  }

  /**
   * Subscribes a listener to language change events.
   * @param {(newLang: string) => void} callback
   * @returns {() => void} Unsubscribe function
   */
  subscribe(callback) {
    if (typeof callback === 'function') {
      this._listeners.add(callback);
    }
    return () => this._listeners.delete(callback);
  }

  _notifyListeners(newLang) {
    for (const listener of this._listeners) {
      try {
        listener(newLang);
      } catch (err) {
        console.error('Error in LanguageManager listener:', err);
      }
    }
  }
}

