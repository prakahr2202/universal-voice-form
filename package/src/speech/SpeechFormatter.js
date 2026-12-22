/**
 * SpeechFormatter (MOD-SPE-02)
 * Zero-AI deterministic speech transcript formatter.
 * Implements:
 * - Spoken punctuation conversion (English, Hindi, Hinglish)
 * - Smart number & digit sequence conversion (English & Hindi)
 * - Auto-capitalization & sentence boundary spacing
 * - Spoken symbol normalization
 */

// -------------------------------------------------------------------
// Spoken Punctuation Definitions
// -------------------------------------------------------------------
export const PUNCTUATION_MAP = [
  { pattern: /\b(new paragraph|double enter|नया पैराग्राफ)\b/gi, replacement: '\n\n' },
  { pattern: /\b(new line|next line|line break|enter|नई लाइन|अगली लाइन)\b/gi, replacement: '\n' },
  { pattern: /\b(full stop|fullstop|period|purna viram|पूर्ण विराम|पूर्णविराम|फुल स्टॉप|फुलस्टॉप|फुल स्टाप|डॉट)\b/gi, replacement: '.' },
  { pattern: /\b(question mark|prashnavachak chinh|prashna chinh|प्रश्नवाचक चिन्ह|प्रश्नवाचक|क्वेश्चन मार्क|सवालिया निशान|swal nishan|sawal nishan)\b/gi, replacement: '?' },
  { pattern: /\b(exclamation mark|exclamation point|vismayadibodhak|विस्मयादिबोधक|एक्सक्लेमेशन)\b/gi, replacement: '!' },
  { pattern: /\b(comma|alpaviram|अल्पविराम|अल्प विराम|कोमा|कमा)\b/gi, replacement: ',' },
  { pattern: /\b(colon|कॉलन|दो बिंदी|two dots|double dot)\b/gi, replacement: ':' },
  { pattern: /\b(semicolon|सेमीकॉलन)\b/gi, replacement: ';' },
  { pattern: /\b(hyphen|dash|minus|ऋण|डैश|हाइफ़न|हाइफन)\b/gi, replacement: '-' },
  { pattern: /\b(underscore)\b/gi, replacement: '_' },
  { pattern: /\b(forward slash|slash|oblique)\b/gi, replacement: '/' }
];

// -------------------------------------------------------------------
// Spoken Number Dictionaries (English, Hindi, Hinglish)
// -------------------------------------------------------------------
// -------------------------------------------------------------------
// Comprehensive Hindi Numbers (0 to 100) & Ordinals
// -------------------------------------------------------------------
export const HINDI_NUMBERS = {
  // 0 - 10
  shunya: 0, sunya: 0, sifar: 0, 'शून्य': 0, 'सिफर': 0,
  ek: 1, ik: 1, 'एक': 1,
  do: 2, 'दो': 2,
  teen: 3, 'तीन': 3,
  chaar: 4, char: 4, 'चार': 4,
  paanch: 5, panch: 5, 'पांच': 5, 'पाँच': 5,
  chhah: 6, chhe: 6, che: 6, 'छह': 6, 'छः': 6,
  saat: 7, 'सात': 7,
  aath: 8, ath: 8, 'आठ': 8,
  nau: 9, 'नौ': 9,
  das: 10, dus: 10, 'दस': 10,

  // 11 - 20
  gyaarah: 11, gyarah: 11, gyrah: 11, gyara: 11, 'ग्यारह': 11,
  baarah: 12, barah: 12, baara: 12, 'बारह': 12,
  terah: 13, 'तेरह': 13,
  chaudah: 14, chauda: 14, choudah: 14, chouda: 14, 'चौदह': 14,
  pandrah: 15, pandra: 15, 'पंद्रह': 15,
  solah: 16, sola: 16, 'सोलह': 16,
  satrah: 17, satra: 17, 'सत्रह': 17,
  athaarah: 18, atharah: 18, athara: 18, athaara: 18, 'अठारह': 18,
  unnees: 19, unnis: 19, unees: 19, 'उन्नीस': 19,
  bees: 20, bis: 20, 'बीस': 20,

  // 21 - 30
  ikkees: 21, ikkis: 21, ikis: 21, ikkyas: 21, 'इक्कीस': 21,
  baees: 22, bais: 22, baies: 22, 'बाईस': 22,
  teees: 23, teis: 23, teies: 23, teess: 23, 'तेईस': 23,
  chaubees: 24, chaubis: 24, chobis: 24, chobees: 24, 'चौबीस': 24,
  pachchees: 25, pachees: 25, pachis: 25, pachhis: 25, 'पच्चीस': 25,
  chhabbees: 26, chhabbis: 26, chhabees: 26, chhabis: 26, 'छब्बीस': 26,
  sattaees: 27, sattais: 27, satais: 27, sataees: 27, 'सत्ताईस': 27,
  atthaees: 28, atthais: 28, athais: 28, athaees: 28, 'अट्ठाईस': 28,
  untees: 29, untis: 29, 'उनतीस': 29,
  tees: 30, tis: 30, 'तीस': 30,

  // 31 - 40
  ikattees: 31, ikattis: 31, iktis: 31, ikatees: 31, 'इकतीस': 31,
  battees: 32, battis: 32, 'बत्तीस': 32,
  taintees: 33, taintis: 33, tetis: 33, 'तैंतीस': 33,
  chauntees: 34, chauntis: 34, chautis: 34, 'चौंतीस': 34,
  paintees: 35, paintis: 35, 'पैंतीस': 35,
  chhattees: 36, chhattis: 36, 'छत्तीस': 36,
  saintees: 37, saintis: 37, 'सैंतीस': 37,
  adhtees: 38, adhtis: 38, aartis: 38, artis: 38, 'अड़तीस': 38,
  untaalees: 39, untalis: 39, unchalis: 39, unchaalees: 39, 'उनतालीस': 39,
  chaalees: 40, chaalis: 40, chalis: 40, 'चालीस': 40,

  // 41 - 50
  iktaalees: 41, iktalis: 41, 'इकतालीस': 41,
  bayaalees: 42, bayalis: 42, 'बयालीस': 42,
  taitaalees: 43, taitalis: 43, 'तैंतालीस': 43,
  chawalees: 44, chawalis: 44, chavalis: 44, 'चवालीस': 44,
  paitaalees: 45, paitalis: 45, 'पैंतालीस': 45,
  chhiyaalees: 46, chhiyalis: 46, 'छियालीस': 46,
  saintaalees: 47, saintalis: 47, 'सैंतालीस': 47,
  adhtaalees: 48, adhtalis: 48, aartalis: 48, 'अड़तालीस': 48,
  unchaas: 49, unchas: 49, 'उनचास': 49,
  pachaas: 50, pachas: 50, 'पचास': 50,

  // 51 - 60
  ikyaavan: 51, ikyawan: 51, ikkyavan: 51, 'इक्यावन': 51,
  baavan: 52, bawan: 52, 'बावन': 52,
  tirpan: 53, tirepan: 53, 'तिरपन': 53,
  chauvan: 54, chawan: 54, 'चौवन': 54,
  pachpan: 55, 'पचपन': 55,
  chhappan: 56, chhapan: 56, 'छप्पन': 56,
  sattaavan: 57, sattawan: 57, 'सत्तावन': 57,
  atthaavan: 58, atthawan: 58, 'अट्ठावन': 58,
  unsath: 59, unsat: 59, 'उनसठ': 59,
  saath: 60, 'साठ': 60,

  // 61 - 70
  iksath: 61, iksat: 61, 'इकसठ': 61,
  baasath: 62, basath: 62, basat: 62, 'बासठ': 62,
  tirsath: 63, tirsat: 63, 'तिरसठ': 63,
  chaunsath: 64, chausath: 64, chosath: 64, 'चौंसठ': 64,
  painsath: 65, painsat: 65, 'पैंसठ': 65,
  chhiyaasath: 66, chhiyasath: 66, 'छियासठ': 66,
  sarsath: 67, sarsat: 67, 'सरसठ': 67,
  arhsath: 68, adhsath: 68, arsat: 68, 'अड़सठ': 68,
  unhattar: 69, unhatar: 69, 'उनहत्तर': 69,
  sattar: 70, satar: 70, 'सत्तर': 70,

  // 71 - 80
  ikhattar: 71, ikhatar: 71, 'इकहत्तर': 71,
  bahattar: 72, bahatar: 72, 'बहत्तर': 72,
  tihattar: 73, tihatar: 73, 'तिहत्तर': 73,
  chauhattar: 74, chauhatar: 74, 'चौहत्तर': 74,
  pachhattar: 75, pachhatar: 75, pachattar: 75, 'पचहत्तर': 75,
  chhihattar: 76, chhihatar: 76, 'छिहत्तर': 76,
  sathattar: 77, 'sat-hattar': 77, sathatar: 77, 'सतहत्तर': 77,
  athhattar: 78, athattar: 78, athatar: 78, 'अठहत्तर': 78,
  unyaasi: 79, uniyasi: 79, unasi: 79, 'उन्यासी': 79,
  assi: 80, asi: 80, 'अस्सी': 80,

  // 81 - 90
  ikyaasi: 81, ikyasi: 81, 'इक्यासी': 81,
  bayaasi: 82, bayasi: 82, 'बयासी': 82,
  tiraasi: 83, tirasi: 83, tiriyasi: 83, 'तिरासी': 83,
  chauraasi: 84, chaurasi: 84, 'चौरासी': 84,
  pachaasi: 85, pachasi: 85, 'पचासी': 85,
  chhiyaasi: 86, chhiyasi: 86, 'छियासी': 86,
  sattaasi: 87, sattasi: 87, 'सत्तासी': 87,
  atthaasi: 88, atthasi: 88, 'अट्ठासी': 88,
  navaasi: 89, nawasi: 89, navasi: 89, 'नवासी': 89,
  nabbe: 90, nawwe: 90, nave: 90, 'नब्बे': 90,

  // 91 - 100
  ikyaanve: 91, ikyanve: 91, ikyanwe: 91, ikkyanve: 91, 'इक्यानवे': 91,
  baanve: 92, banve: 92, banwe: 92, 'बानवे': 92,
  tiraanve: 93, tiranve: 93, tiranwe: 93, tirranve: 93, 'तिरानवे': 93,
  chauraanve: 94, chauranve: 94, chauranwe: 94, 'चौरानवे': 94,
  pachaanve: 95, pachanve: 95, pachanwe: 95, picchyanve: 95, pachranve: 95, pichhanve: 95, 'पंचानवे': 95,
  chhiyaanve: 96, chhiyanve: 96, chhiyanwe: 96, 'छियानवे': 96,
  sattaanve: 97, sattanve: 97, sattanwe: 97, 'सत्तानवे': 97,
  atthaanve: 98, atthanve: 98, atthanwe: 98, 'अट्ठानवे': 98,
  nanyaanve: 99, ninyanve: 99, ninanwe: 99, 'निन्यानवे': 99,
  sau: 100, 'सौ': 100
};

export const HINDI_ORDINALS = {
  pehla: 1, pehli: 1, pahla: 1, pahli: 1, 'पहला': 1, 'पहली': 1,
  dusra: 2, dusri: 2, doosra: 2, doosri: 2, 'दूसरा': 2, 'दूसरी': 2,
  tisra: 3, tisri: 3, teesra: 3, teesri: 3, 'तीसरा': 3, 'तीसरी': 3,
  chautha: 4, chauthi: 4, 'चौथा': 4, 'चौथी': 4,
  panchva: 5, panchvi: 5, paanchva: 5, paanchvi: 5, 'पांचवां': 5, 'पांचवी': 5,
  chatha: 6, chathi: 6, chhattha: 6, chhati: 6, 'छठा': 6, 'छठी': 6,
  satva: 7, satvi: 7, saatva: 7, saatvi: 7, 'सातवां': 7, 'सातवीं': 7,
  athva: 8, athvi: 8, aathva: 8, aathvi: 8, 'आठवां': 8, 'आठवीं': 8,
  nauva: 9, nauvi: 9, 'नौवां': 9, 'नौवीं': 9,
  dasva: 10, dasvi: 10, 'दसवां': 10, 'दसवीं': 10,
  gyarahva: 11, gyarahvi: 11, gyaarahva: 11, 'ग्यारहवां': 11,
  barahva: 12, barahvi: 12, baarahva: 12, 'बारहवां': 12
};

export const ONES_DICTIONARY = {
  // English
  zero: 0,
  oh: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,

  // Comprehensive Hindi 0 - 100
  ...HINDI_NUMBERS,
  ...HINDI_ORDINALS
};

export const TENS_DICTIONARY = {
  // English
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,

  // Hindi / Hinglish Romanized
  bees: 20,
  pachees: 25,
  tees: 30,
  paintees: 35,
  chaalis: 40,
  chalis: 40,
  paitaalis: 45,
  pachaas: 50,
  pachas: 50,
  pachpan: 55,
  saath: 60,
  paunsath: 65,
  sattar: 70,
  pachattar: 75,
  assi: 80,
  pachasi: 85,
  nabbe: 90,
  pachanve: 95
};

export const SCALES_DICTIONARY = {
  // English
  hundred: 100,
  thousand: 1000,
  million: 1000000,
  billion: 1000000000,

  // Hindi / Indian numbering
  sau: 100,
  hazaar: 1000,
  hazar: 1000,
  lakh: 100000,
  laakh: 100000,
  crore: 10000000,
  karod: 10000000,
  'सौ': 100,
  'हजार': 1000,
  'हज़ार': 1000,
  'लाख': 100000,
  'करोड़': 10000000,
  'करोड': 10000000
};

export class SpeechFormatter {
  /**
   * Evaluates a list of consecutive number tokens into a number string.
   * If the tokens are single spoken digits (e.g., ["nine", "eight", "seven"]),
   * returns concatenated digits ("987").
   * If compound (e.g., ["twenty", "five"]), returns "25".
   * @param {string[]} words
   * @returns {string}
   */
  static parseNumberWords(words) {
    if (!words || words.length === 0) return '';

    // If single token is an ambiguous English word like 'do', preserve original word instead of converting to '2'
    if (words.length === 1) {
      const single = words[0].toLowerCase().replace(/[^a-z0-9\u0900-\u097F]/g, '');
      if (single === 'do') {
        return words[0];
      }
    }

    let total = 0;
    let current = 0;
    let isAllSingleDigits = true;
    let digitString = '';

    for (const w of words) {
      const lower = w.toLowerCase().replace(/[^a-z0-9\u0900-\u097F]/g, '');

      if (ONES_DICTIONARY[lower] !== undefined && ONES_DICTIONARY[lower] < 10) {
        digitString += ONES_DICTIONARY[lower];
      } else {
        isAllSingleDigits = false;
      }

      if (ONES_DICTIONARY[lower] !== undefined) {
        current += ONES_DICTIONARY[lower];
      } else if (TENS_DICTIONARY[lower] !== undefined) {
        current += TENS_DICTIONARY[lower];
      } else if (SCALES_DICTIONARY[lower] !== undefined) {
        const scale = SCALES_DICTIONARY[lower];
        if (current === 0) current = 1;
        current *= scale;
        if (scale >= 1000) {
          total += current;
          current = 0;
        }
      }
    }

    if (isAllSingleDigits && words.length > 1) {
      return digitString;
    }

    return String(total + current);
  }

  /**
   * Converts spoken number sequences in arbitrary text into numeric digits.
   * e.g. "I have twenty five apples" -> "I have 25 apples"
   * e.g. "nine eight seven six" -> "9876"
   * @param {string} text
   * @returns {string}
   */
  static convertNumbers(text) {
    if (!text || typeof text !== 'string') return '';

    // Expand spoken repeat prefixes: "double zero" -> "zero zero", "triple five" -> "five five five", "double 0" -> "0 0"
    let expandedText = text
      .replace(/\b(?:double|डबल)\s+([a-zA-Z0-9\u0900-\u097F]+)/gi, '$1 $1')
      .replace(/\b(?:triple|ट्रिपल)\s+([a-zA-Z0-9\u0900-\u097F]+)/gi, '$1 $1 $1');

    const tokens = expandedText.split(/(\s+)/);
    const result = [];
    let numBuffer = [];
    let spaceBuffer = '';

    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];

      if (/^\s+$/.test(token)) {
        if (numBuffer.length > 0) {
          spaceBuffer = token;
        } else {
          result.push(token);
        }
        continue;
      }

      const clean = token.toLowerCase().replace(/[^a-z0-9\u0900-\u097F]/g, '');

      const isNumWord =
        ONES_DICTIONARY[clean] !== undefined ||
        TENS_DICTIONARY[clean] !== undefined ||
        SCALES_DICTIONARY[clean] !== undefined;

      if (isNumWord) {
        numBuffer.push(token);
        spaceBuffer = '';
      } else {
        if (numBuffer.length > 0) {
          result.push(this.parseNumberWords(numBuffer));
          if (spaceBuffer) result.push(spaceBuffer);
          numBuffer = [];
          spaceBuffer = '';
        }
        result.push(token);
      }
    }

    if (numBuffer.length > 0) {
      result.push(this.parseNumberWords(numBuffer));
      if (spaceBuffer) result.push(spaceBuffer);
    }

    return result.join('');
  }

  /**
   * Intelligently restores punctuation (. , ? ! : ; -) in speech recognition transcripts.
   * Handles:
   * 1. Explicitly spoken punctuation cues in English, Hindi & Hinglish
   * 2. Implicit sentence boundaries (.): Triggered by transition phrases (after that, then, iske baad, fir, etc.)
   * 3. Implicit interrogative questions (?): Triggered by question words (why, what, where, kya, kyun, kaise, etc.)
   * 4. Implicit clause breaks (,): Triggered by coordinating conjunctions (lekin, kintu, parantu, although, while, etc.)
   * 5. Implicit exclamations (!): Triggered by distress/urgency words (help, danger, stop, bachao, pakdo, ruko, etc.)
   * 6. Automatic sentence capitalization & clean punctuation spacing
   * 
   * @param {string} text
   * @param {object} [options]
   * @param {boolean} [options.isLongForm=false] Whether input is multi-sentence / free-text
   * @param {string} [options.language='']
   * @returns {string}
   */
  static restorePunctuation(text, options = {}) {
    if (!text || typeof text !== 'string') return '';

    const { isLongForm = false } = options;
    let formatted = text;

    // 1. Spoken punctuation cue replacement
    for (const { pattern, replacement } of PUNCTUATION_MAP) {
      formatted = formatted.replace(pattern, replacement);
    }

    // Clean initial spaces before punctuation
    formatted = formatted.replace(/\s+([,.?!:;)])/g, '$1');
    formatted = formatted.replace(/([,.?!:;])(?=[A-Za-z\u0900-\u097F])/g, '$1 ');

    // Only apply implicit punctuation & terminal full stop for actual long-form / paragraph fields
    const shouldApplyImplicitPunctuation = Boolean(isLongForm);

    if (shouldApplyImplicitPunctuation) {
      // 2. Exclamation markers (Alerts, distress, urgent commands)
      formatted = formatted.replace(
        /(^|[.!?\n]\s*)(bachao|pakdo|ruko|khatra|sawdhan|help|stop|danger|fire|watch out|catch him|bhaago|alert|urgent|emergency|बचाओ|पकड़ो|रुको|सावधान|खतरा|भागो|आग|चोर)(\b)/gi,
        (match, prefix, word) => `${prefix}${word.charAt(0).toUpperCase() + word.slice(1)}!`
      );

      // 3. Clause break (Comma ,) before coordinating conjunctions & list series
      const commaConjunctions = [
        'although', 'even though', 'whereas', 'while', 'such as', 'for example',
        'for instance', 'because', 'however', 'therefore', 'otherwise',
        'lekin', 'kintu', 'parantu', 'jisme', 'jisse', 'jaise ki', 'jabki', 'joki', 'halanki', 'isliye', 'warna', 'anyatha',
        'लेकिन', 'किंतु', 'परंतु', 'जिसमें', 'जिससे', 'जैसे कि', 'जबकि', 'हालाँकि', 'इसलिए', 'वरना', 'अन्यथा'
      ];
      for (const conj of commaConjunctions) {
        const escaped = conj.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const conjRegex = new RegExp(`([a-zA-Z0-9\\u0900-\\u097F]{2,}\\s+[a-zA-Z0-9\\u0900-\\u097F]{2,})\\s+(${escaped})\\b`, 'gi');
        formatted = formatted.replace(conjRegex, (m, p1, p2) => {
          if (/[,.?!:;]$/.test(p1.trim())) return m;
          return `${p1}, ${p2}`;
        });
      }

      // 4. Colon (:) restoration for enumerative intros, digital time, ratios, and headers
      // a) Enumeration introductions: "details are as follows:", "लक्षण निम्नानुसार हैं:"
      const colonEnumerators = [
        'as follows', 'the following', 'details are as follows', 'symptoms are as follows', 'particulars are as follows',
        'following details', 'following items', 'following reasons',
        'nimnlikhit hai', 'nimnlikhit', 'nimnanusar hai', 'nimnanusar', 'is prakar hai', 'vivaran nimnanusar',
        'निम्नलिखित हैं', 'निम्नलिखित है', 'निम्नलिखित', 'निम्नानुसार हैं', 'निम्नानुसार है', 'निम्नानुसार', 'विवरण निम्नानुसार'
      ];
      for (const enumMarker of colonEnumerators) {
        const escaped = enumMarker.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const enumRegex = new RegExp(`(^|[.!?\\n]\\s*|[a-zA-Z0-9\\u0900-\\u097F]{2,}\\s+)(${escaped})\\b(?!\\s*[:])`, 'gi');
        formatted = formatted.replace(enumRegex, (match, prefix, marker) => {
          return `${prefix}${marker}:`;
        });
      }

      // b) Digital time: "10 30 am" -> "10:30 am", "samay 11 45" -> "samay 11:45"
      formatted = formatted.replace(
        /\b([01]?\d|2[0-3])\s+([0-5]\d)\s*(am|pm|baje|बजे|hours|hrs)\b/gi,
        '$1:$2 $3'
      );
      formatted = formatted.replace(
        /\b(at|around|samay|lagbhag|समय|लगभग|वक्त)\s+([01]?\d|2[0-3])\s+([0-5]\d)\b/gi,
        '$1 $2:$3'
      );

      // c) Ratios / Proportions: "1 is to 2" -> "1:2"
      formatted = formatted.replace(
        /\b(\d+)\s+(?:is\s+to|anupat|अनुपात)\s+(\d+)\b/gi,
        '$1:$2'
      );

      // d) Headers: "Note: ", "Subject: ", "कारण: "
      formatted = formatted.replace(
        /(^|[.!?\n]\s*)(note|ps|subject|remark|remarks|reason|cause|diagnosis|symptoms|history|allegation|vishay|karan|lakshan|tippani|विषय|कारण|लक्षण|टिप्पणी)(?!\s*[:])(\s+)/gi,
        (match, prefix, hdr, space) => `${prefix}${hdr.charAt(0).toUpperCase() + hdr.slice(1)}: `
      );

      // 5. Hyphen (-) restoration for compound terms and numeric ranges
      // a) Compound terms
      const hyphenCompounds = [
        ['pre existing', 'pre-existing'],
        ['follow up', 'follow-up'],
        ['post mortem', 'post-mortem'],
        ['non smoker', 'non-smoker'],
        ['cross examination', 'cross-examination'],
        ['on duty', 'on-duty'],
        ['off duty', 'off-duty'],
        ['day to day', 'day-to-day'],
        ['full time', 'full-time'],
        ['part time', 'part-time'],
        ['first degree', 'first-degree'],
        ['second degree', 'second-degree']
      ];
      for (const [phrase, replacement] of hyphenCompounds) {
        const reg = new RegExp(`\\b${phrase}\\b`, 'gi');
        formatted = formatted.replace(reg, replacement);
      }

      // b) Number ranges: "10 to 15 days" -> "10-15 days", "10 se 15 din" -> "10-15 din"
      formatted = formatted.replace(
        /\b(\d+)\s*(?:to|se|tak|से|तक)\s*(\d+)\s*(days|years|months|weeks|hours|mins|minutes|kg|cm|percent|%|saal|mahine|hafte|ghante|din|साल|महीने|हफ्ते|घंटे|दिन|प्रतिशत)\b/gi,
        '$1-$2 $3'
      );

      // c) Year ranges: "2024 to 2025" or "2024-25"
      formatted = formatted.replace(
        /\b(19\d\d|20\d\d)\s*(?:to|-)\s*(19\d\d|20\d\d|\d{2})\b/gi,
        '$1-$2'
      );

      // 6. Sentence boundary (Period .) before transition starters
      const sentenceStarters = [
        'after that', 'subsequently', 'furthermore', 'meanwhile', 'in addition',
        'thereafter', 'finally', 'next day', 'at that time', 'later on', 'then',
        'iske baad', 'is ke baad', 'uske baad', 'us ke baad', 'fir', 'phir', 'tathapashchat', 'tadanusaar',
        'is dauran', 'agle din', 'dusre din', 'wahi par', 'tabhi', 'is karan', 'tatkal', 'fauran', 'tatpaschat',
        'इसके बाद', 'फिर', 'उसके बाद', 'तदुपरांत', 'इस दौरान', 'अगले दिन', 'दूसरे दिन', 'तभी', 'तत्काल', 'फ़ौरन', 'तत्पश्चात'
      ];
      for (const starter of sentenceStarters) {
        const escaped = starter.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const starterRegex = new RegExp(`([a-zA-Z0-9\\u0900-\\u097F]{2,}\\s+[a-zA-Z0-9\\u0900-\\u097F]{2,})\\s+(${escaped})\\b`, 'gi');
        formatted = formatted.replace(starterRegex, (m, p1, p2) => {
          if (/[.!?\n:]$/.test(p1.trim())) return m;
          return `${p1}. ${p2.charAt(0).toUpperCase() + p2.slice(1)}`;
        });
      }

      // 7. Interrogative Questions (?)
      const questionStarters = [
        'why', 'what', 'where', 'when', 'who', 'whom', 'which', 'how', 'did you', 'was there', 'is there',
        'kya', 'kyun', 'kaise', 'kab', 'kahan', 'kisne', 'kisko', 'kiska',
        'क्या', 'क्यों', 'कैसे', 'कब', 'कहाँ', 'किसने', 'किसको'
      ];
      const subjectStarters = [
        'nobody', 'no one', 'someone', 'everyone', 'we', 'they', 'he', 'she', 'police', 'victim', 'witness', 'accused',
        'usne', 'unhone', 'maine', 'humne', 'koi', 'kisi ne', 'prarthi', 'aaropi', 'gawah', 'उसने', 'उन्होंने', 'मैंने', 'गवाह', 'प्रार्थी'
      ];

      for (const qWord of questionStarters) {
        const escapedQ = qWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        for (const sub of subjectStarters) {
          const escapedSub = sub.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const qWithSubRegex = new RegExp(`(^|[.!?\\n]\\s*|(?<=[a-zA-Z0-9\\u0900-\\u097F]{2,})\\s+)(${escapedQ}\\s+[^.!?\\n]+?)\\s+(${escapedSub}\\b)`, 'gi');
          formatted = formatted.replace(qWithSubRegex, (match, prefix, qBody, subWord) => {
            if (/[.!?:]$/.test(qBody.trim())) return match;
            const wordsInQ = qBody.trim().split(/\s+/);
            if (wordsInQ.length >= 3) {
              const lead = /^[.!?\n]\s*$/.test(prefix) ? prefix : (prefix ? '. ' : '');
              const capQ = qBody.charAt(0).toUpperCase() + qBody.slice(1);
              const capSub = subWord.charAt(0).toUpperCase() + subWord.slice(1);
              return `${lead}${capQ}? ${capSub}`;
            }
            return match;
          });
        }
      }

      for (const qWord of questionStarters) {
        const escaped = qWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const qRegex = new RegExp(`(^|[.!?\\n]\\s*)(${escaped}\\s+[^.!?\\n]+?)(?=\\s+[A-Z]|[.!?\\n]|$)`, 'gi');
        formatted = formatted.replace(qRegex, (match, prefix, qBody) => {
          if (/[.!?:]$/.test(qBody.trim())) return match;
          const wordsInQ = qBody.trim().split(/\s+/);
          if (wordsInQ.length >= 3) {
            return `${prefix}${qBody.trim()}?`;
          }
          return match;
        });
      }

      // 8. Terminal Sentence Closure:
      // Only append terminal punctuation when explicitly isLongForm: true!
      const trimmed = formatted.trim();
      if (isLongForm && trimmed.length > 0 && !/[.!?।:-]$/.test(trimmed)) {
        const lastSentenceMatch = trimmed.match(/(?:^|[.!?\n]\s*)([^.!?\n]+)$/);
        const lastSentence = lastSentenceMatch ? lastSentenceMatch[1].trim() : trimmed;
        const startsWithQ = questionStarters.some((q) => new RegExp(`^${q}\\b`, 'i').test(lastSentence));
        if (startsWithQ && lastSentence.split(/\s+/).length >= 3) {
          formatted = `${trimmed}?`;
        } else {
          formatted = `${trimmed}.`;
        }
      }
    }

    // 9. Remove space before punctuation marks: "hello , world" -> "hello, world"
    formatted = formatted.replace(/\s+([,.?!:;)])/g, '$1');

    // 10. Ensure space after punctuation if followed by a word character
    formatted = formatted.replace(/([,.?!:;])(?=[A-Za-z\u0900-\u097F])/g, '$1 ');

    // 11. Clean spaces around newlines
    formatted = formatted.replace(/[ \t]+\n/g, '\n');
    formatted = formatted.replace(/\n[ \t]+/g, '\n');

    // 12. Auto-capitalize the first character of sentence boundaries
    formatted = formatted.replace(/(?:^|[.!?\n]\s*)([a-z])/g, (match, letter) => {
      return match.slice(0, -1) + letter.toUpperCase();
    });

    // 13. Auto-capitalize standard acronyms
    formatted = formatted.replace(/\b(fir|bns|ipc|bnss|bsa|crpc|cctns|cra|sho|dsp|sp|ssp|dgp|io|asi|hc|si)\b/gi, (m) => m.toUpperCase());

    return formatted;
  }

  /**
   * Converts spoken punctuation cues into actual punctuation marks and applies
   * grammatical spacing & sentence capitalization.
   * e.g. "hello comma how are you question mark" -> "Hello, how are you?"
   * @param {string} text
   * @returns {string}
   */
  static convertPunctuation(text) {
    return SpeechFormatter.restorePunctuation(text, { isLongForm: false });
  }

  /**
   * Converts spoken "BY" / "by" / "बाय" / "बाई" / "की" / "ki" / "bata" / "slash" into "/" 
   * especially for FIR numbers (e.g. "120 by 2024" -> "120/2024", "45 ki 2024" -> "45/2024", "223 by 2027" -> "223/2027"),
   * sections (e.g. "302 by 34" -> "302/34"), or standalone slash dictation.
   * @param {string} text
   * @returns {string}
   */
  static convertSpokenSlash(text) {
    if (!text || typeof text !== 'string') return '';
    let result = text.trim();

    // Convert Devanagari numerals to ASCII digits first: २४ -> 24, ३२ -> 32
    result = result.replace(/[०-९]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 0x0966 + 48));

    // 1. Standalone spoken slash: user said "by", "BY", "By", "बाय", "बाई", "slash", "oblique"
    if (/^(?:by|bye|byy|बाय|बाई|भाई|भाय|bata|बटा|bate|बटे|batte|बट्टे|बट्टा|slash|forward\s+slash|oblique)$/i.test(result)) {
      return '/';
    }

    // 2. Strip leading speech filler "by" / "slash" if followed by numbers (e.g. "by 45 by 2025" -> "45 by 2025")
    result = result.replace(/^(?:by|bye|बाय|बाई|भाई|भाय|slash|forward\s+slash|oblique|\/)\s+(?=\d|[a-zA-Z\u0900-\u097F])/i, '');

    // 3. Delimiter between numbers:
    // Handles English & Hindi acoustic variants:
    // "45 ki 2024" -> "45/2024", "45 की 2024" -> "45/2024", "223 by 2027" -> "223/2027",
    // "24 की 32" -> "24/32", "24की 32" -> "24/32", "24 में 32" -> "24/32", "24में 32" -> "24/32", "24 में32" -> "24/32", "24में32" -> "24/32",
    // "45 बाय 2025" -> "45/2025", "45 बाई 2025" -> "45/2025", "45 बटे 2025" -> "45/2025",
    // "120 by 2024" -> "120/2024", "302 by 120b" -> "302/120b", "45 के 2025" -> "45/2025", "45 ke 2025" -> "45/2025"
    const slashDelimRegex = /(\d+[a-zA-Z]?)\s*(?:by|By|BY|bye|byy|bi|bai|bar|barr|बाय|बाई|भाई|भाय|bata|बटा|bate|बटे|batte|बट्टे|बट्टा|ki|की|कि|ke|के|ka|का|mein|me|में|मे|slash|स्लैश|oblique|ऑब्लिक|oblik|stroke)\s*(\d+[a-zA-Z]?)/gi;

    let prev = '';
    while (prev !== result) {
      prev = result;
      result = result.replace(slashDelimRegex, '$1/$2');
    }

    // 4. Specific legal/case prefixes: "cr 120 by 2024" -> "cr 120/2024", "ipc 302 by 34" -> "ipc 302/34"
    result = result.replace(
      /\b(cr|crime|fir|case|ipc|bns|spl|cc|crl)\s+(\d+[a-zA-Z]?)\s*(?:by|By|BY|बाय|बाई|भाई|भाय|ki|की|कि|ke|के|ka|का|mein|me|में|मे|bata|बटा|bate|बटे)\s*(\d+[a-zA-Z]?)\b/gi,
      '$1 $2/$3'
    );

    // 5. Eliminate any extra whitespace around slashes: "120 / 2024" -> "120/2024"
    result = result.replace(/\s*\/\s*/g, '/');

    // 6. Clean leading or trailing standalone slashes if not a solitary slash
    if (result.length > 1) {
      result = result.replace(/^\/+/, '').replace(/\/+$/, '');
    }

    return result.trim();
  }

  /**
   * Full pipeline formatter: applies punctuation, smart numbers, and trims cleanly.
   * @param {string} text
   * @param {object} [options]
   * @param {boolean} [options.autoPunctuation=true]
   * @param {boolean} [options.smartNumbers=true]
   * @param {boolean} [options.isLongForm=false]
   * @param {string} [options.language='']
   * @returns {string}
   */
  static format(text, options = {}) {
    if (!text || typeof text !== 'string') return '';

    const { autoPunctuation = true, smartNumbers = true, isLongForm = false, language = '' } = options;

    let result = text;

    if (autoPunctuation) {
      result = this.restorePunctuation(result, { isLongForm, language });
    }

    if (smartNumbers) {
      result = this.convertNumbers(result);
    }

    // Always convert spoken slash & "by" patterns
    result = this.convertSpokenSlash(result);

    return result.trim();
  }
}

