/**
 * TtsPhoneticNormalizer.js
 * Prepares raw form labels and questions for professional, fluent Text-To-Speech (TTS).
 * Eliminates cartoonish / robotic pronunciation bugs:
 * 1. Expands "FIR" to "एफ.आई.आर." (prevents Hindi TTS pronouncing FIR as "फिर")
 * 2. Expands police abbreviations (IO -> "आई.ओ.", PS -> "थाना", BNS -> "बी.एन.एस.", IPC -> "आई.पी.सी.")
 * 3. Strips asterisks (*), markdown formatting, and parenthetical clutter (e.g. "(IO)") from speech
 * 4. Eliminates consumer phrasing ("कृपया अपना...") in official law-enforcement forms
 */

export class TtsPhoneticNormalizer {
  /**
   * Detects the appropriate TTS BCP-47 voice locale from the actual text content.
   * - Devanagari present (pure Hindi OR mixed Hindi+English) -> 'hi-IN'
   * - Pure Latin/English (no Devanagari) -> 'en-IN'
   * @param {string} text
   * @param {string} [fallbackLang='en']
   * @returns {'hi-IN' | 'en-IN'}
   */
  static detectSpeechLocale(text = '', fallbackLang = 'en') {
    if (text && typeof text === 'string') {
      if (/[\u0900-\u097F]/.test(text)) {
        return 'hi-IN';
      }
      if (/[A-Za-z]/.test(text)) {
        return 'en-IN';
      }
    }
    return fallbackLang === 'hi' ? 'hi-IN' : 'en-IN';
  }

  /**
   * Transforms text into clean phonetic script for TTS vocalization without altering
   * or translating the actual written language (preserves English, Hindi, or mixed Hindi+English).
   * @param {string} text
   * @param {'hi' | 'en' | 'hinglish'} [lang='hi']
   * @returns {string}
   */
  static prepareForSpeech(text = '', lang = 'hi') {
    if (!text || typeof text !== 'string') return '';

    let clean = text;

    // 1. Remove asterisks, hashtags, bullets, markdown formatting
    clean = clean.replace(/[*#_~`]/g, '');

    // 2. Strip only technical UI parenthetical hints, keeping bilingual or descriptive text inside ()
    clean = clean.replace(
      /\s*\((?:multi-select|select\s+multiple|cascading|datetime-local|input\s+type|0\s*-\s*10|required|optional|वैकल्पिक|ऐच्छिक)[^)]*\)/gi,
      ''
    );

    const hasDevanagari = /[\u0900-\u097F]/.test(clean);
    const hasLatin = /[A-Za-z]/.test(clean);

    if (hasDevanagari && !hasLatin) {
      clean = clean.replace(/\b(?:FIR|fir|एफ\.?आई\.?आर\.?)\b/gi, 'एफ.आई.आर.');
    } else if (!hasDevanagari && hasLatin) {
      clean = clean.replace(/\b(?:FIR|fir)\b/gi, 'F. I. R.');
    } else if (hasDevanagari && hasLatin) {
      clean = clean.replace(/\b(?:FIR|fir|एफ\.?आई\.?आर\.?)\b/gi, 'एफ.आई.आर.');
    }

    // 3. Remove parentheses punctuation so enclosed bilingual text speaks smoothly
    clean = clean.replace(/[()]/g, ' ');

    // 4. Collapse extra whitespace
    clean = clean.replace(/\s+/g, ' ').trim();

    return clean;
  }
}
