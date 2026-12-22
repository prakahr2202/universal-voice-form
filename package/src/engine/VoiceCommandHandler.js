/**
 * VoiceCommandHandler.js
 * High-precision, zero-AI deterministic voice command interceptor.
 * Continuously monitors spoken utterances during conversational form filling to support:
 * - "वापस जाओ" / "Previous": Jump to preceding field
 * - "हटाओ" / "Clear": Wipe active field contents and re-listen
 * - "छोड़ो" / "Skip": Skip active optional field
 * - "फॉर्म सेव करो" / "Submit": Trigger form submission/review
 * - "दोबारा बोलो" / "Repeat": Vocalize question prompt again
 */

export const VOICE_COMMANDS = {
  PREVIOUS: 'PREVIOUS',
  NEXT: 'NEXT',
  CLEAR: 'CLEAR',
  SKIP: 'SKIP',
  SUBMIT: 'SUBMIT',
  REPEAT: 'REPEAT',
  NEXT_TAB: 'NEXT_TAB',
  PREVIOUS_TAB: 'PREVIOUS_TAB'
};

const COMMAND_PATTERNS = [
  // 0a. NEXT_TAB (Advance to next tab / part)
  {
    type: VOICE_COMMANDS.NEXT_TAB,
    regex: /^(?:kripya\s+|please\s+)?(?:अगला\s+टैब|अगले\s+टैब|अगला\s+फॉर्म|अगला\s+भाग|agla\s+tab|agle\s+tab(?:\s+par\s+jao|\s+me|\s+par)?|aage\s+ka\s+tab|next\s+tab(?:\s+please)?|next\s+form|next\s+step|next\s+part)$/i
  },

  // 0b. PREVIOUS_TAB (Go back to preceding tab / part)
  {
    type: VOICE_COMMANDS.PREVIOUS_TAB,
    regex: /^(?:kripya\s+|please\s+)?(?:पिछला\s+टैब|पिछले\s+टैब|पिछला\s+फॉर्म|पिछला\s+भाग|pichla\s+tab|pichhle\s+tab(?:\s+par\s+jao|\s+me|\s+par)?|previous\s+tab|prev\s+tab|previous\s+form|previous\s+step|previous\s+part)$/i
  },

  // 1. PREVIOUS (Go back)
  {
    type: VOICE_COMMANDS.PREVIOUS,
    regex: /^(?:kripya\s+|please\s+)?(?:वापस(?:\s+जाओ|\s+जाइए)?|पीछे(?:\s+जाओ|\s+जाइए)?|पिछला(?:\s+फ़ील्ड|\s+फील्ड)?|पिछला|पिछले|wapas(?:\s+jao)?|peeche(?:\s+jao)?|pichhla|pichla|go\s+back|previous(?:\s+field)?|back(?:\s+field)?|backward)$/i
  },

  // 1b. NEXT (Go forward)
  {
    type: VOICE_COMMANDS.NEXT,
    regex: /^(?:kripya\s+|please\s+)?(?:अगला(?:\s+फ़ील्ड|\s+फील्ड)?|आगे\s+बढ़ो|आगे|agla|aage(?:\s+badho)?|next(?:\s+field)?|forward)$/i
  },

  // 2. CLEAR (Delete / Erase active field)
  {
    type: VOICE_COMMANDS.CLEAR,
    regex: /^(?:kripya\s+|please\s+)?(?:हटाओ|हटा\s+दो|हटाएं|मिटाओ|मिटा\s+दो|साफ\s+करो|साफ़\s+करो|खाली\s+करो|डिलीट(?:\s+करो)?|डिलीट|hatao|hata\s+do|mitao|mita\s+do|saaf\s+karo|saf\s+karo|khali\s+karo|delete(?:\s+karo)?|clear(?:\s+field|\s+input|\s+this)?|erase|remove|wipe)$/i
  },

  // 3. SKIP (Next / Pass optional field)
  {
    type: VOICE_COMMANDS.SKIP,
    regex: /^(?:kripya\s+|please\s+)?(?:छोड़ो|छोड़\s+दो|छोड़िये|स्किप(?:\s+करो)?|स्किप|chhodo|chhod\s+do|skip(?:\s+it|\s+field)?|leave\s+it|pass)$/i
  },

  // 4. SUBMIT (Save & finish form)
  {
    type: VOICE_COMMANDS.SUBMIT,
    regex: /^(?:kripya\s+|please\s+)?(?:फॉर्म\s+सेव\s+करो|फॉर्म\s+जमा\s+करो|सबमिट\s+करो|सबमिट|सेव\s+करो|सेव\s+कर\s+दो|जमा\s+करो|जमा\s+कर\s+दो|पूर्ण\s+करो|form\s+save(?:\s+karo|\s+kar\s+do)?|form\s+jama(?:\s+karo|\s+kar\s+do)?|submit(?:\s+karo|\s+kar\s+do|\s+form)?|save(?:\s+karo|\s+kar\s+do|\s+form)?|jama(?:\s+karo|\s+kar\s+do)?|finish(?:\s+form)?|complete\s+form)$/i
  },

  // 5. REPEAT (Hear prompt again)
  {
    type: VOICE_COMMANDS.REPEAT,
    regex: /^(?:kripya\s+|please\s+)?(?:दोबारा\s+बोलो|फिर\s+से\s+बोलो|दोबारा|फिर\s+से|fir\s+se\s+bolo|phir\s+se\s+bolo|dobara\s+bolo|fir\s+se|phir\s+se|repeat(?:\s+karo|\s+question)?|say\s+again|again)$/i
  }
];

export class VoiceCommandHandler {
  /**
   * Sanitizes speech text and tests against registered voice command patterns.
   * @param {string} text Raw speech transcript
   * @returns {string | null} Recognized command key or null
   */
  static detectCommand(text = '') {
    if (!text || typeof text !== 'string') return null;

    // Normalize: strip leading/trailing whitespace and punctuation
    const clean = text
      .trim()
      .replace(/[।,!?;:.।]+/g, '')
      .replace(/\s+/g, ' ');

    if (!clean) return null;

    for (const { type, regex } of COMMAND_PATTERNS) {
      if (regex.test(clean)) {
        return type;
      }
    }

    return null;
  }

  /**
   * Quick boolean check if utterance is a voice control trigger.
   * @param {string} text
   * @returns {boolean}
   */
  static isCommand(text = '') {
    return Boolean(VoiceCommandHandler.detectCommand(text));
  }

  /**
   * Returns a friendly visual label for the triggered command.
   * @param {string} command
   * @param {'hi' | 'en' | 'hinglish'} [lang='hi']
   * @returns {string}
   */
  static getCommandLabel(command, lang = 'hi') {
    switch (command) {
      case VOICE_COMMANDS.PREVIOUS:
        return lang === 'hi' ? 'वापस जाएं (Previous)' : 'Go Back (Previous)';
      case VOICE_COMMANDS.CLEAR:
        return lang === 'hi' ? 'फ़ील्ड साफ़ किया गया (Clear)' : 'Field Cleared';
      case VOICE_COMMANDS.SKIP:
        return lang === 'hi' ? 'फ़ील्ड छोड़ा गया (Skip)' : 'Field Skipped';
      case VOICE_COMMANDS.SUBMIT:
        return lang === 'hi' ? 'फ़ॉर्म सबमिट हो रहा है (Submit)' : 'Submitting Form';
      case VOICE_COMMANDS.REPEAT:
        return lang === 'hi' ? 'सवाल दोबारा बोला जा रहा है' : 'Repeating Question';
      case VOICE_COMMANDS.NEXT_TAB:
        return lang === 'hi' ? 'अगला टैब' : 'Next Tab';
      case VOICE_COMMANDS.PREVIOUS_TAB:
        return lang === 'hi' ? 'पिछला टैब' : 'Previous Tab';
      default:
        return command;
    }
  }
}

