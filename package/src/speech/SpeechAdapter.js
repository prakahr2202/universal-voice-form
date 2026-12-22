/**
 * SpeechAdapter (MOD-SPE-03)
 * Unified audio facade orchestrating SpeechToText and TextToSpeech.
 * Strictly enforces sequential turn control (cancels speech output before microphone activation)
 * to prevent audio loop feedback, and cleans up resources on teardown.
 */

import { SpeechToText } from './SpeechToText.js';
import { TextToSpeech } from './TextToSpeech.js';

export class SpeechAdapter {
  constructor(options = {}) {
    this.stt = new SpeechToText(options);
    this.tts = new TextToSpeech(options.lang || 'en-IN');
  }

  /**
   * Checks if browser supports required voice capabilities.
   * @returns {{ stt: boolean, tts: boolean, fullySupported: boolean }}
   */
  static isSupported() {
    const stt = SpeechToText.isSupported();
    const tts = TextToSpeech.isSupported();
    return {
      stt,
      tts,
      fullySupported: stt && tts
    };
  }

  /**
   * Vocalizes text, ensuring microphone is stopped while speaking.
   * @param {string} text
   * @param {object} options
   */
  speak(text, options = {}) {
    // Abort STT if active so user does not record TTS voice
    this.stt.abort();
    return this.tts.speak(text, options);
  }

  /**
   * Activates microphone for input, guaranteeing TTS is silent first.
   * @param {object} options
   */
  listen(options = {}) {
    // Prevent acoustic feedback: guarantee TTS is completely stopped and cancelled before listening
    this.tts.stop();
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      try {
        window.speechSynthesis.cancel();
      } catch (e) {}
    }
    return this.stt.start(options);
  }

  /**
   * Halts both speech synthesis and speech recognition.
   */
  stop() {
    this.tts.stop();
    this.stt.stop();
  }

  /**
   * Immediate resource teardown and abort (08_SECURITY.md).
   */
  destroy() {
    this.tts.stop();
    this.stt.abort();
    this.stt.recognition = null;
  }
}

