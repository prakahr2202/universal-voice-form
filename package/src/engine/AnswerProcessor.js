/**
 * AnswerProcessor (MOD-ENG-02)
 * Pure deterministic conversational answer extraction and normalization engine.
 * Implements BR-ANS-01 (filler stripping), BR-ANS-02 (spoken digit conversion),
 * BR-ANS-03 (spoken date normalization), freeform multi-sentence dictation,
 * verbal skip detection, and fuzzy option selection.
 */

import { SEMANTIC_TYPES } from '../understanding/FieldDictionary.js';
import { SpeechFormatter } from '../speech/SpeechFormatter.js';
import { PoliceLexicon } from './PoliceLexicon.js';

// -------------------------------------------------------------------
// Digit & Number Dictionaries
// -------------------------------------------------------------------
const DIGIT_WORDS = {
  // English
  zero: '0',
  oh: '0',
  one: '1',
  two: '2',
  three: '3',
  four: '4',
  five: '5',
  six: '6',
  seven: '7',
  eight: '8',
  nine: '9',

  // Hindi / Hinglish Romanized
  shunya: '0',
  sunya: '0',
  ek: '1',
  do: '2',
  teen: '3',
  tin: '3',
  char: '4',
  chaar: '4',
  paanch: '5',
  panch: '5',
  chhah: '6',
  che: '6',
  chhe: '6',
  saat: '7',
  sat: '7',
  aath: '8',
  ath: '8',
  nau: '9',
  no: '9',

  // Devanagari numerals
  '०': '0',
  '१': '1',
  '२': '2',
  '३': '3',
  '४': '4',
  '५': '5',
  '६': '6',
  '७': '7',
  '८': '8',
  '९': '9',

  // Devanagari words
  शून्य: '0',
  एक: '1',
  दो: '2',
  तीन: '3',
  चार: '4',
  पांच: '5',
  पाँच: '5',
  छह: '6',
  सात: '7',
  आठ: '8',
  नौ: '9'
};

const HINDI_YEAR_WORDS = {
  picchyanve: 95,
  pachranve: 95,
  pichhanve: 95,
  chauranve: 94,
  tirranve: 93,
  banve: 92,
  ikkyanve: 91,
  nabbe: 90,
  navasi: 89,
  assi: 80,
  unasi: 79,
  sattar: 70,
  unhattar: 69,
  saath: 60,
  unsath: 59,
  pachaas: 50,
  pachas: 50,
  unchaas: 49,
  chaalis: 40,
  chalis: 40,
  untaalis: 39,
  tees: 30,
  untees: 29,
  atthais: 28,
  sattais: 27,
  chhabees: 26,
  chhabis: 26,
  pachees: 25,
  pachis: 25,
  chaubees: 24,
  chaubis: 24,
  teis: 23,
  bais: 22,
  ikkis: 21,
  bees: 20,
  unnees: 19,
  unees: 19,
  unnis: 19,
  athaarah: 18,
  satrah: 17,
  solah: 16,
  pandrah: 15,
  chaudah: 14,
  terah: 13,
  baarah: 12,
  gyaarah: 11,
  das: 10,
  dus: 10
};

export const CALENDAR_MONTHS = {
  // January (1)
  january: '01',
  jan: '01',
  janvari: '01',
  जनवरी: '01',

  // February (2)
  february: '02',
  feb: '02',
  farvari: '02',
  फरवरी: '02',

  // March (3)
  march: '03',
  mar: '03',
  maarch: '03',
  मार्च: '03',

  // April (4)
  april: '04',
  apr: '04',
  aprail: '04',
  अप्रैल: '04',

  // May (5)
  may: '05',
  mai: '05',
  मई: '05',

  // June (6)
  june: '06',
  jun: '06',
  जून: '06',

  // July (7)
  july: '07',
  jul: '07',
  जुलाई: '07',

  // August (8)
  august: '08',
  aug: '08',
  agast: '08',
  अगस्त: '08',

  // September (9)
  september: '09',
  sep: '09',
  sept: '09',
  sitambar: '09',
  सितम्बर: '09',
  सितंबर: '09',

  // October (10)
  october: '10',
  oct: '10',
  aktubar: '10',
  अक्तूबर: '10',
  अक्टूबर: '10',

  // November (11)
  november: '11',
  nov: '11',
  navambar: '11',
  नवम्बर: '11',
  नवंबर: '11',

  // December (12)
  december: '12',
  dec: '12',
  disambar: '12',
  दिसम्बर: '12',
  दिसंबर: '12'
};

export const MONTH_NAMES = {
  ...CALENDAR_MONTHS,

  // Ordinal and Cardinal names for isolated Month answers (Step 2)
  pehla: '01',
  pahla: '01',
  first: '01',
  '1st': '01',
  one: '01',
  ek: '01',
  ik: '01',
  'एक': '01',

  doosra: '02',
  dusra: '02',
  second: '02',
  '2nd': '02',
  two: '02',
  too: '02',
  to: '02',
  do: '02',
  'दो': '02',

  teesra: '03',
  tisra: '03',
  third: '03',
  '3rd': '03',
  three: '03',
  teen: '03',
  tin: '03',
  'तीन': '03',

  chautha: '04',
  fourth: '04',
  '4th': '04',
  four: '04',
  chaar: '04',
  char: '04',
  'चार': '04',

  paanchva: '05',
  panchva: '05',
  fifth: '05',
  '5th': '05',
  five: '05',
  paanch: '05',
  panch: '05',
  'पांच': '05',
  'पाँच': '05',

  chhattha: '06',
  chatha: '06',
  sixth: '06',
  '6th': '06',
  six: '06',
  chhe: '06',
  chhah: '06',
  che: '06',
  'छह': '06',

  saatva: '07',
  satva: '07',
  seventh: '07',
  '7th': '07',
  seven: '07',
  saat: '07',
  sat: '07',
  'सात': '07',

  aathva: '08',
  athva: '08',
  eighth: '08',
  '8th': '08',
  eight: '08',
  aath: '08',
  ath: '08',
  'आठ': '08',

  nauva: '09',
  ninth: '09',
  '9th': '09',
  nine: '09',
  nau: '09',
  no: '09',
  'नौ': '09',

  dasva: '10',
  tenth: '10',
  '10th': '10',
  ten: '10',
  das: '10',
  dus: '10',
  'दस': '10',

  gyaarah: '11',
  gyarah: '11',
  gyrah: '11',
  gyara: '11',
  gyarahva: '11',
  gyaarahva: '11',
  eleven: '11',
  eleventh: '11',
  '11th': '11',
  ग्यारह: '11',

  baarah: '12',
  barah: '12',
  bara: '12',
  baara: '12',
  baarahva: '12',
  barahva: '12',
  twelve: '12',
  twelfth: '12',
  '12th': '12',
  बारह: '12'
};

const DATE_DAY_WORDS = {
  first: 1, '1st': 1, second: 2, '2nd': 2, third: 3, '3rd': 3, fourth: 4, '4th': 4, fifth: 5, '5th': 5,
  sixth: 6, '6th': 6, seventh: 7, '7th': 7, eighth: 8, '8th': 8, ninth: 9, '9th': 9, tenth: 10, '10th': 10,
  eleven: 11, '11th': 11, eleventh: 11, twelve: 12, '12th': 12, twelfth: 12, thirteen: 13, '13th': 13, thirteenth: 13,
  fourteen: 14, '14th': 14, fourteenth: 14, fifteen: 15, '15th': 15, fifteenth: 15, sixteen: 16, '16th': 16, sixteenth: 16,
  seventeen: 17, '17th': 17, seventeenth: 17, eighteen: 18, '18th': 18, eighteenth: 18, nineteen: 19, '19th': 19, nineteenth: 19,
  twenty: 20, '20th': 20, twentieth: 20, '21st': 21, '22nd': 22, '23rd': 23, '24th': 24,
  '25th': 25, '26th': 26, '27th': 27, '28th': 28, '29th': 29, thirty: 30, '30th': 30, '31st': 31,
  pehli: 1, pahli: 1, pehla: 1, pahla: 1, 'पहला': 1, 'पहली': 1,
  doosri: 2, dusri: 2, doosra: 2, dusra: 2, 'दूसरा': 2, 'दूसरी': 2,
  teesri: 3, tisri: 3, teesra: 3, tisra: 3, 'तीसरा': 3, 'तीसरी': 3,
  chauthi: 4, chautha: 4, 'चौथा': 4, 'चौथी': 4,
  paanchvi: 5, panchvi: 5, paanchva: 5, panchva: 5, 'पांचवां': 5, 'पांचवी': 5,
  chhati: 6, chhata: 6, 'छठा': 6, 'छठी': 6,
  saatvi: 7, saatva: 7, 'सातवां': 7, 'सातवीं': 7,
  aathvi: 8, aathva: 8, 'आठवां': 8, 'आठवीं': 8,
  nauvi: 9, nauva: 9, 'नौवां': 9, 'नौवीं': 9,
  dasvi: 10, dasva: 10, 'दसवां': 10, 'दसवीं': 10,
  ek: 1, 'एक': 1,
  do: 2, 'दो': 2,
  teen: 3, tin: 3, 'तीन': 3,
  chaar: 4, char: 4, 'चार': 4,
  paanch: 5, panch: 5, 'पांच': 5, 'पाँच': 5,
  chhah: 6, chhe: 6, che: 6, 'छह': 6,
  saat: 7, sat: 7, 'सात': 7,
  aath: 8, ath: 8, 'आठ': 8,
  nau: 9, no: 9, 'नौ': 9,
  das: 10, dus: 10, 'दस': 10,
  gyaarah: 11, gyarah: 11, gyrah: 11, gyara: 11, 'ग्यारह': 11,
  baarah: 12, barah: 12, bara: 12, baara: 12, 'बारह': 12,
  terah: 13, tera: 13, 'तेरह': 13,
  chaudah: 14, chauda: 14, choudah: 14, 'चौदह': 14,
  pandrah: 15, pandra: 15, 'पंद्रह': 15,
  solah: 16, sola: 16, 'सोलह': 16,
  satrah: 17, satra: 17, 'सत्रह': 17,
  athaarah: 18, atharah: 18, athara: 18, 'अठारह': 18,
  unnis: 19, unees: 19, unnees: 19, 'उन्नीस': 19,
  bees: 20, bis: 20, 'बीस': 20,
  ikkees: 21, ikkis: 21, ikis: 21, 'इक्कीस': 21,
  baees: 22, bais: 22, baies: 22, 'बाईस': 22,
  teis: 23, teees: 23, teies: 23, 'तेईस': 23,
  chaubees: 24, chaubis: 24, chobis: 24, 'चौबीस': 24,
  pachchees: 25, pachees: 25, pachis: 25, pachhis: 25, 'पच्चीस': 25,
  chhabees: 26, chhabbis: 26, chhabis: 26, 'छब्बीस': 26,
  sattaees: 27, sattais: 27, satais: 27, 'सत्ताईस': 27,
  atthaees: 28, atthais: 28, athais: 28, 'अट्ठाईस': 28,
  untees: 29, untis: 29, 'उनतीस': 29,
  tees: 30, tis: 30, 'तीस': 30,
  ikatees: 31, ikattis: 31, ikatis: 31, iktis: 31, 'इकतीस': 31
};

const ENGLISH_NUMBER_WORDS = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9,
  ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16,
  seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50,
  sixty: 60, seventy: 70, eighty: 80, ninety: 90
};

const EMAIL_TENS = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };
const EMAIL_ONES = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9 };

const parseSpokenYear = (text) => {
  const num4 = text.match(/\b(1[89]\d{2}|20\d{2})\b/);
  if (num4) return { year: parseInt(num4[1], 10), matched: num4[0] };

  // Spoken English compound years: "twenty twenty five", "twenty twenty-five", "twenty twenty six", "twenty twenty", "nineteen ninety five"
  const compYear = text.match(/\b(twenty|nineteen)[\s-]+(twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|zero|[0-9]{1,2})(?:[\s-]+([a-z0-9]+))?\b/i);
  if (compYear) {
    const century = compYear[1].toLowerCase() === 'twenty' ? 2000 : 1900;
    const tensWord = compYear[2].toLowerCase();
    const onesWord = compYear[3] ? compYear[3].toLowerCase() : null;
    const TENS = {
      ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19,
      twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, zero: 0, '0': 0
    };
    const ONES = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, zero: 0, '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, '6': 6, '7': 7, '8': 8, '9': 9 };

    let sub = 0;
    if (/^\d+$/.test(tensWord)) {
      sub = parseInt(tensWord, 10);
    } else if (TENS[tensWord] !== undefined) {
      sub = TENS[tensWord];
      if (onesWord) {
        if (/^\d+$/.test(onesWord)) sub += parseInt(onesWord, 10);
        else if (ONES[onesWord] !== undefined) sub += ONES[onesWord];
      }
    }
    if (sub > 0 || century === 2000) {
      return { year: century + sub, matched: compYear[0] };
    }
  }

  const doHazar = text.match(/\b(?:do\s+hazaar|do\s+hazar|do\s+hajar)\s*([a-z0-9\u0900-\u097F]+)?\b/i);
  if (doHazar) {
    let year = 2000;
    const extra = doHazar[1] ? doHazar[1].toLowerCase() : null;
    if (extra) {
      if (/^\d+$/.test(extra)) year += parseInt(extra, 10);
      else if (HINDI_YEAR_WORDS[extra]) year += HINDI_YEAR_WORDS[extra];
      else if (DATE_DAY_WORDS[extra]) year += DATE_DAY_WORDS[extra];
      else if (ENGLISH_NUMBER_WORDS[extra]) year += ENGLISH_NUMBER_WORDS[extra];
    }
    return { year, matched: doHazar[0] };
  }

  const unnisSau = text.match(/\b(?:unnis|unees|unnees)\s+sau\s*([a-z0-9\u0900-\u097F]+)?\b/i);
  if (unnisSau) {
    let year = 1900;
    const extra = unnisSau[1] ? unnisSau[1].toLowerCase() : null;
    if (extra) {
      if (/^\d+$/.test(extra)) year += parseInt(extra, 10);
      else if (HINDI_YEAR_WORDS[extra]) year += HINDI_YEAR_WORDS[extra];
      else if (DATE_DAY_WORDS[extra]) year += DATE_DAY_WORDS[extra];
    }
    return { year, matched: unnisSau[0] };
  }

  const twoThousand = text.match(/\btwo\s+thousand(?:\s+and)?\s*([a-z0-9]+)?\b/i);
  if (twoThousand) {
    let year = 2000;
    const extra = twoThousand[1] ? twoThousand[1].toLowerCase() : null;
    if (extra) {
      if (/^\d+$/.test(extra)) year += parseInt(extra, 10);
      else if (DATE_DAY_WORDS[extra]) year += DATE_DAY_WORDS[extra];
      else if (ENGLISH_NUMBER_WORDS[extra]) year += ENGLISH_NUMBER_WORDS[extra];
    }
    return { year, matched: twoThousand[0] };
  }

  return null;
};

const GENDER_MAP = {
  male: ['male', 'mail', 'mel', 'mayle', 'purush', 'm', 'aadmi', 'man', 'boy', 'mard', 'gentleman', 'पुरुष', 'मेल', 'मर्द'],
  female: ['female', 'femal', 'mahila', 'f', 'aurat', 'stri', 'woman', 'girl', 'lady', 'ladies', 'ladki', 'kanya', 'महिला', 'स्त्री', 'फीमेल', 'औरत'],
  other: ['other', 'anya', 'transgender', 'kinnar', 'teesra', 'trans', 'अन्य', 'ट्रांसजेंडर']
};

// -------------------------------------------------------------------
// Phonetic Transliteration & Semantic Synonym Mappings
// -------------------------------------------------------------------
const DEVANAGARI_TO_LATIN = {
  'अ': 'a', 'आ': 'aa', 'इ': 'i', 'ई': 'ee', 'उ': 'u', 'ऊ': 'oo', 'ऋ': 'ri',
  'ए': 'e', 'ऐ': 'ai', 'ओ': 'o', 'औ': 'au', 'अं': 'an', 'अः': 'ah',
  'क': 'k', 'ख': 'kh', 'ग': 'g', 'घ': 'gh', 'ङ': 'ng',
  'च': 'ch', 'छ': 'chh', 'ज': 'j', 'झ': 'jh', 'ञ': 'ny',
  'ट': 't', 'ठ': 'th', 'ड': 'd', 'ढ': 'dh', 'ण': 'n',
  'त': 't', 'थ': 'th', 'द': 'd', 'ध': 'dh', 'न': 'n',
  'प': 'p', 'फ': 'f', 'ब': 'b', 'भ': 'bh', 'म': 'm',
  'य': 'y', 'र': 'r', 'ल': 'l', 'व': 'v', 'श': 'sh', 'ष': 'sh', 'स': 's', 'ह': 'h',
  'ा': 'a', 'ि': 'i', 'ी': 'i', 'ु': 'u', 'ू': 'u', 'ृ': 'ri',
  'े': 'e', 'ै': 'ai', 'ो': 'o', 'ौ': 'au', 'ं': 'n', 'ँ': 'n', '्': '',
  '०': '0', '१': '1', '२': '2', '३': '3', '४': '4', '५': '5', '६': '6', '७': '7', '८': '8', '९': '9'
};

function transliterateText(str = '') {
  if (!str) return '';
  let out = '';
  for (const ch of String(str)) {
    out += DEVANAGARI_TO_LATIN[ch] !== undefined ? DEVANAGARI_TO_LATIN[ch] : ch;
  }
  return out.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
}

function consonantFingerprint(str = '') {
  return transliterateText(str)
    .replace(/[aeiouy\s]/g, '');
}

const COMMON_SELECT_SYNONYMS = {
  // Police & Law Enforcement Classifications
  'निगरानी बदमाश': ['nigrani', 'nigrani badmash', 'surveillance', 'surveillance badmash', 'nigraani', 'nigraani badmash', 'surveilance'],
  'गुंडा बदमाश': ['gunda', 'goonda', 'gunda badmash', 'goonda badmash', 'gunde', 'gundon', 'goondaism'],
  'आदतन अपराधी': ['aadatan', 'adatan', 'apradhi', 'habitual', 'habitual offender', 'adatan apradhi', 'aadatana apradhi', 'abhyast'],
  // Statuses
  'ACTIVE': ['active', 'सक्रिय', 'sakriya', 'chalu', 'chalu hai', 'एक्टिव', 'active hai'],
  'JAIL': ['jail', 'in jail', 'जेल', 'जेल में', 'jel', 'bandi', 'prisons', 'jail me', 'karavas', 'andar hai'],
  'ABSCONDING': ['absconding', 'फरार', 'farar', 'bhagoda', 'bhag gaya', 'absconded', 'gayab', 'lapata'],
  // Common Genders & Homophones
  'MALE': ['male', 'mail', 'mel', 'mayle', 'purush', 'm', 'aadmi', 'man', 'boy', 'mard', 'gentleman', 'पुरुष', 'मेल', 'मर्द'],
  'FEMALE': ['female', 'femal', 'mahila', 'f', 'aurat', 'stri', 'woman', 'girl', 'lady', 'ladies', 'ladki', 'kanya', 'महिला', 'स्त्री', 'फीमेल', 'औरत'],
  'TRANSGENDER': ['other', 'anya', 'transgender', 'kinnar', 'teesra', 'trans', 'अन्य', 'ट्रांसजेंडर'],
  'INTERSEX': ['intersex', 'inter sex', 'inter-sex'],
  'male': ['male', 'mail', 'mel', 'mayle', 'purush', 'm', 'aadmi', 'man', 'boy', 'mard', 'gentleman', 'पुरुष', 'मेल', 'मर्द'],
  'female': ['female', 'femal', 'mahila', 'f', 'aurat', 'stri', 'woman', 'girl', 'lady', 'ladies', 'ladki', 'kanya', 'महिला', 'स्त्री', 'फीमेल', 'औरत'],
  'other': ['other', 'anya', 'transgender', 'kinnar', 'teesra', 'trans', 'अन्य', 'ट्रांसजेंडर'],
  'intersex': ['intersex', 'inter sex', 'inter-sex'],
  'Male': ['male', 'mail', 'mel', 'mayle', 'purush', 'm', 'aadmi', 'man', 'boy', 'mard', 'gentleman', 'पुरुष', 'मेल', 'मर्द'],
  'Female': ['female', 'femal', 'mahila', 'f', 'aurat', 'stri', 'woman', 'girl', 'lady', 'ladies', 'ladki', 'kanya', 'महिला', 'स्त्री', 'फीमेल', 'औरत'],
  'Other': ['other', 'anya', 'transgender', 'kinnar', 'teesra', 'trans', 'अन्य', 'ट्रांसजेंडर'],
  'Intersex': ['intersex', 'inter sex', 'inter-sex']
};

export class AnswerProcessor {
  /**
   * Rule BR-ANS-CORRECT: Conversational Voice Correction ("Nahi, Yeh Galat Hai").
   * Detects verbal self-corrections and in-flight updates in Hindi, English, and Hinglish.
   * e.g.
   * - "Nahi, Rajesh nahi Ramesh" -> "Ramesh"
   * - "Rajesh nahi Ramesh hai" -> "Ramesh"
   * - "Number 9826 nahi 9827 hai" -> "9827"
   * - "Nahi 9827" -> "9827"
   * - "Sorry Ramesh" -> "Ramesh"
   * - "Galat hai Ramesh" -> "Ramesh"
   * - "Ye galat hai Ramesh likho" -> "Ramesh"
   * - "Rajesh ke badle Ramesh" -> "Ramesh"
   * - "नहीं राजेश नहीं रमेश" -> "रमेश"
   * - "नंबर 9826 नहीं 9827 है" -> "9827"
   *
   * @param {string} transcript Raw utterance
   * @param {object} [field] Active field context
   * @returns {string} Extracted corrected value, or original transcript if no correction pattern matched
   */
  static extractCorrection(transcript = '', field = null) {
    if (!transcript || typeof transcript !== 'string') return '';
    let text = transcript.trim();

    // 0. Protect boolean questions / standalone negatives
    // If user simply said "nahi", "no", "नहीं" on a boolean/confirm field, that's not a correction
    if (/^(?:nahi|nahin|no|nope|not|नहीं|ना)$/i.test(text)) {
      return text;
    }

    const words = text.split(/\s+/);
    const isLongNarrative =
      (field?.tagName?.toLowerCase() === 'textarea' ||
        field?.type?.toLowerCase() === 'textarea' ||
        field?.inputType === 'textarea') &&
      words.length >= 8 &&
      !/^(?:nahi|nahin|नहीं|no|sorry|galat|galti\s+se|गलत|गलती|wrong|instead\s+of)/i.test(text);

    if (isLongNarrative) {
      return text;
    }

    // 1. Contrastive pattern: "<old_val> (nahi|नहीं|ke badle|ke jagah|ke sthan par|instead of|rather than|not) <new_val> [suffix]"
    // e.g. "Rajesh nahi Ramesh", "nahi Rajesh nahi Ramesh", "mera naam Rajesh nahi Ramesh hai"
    // e.g. "number 9826 nahi 9827 hai", "9826 nahi 9827"
    // e.g. "Doctor Sharma nahi Doctor Verma"
    // e.g. "Bhilai ke badle Raipur"
    const contrastiveRegex = /(?:^|.*?\b)(?:nahi\s+|nahin\s+|नहीं\s+|sorry\s+|no\s+)?([a-zA-Z0-9\u0900-\u097F\s]+?)\s+(?:nahi|nahin|नहीं|ke\s+badle|ke\s+jagah|ke\s+sthan\s+par|के\s+बदले|के\s+जगह|के\s+स्थान\s+पर|instead\s+of|rather\s+than|not)\s+([a-zA-Z0-9\u0900-\u097F\s]+?)(?:\s+hai|\s+h|\s+likho|\s+karo|\s+rakho|\s+hai\s+ye|\s+kijiye|\s+hoga|\s+rakhiye|\s+है|\s+लिखो|\s+करो|\s+होगा)?$/i;

    const contrastMatch = text.match(contrastiveRegex);
    if (contrastMatch && contrastMatch[2]) {
      const candidateNew = contrastMatch[2].trim();
      if (candidateNew && !/^(?:hai|h|hoga|tha|the|thi|है|हूँ|था|थी)$/i.test(candidateNew)) {
        return candidateNew;
      }
    }

    // 2. Mistake announcement pattern: "galti se <old> bol diya <new> hai" / "by mistake I said <old> <new> hai"
    const mistakeTwoValRegex = /(?:galti\s+se|by\s+mistake|mistakenly)\s+(?:I\s+|maine\s+)?(?:bola\s+|bol\s+diya\s+|said\s+)?([a-zA-Z0-9\u0900-\u097F]+)[,\s]*(?:bola|bol\s+diya|said)?[,\s]*(?:it\s+is\s+|ye\s+hai\s+|actual\s+is\s+|nahi\s+|,)?\s*([a-zA-Z0-9\u0900-\u097F]+)(?:\s+hai|\s+है)?$/i;
    const mistakeMatch = text.match(mistakeTwoValRegex);
    if (mistakeMatch && mistakeMatch[2]) {
      const candidateNew = mistakeMatch[2].trim();
      if (candidateNew && !/^(?:hai|h|hoga|tha|the|thi|है|हूँ|था|थी)$/i.test(candidateNew)) {
        return candidateNew;
      }
    }

    // 3. Direct correction prefixes:
    // e.g. "Nahi Ramesh", "Nahi 9827", "Sorry Ramesh", "Galat hai Ramesh", "Ye galat hai Ramesh likho",
    // "Wrong it is Ramesh", "नहीं रमेश", "गलत है रमेश"
    const directPrefixRegex = /^(?:nahi|nahin|नहीं|no|sorry|galat\s+hai|ye\s+galat\s+hai|yeh\s+galat\s+hai|galat\s+tha|गलत\s+है|यह\s+गलत\s+है|wrong|incorrect)\s*[,.]?\s*(?:likho\s+|darj\s+karo\s+|it\s+is\s+|mera\s+naam\s+|naam\s+|number\s+|actual\s+is\s+)?([a-zA-Z0-9\u0900-\u097F\s]+?)(?:\s+hai|\s+h|\s+likho|\s+rakho|\s+hai\s+ye|\s+है)?$/i;

    const directMatch = text.match(directPrefixRegex);
    if (directMatch && directMatch[1]) {
      const candidateNew = directMatch[1].trim();
      if (candidateNew && !/^(?:hai|h|hoga|tha|the|thi|है|हूँ|था|थी)$/i.test(candidateNew)) {
        return candidateNew;
      }
    }

    // 4. "Not <old> but <new>" or "Not <old> <new>"
    const notButRegex = /^(?:no\s+)?not\s+([a-zA-Z0-9\u0900-\u097F\s]+?)\s+(?:but\s+)?([a-zA-Z0-9\u0900-\u097F\s]+?)(?:\s+please|\s+instead|\s+hai)?$/i;
    const notButMatch = text.match(notButRegex);
    if (notButMatch && notButMatch[2]) {
      const candidateNew = notButMatch[2].trim();
      if (candidateNew && !/^(?:hai|h|hoga|tha|the|thi|है|हूँ|था|थी)$/i.test(candidateNew)) {
        return candidateNew;
      }
    }

    return text;
  }

  /**
   * Rule BR-ANS-01: Strips conversational prefixes and suffixes in EN, HI, and Hinglish.
   * @param {string} transcript
   * @returns {string}
   */
  static stripFiller(transcript = '') {
    if (!transcript || typeof transcript !== 'string') return '';
    let text = transcript.trim();

    // 0. Strip conversational affirmation starters (हां, हां जी, yes, haan, haan ji, ok, theek hai)
    text = text.replace(/^(?:हां\s+जी|हाँ\s+जी|हांजी|हाँजी|haan\s*ji|हां|हाँ|haan|yes|ji\s+haan|जी\s+हाँ|जी\s+हां|जी|ji|ok|okay|theek\s+hai|ठीक\s+है)\s*[,|।.\-]?\s*/i, '');

    // 1. Extract core entity from conversational residence/origin statements:
    // e.g. "मैं रायपुर में रहता हूं" -> "रायपुर", "main raipur me rehta hoon" -> "raipur"
    const resMatch = text.match(/^(?:मैं|ham|hum|main)\s+(?:bhi\s+)?(.+?)\s+(?:में\s+रहता\s+(?:हूँ|हूं|हु)|में\s+रहती\s+(?:हूँ|हूं|हु)|में\s+रहते\s+हैं|me\s+rehta\s+(?:hoon|hu)|me\s+rehti\s+(?:hoon|hu)|se\s+(?:hoon|hu|hain)|se\s+hai|में\s+है|me\s+hai|ka\s+rehne\s+wala\s+hu|का\s+रहने\s+वाला\s+हूँ)$/i);
    if (resMatch && resMatch[1]) {
      text = resMatch[1].trim();
    }

    // 2. District conversational prefixes and suffixes:
    // e.g. "मेरा जिला रायपुर है" -> "रायपुर", "रायपुर जिला है" -> "रायपुर", "जिला बिलासपुर" -> "बिलासपुर"
    const distPrefixMatch = text.match(/^(?:मेरा\s+जिला|जिला|mera\s+district|district)\s+(?:hai\s+)?(.+?)(?:\s+hai|\s+है)?$/i);
    if (distPrefixMatch && distPrefixMatch[1]) {
      text = distPrefixMatch[1].trim();
    }
    const distSuffixMatch = text.match(/^(.+?)\s+(?:जिला|district)(?:\s+hai|\s+है)?$/i);
    if (distSuffixMatch && distSuffixMatch[1]) {
      text = distSuffixMatch[1].trim();
    }

    // 3. Police Station conversational prefixes:
    // e.g. "मेरा थाना दुर्ग है" -> "दुर्ग थाना", "थाना दुर्ग" -> "दुर्ग थाना"
    const thanaPrefixMatch = text.match(/^(?:मेरा\s+थाना|थाना|mera\s+thana)\s+(?:hai\s+)?(.+?)(?:\s+hai|\s+है)?$/i);
    if (thanaPrefixMatch && thanaPrefixMatch[1]) {
      const coreThana = thanaPrefixMatch[1].trim();
      text = coreThana.includes('थाना') || coreThana.toLowerCase().includes('thana') ? coreThana : `${coreThana} थाना`;
    }

    // 4. English conversational prefixes
    text = text.replace(
      /^(?:my\s+(?:full\s+)?(?:name|mobile(?:\s+number)?|phone(?:\s+number)?|contact(?:\s+number)?|email(?:\s+address)?|address|dob|date\s+of\s+birth)\s+is|it\s+is|this\s+is|write\s+down|enter|please\s+enter|my\s+answer\s+is|i\s+am)\s+/i,
      ''
    );

    // 5. Hindi / Hinglish conversational prefixes (handles optional "hai" after field name)
    text = text.replace(
      /^(?:mera\s+(?:poora\s+)?(?:naam|mobile(?:\s+number)?|phone(?:\s+number)?|number|dob|janam\s+tithi|janam\s+din|pata|address)(?:\s+hai)?|likho|darj\s+karo|yeh\s+hai|kripya\s+likhein|mera\s+hai)\s+/i,
      ''
    );

    // 5b. Strip FIR / Crime / Case conversational prefixes: e.g. "अपराध क्रमांक 45/2024", "crime number 45 by 2024"
    text = text.replace(
      /^(?:अपराध\s*(?:क्रमांक|संख्या|नंबर)?|crime\s*(?:number|no|num)?|fir\s*(?:number|no|num)?|केस\s*(?:नंबर|क्रमांक)?|case\s*(?:number|no|num)?|प्रकरण\s*(?:क्रमांक|संख्या)?)\s*(?:hai|है)?\s*[:\-]?\s*/i,
      ''
    );

    // 6. Trailing colloquial fillers
    text = text.replace(/\s+(?:hai|h|please|tha|the|thi|ji|sir|madam|है|हूँ|हूं)$/i, '');

    return text.trim();
  }

  /**
   * Identifies verbal skip commands in English, Hindi, and Hinglish.
   * @param {string} text
   * @param {object} [field]
   * @returns {boolean}
   */
  static isSkipCommand(text = '', field = null) {
    if (!text || typeof text !== 'string') return false;
    const clean = text.toLowerCase().trim().replace(/[.,!?;:]/g, '');

    // If target field has an explicit option matching this spoken text (e.g. option 'None' or 'No'),
    // it is an intentional answer selection, NOT a skip command!
    if (field && Array.isArray(field.options) && field.options.length > 0) {
      const hasMatchingOption = field.options.some((opt) => {
        const val = String(opt.value || '').toLowerCase().trim();
        const lbl = String(opt.label || '').toLowerCase().trim();
        return clean === val || clean === lbl || clean.includes(val) || clean.includes(lbl);
      });
      if (hasMatchingOption) {
        return false;
      }
    }

    const skipPhrases = [
      'skip',
      'skip it',
      'leave it',
      'next',
      'pass',
      'nothing',
      'none',
      'nahi',
      'nahin',
      'no',
      'nahi chahiye',
      'chhod do',
      'chod do',
      'aage badho',
      'kuch nahi',
      'kuch nahin',
      'na',
      'not required',
      'dont want',
      'i dont know',
      'नहीं',
      'छोड़ दो',
      'आगे बढ़ो',
      'कुछ नहीं'
    ];
    return skipPhrases.some(
      (sp) => clean === sp || clean.startsWith(sp + ' ')
    );
  }

  /**
   * Rule BR-ANS-02: Converts spoken digit words and repetition multipliers to numeric strings.
   * @param {string} text
   * @returns {string}
   */
  static spokenToDigits(text = '') {
    if (!text || typeof text !== 'string') return '';
    let result = text.toLowerCase();

    // Handle multipliers: "double five" -> "55", "triple zero" -> "000"
    result = result.replace(/\b(?:double|dabal)\s+([a-z0-9\u0900-\u097F]+)\b/gi, (match, word) => {
      const digit = DIGIT_WORDS[word] || word;
      return `${digit}${digit}`;
    });

    result = result.replace(/\b(?:triple|tribal)\s+([a-z0-9\u0900-\u097F]+)\b/gi, (match, word) => {
      const digit = DIGIT_WORDS[word] || word;
      return `${digit}${digit}${digit}`;
    });

    // Tokenize and replace individual digit words
    const tokens = result.split(/\s+/);
    const convertedTokens = tokens.map((token) => DIGIT_WORDS[token] || token);
    result = convertedTokens.join(' ');

    // If string consists mostly of digits separated by whitespace, collapse spaces
    if (/^[\d\s]+$/.test(result)) {
      return result.replace(/\s+/g, '');
    }

    // Clean whitespace inside numeric sequences (e.g., "98210 12345" -> "9821012345")
    return result.replace(/(\d)\s+(\d)/g, '$1$2').replace(/(\d)\s+(\d)/g, '$1$2');
  }

  /**
   * Rule BR-ANS-03: Normalizes spoken dates to standard ISO YYYY-MM-DD.
   * Universal Date Resolution supporting EN, HI, Hinglish, ordinals,
   * numeric tokens, day-words, and natural conversational phrasing.
   * @param {string} text
   * @returns {string}
   */
  static normalizeDate(text = '') {
    if (!text || typeof text !== 'string') return '';
    let clean = text.toLowerCase().trim();

    // Already standard ISO YYYY-MM-DD
    if (/^\d{4}-\d{2}-\d{2}$/.test(clean)) {
      return clean;
    }

    // Standard DD/MM/YYYY, DD-MM-YYYY, or DD.MM.YYYY
    const dmyMatch = clean.match(/^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{4})$/);
    if (dmyMatch) {
      const day = dmyMatch[1].padStart(2, '0');
      const month = dmyMatch[2].padStart(2, '0');
      const year = dmyMatch[3];
      return `${year}-${month}-${day}`;
    }

    // Strip conversational preamble
    clean = clean.replace(
      /^(?:it\s+is|my\s+date\s+of\s+birth\s+is|my\s+dob\s+is|mera\s+dob\s+hai|meri\s+janam\s+tithi\s+hai|janam\s+tithi|janam\s+din|born\s+on|date\s+is)\s+/i,
      ''
    );

    // Normalize speech recognition quirks ("0 to" -> "0 2", "to fab" -> "2 feb", "to to" -> "2 2")
    clean = clean
      .replace(/\b0\s+to\b/g, '0 2')
      .replace(/\bzero\s+to\b/g, '0 2')
      .replace(/\bto\s+to\b/g, '2 2')
      .replace(/\bto\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/g, '2 $1');

    // Remove filler noise words: of the, of, the, tarikh, tareekh, tithi, date, mahina, month, saal, year, ko
    clean = clean
      .replace(/\b(?:of\s+the|of|the|tarikh|tareekh|tithi|date|mahina|month|saal|year|ko)\b/g, ' ')
      .replace(/[\/\-\.,]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    // 1. Extract Spoken or Numeric Year
    let year = null;
    const yearResult = parseSpokenYear(clean);
    if (yearResult) {
      year = yearResult.year;
      clean = clean.replace(yearResult.matched, ' ').replace(/\s+/g, ' ').trim();
    }

    // 2. Extract Named Calendar Month first (e.g., "feb", "farvari", "august")
    let month = null;
    const sortedCalendarMonths = Object.entries(CALENDAR_MONTHS).sort((a, b) => b[0].length - a[0].length);
    for (const [mName, mCode] of sortedCalendarMonths) {
      const regex = /[\u0900-\u097F]/.test(mName)
        ? new RegExp(`(?:^|[^a-zA-Z0-9\\u0900-\\u097F])${mName}(?=[^a-zA-Z0-9\\u0900-\\u097F]|$)`, 'i')
        : new RegExp(`\\b${mName}\\b`, 'i');
      if (regex.test(clean)) {
        month = mCode;
        clean = clean.replace(regex, ' ').replace(/\s+/g, ' ').trim();
        break;
      }
    }

    // 3. Normalize ordinal numbers and words in remaining text
    clean = clean.replace(/\b(\d{1,2})(?:st|nd|rd|th)\b/gi, '$1');

    const words = clean.split(/\s+/).filter(Boolean);
    const convertedTokens = words.map((w) => {
      if (DATE_DAY_WORDS[w] !== undefined) return String(DATE_DAY_WORDS[w]);
      if (DIGIT_WORDS[w] !== undefined) return String(DIGIT_WORDS[w]);
      return w;
    });
    clean = convertedTokens.join(' ');

    // 4. Extract all remaining numbers from clean string
    const numbers = (clean.match(/\d+/g) || []).map(Number);
    let day = null;

    if (month !== null && year !== null) {
      if (numbers.length > 0) {
        day = numbers[0];
      }
    } else if (month !== null && year === null) {
      if (numbers.length >= 2) {
        if (numbers[1] >= 1000) {
          day = numbers[0];
          year = numbers[1];
        } else if (numbers[0] >= 1000) {
          year = numbers[0];
          day = numbers[1];
        } else {
          day = numbers[0];
          year = numbers[1] <= 30 ? 2000 + numbers[1] : 1900 + numbers[1];
        }
      } else if (numbers.length === 1) {
        day = numbers[0];
      }
    } else if (month === null && year !== null) {
      if (numbers.length >= 2) {
        const [n1, n2] = numbers;
        if (n1 > 12 && n2 <= 12) {
          day = n1;
          month = String(n2).padStart(2, '0');
        } else if (n2 > 12 && n1 <= 12) {
          day = n2;
          month = String(n1).padStart(2, '0');
        } else {
          // Standard DD MM format
          day = n1;
          month = String(n2).padStart(2, '0');
        }
      }
    } else {
      if (numbers.length >= 3) {
        if (numbers[0] >= 1000) {
          // YYYY MM DD
          year = numbers[0];
          month = String(numbers[1]).padStart(2, '0');
          day = numbers[2];
        } else if (numbers[2] >= 1000) {
          // DD MM YYYY
          year = numbers[2];
          const [n1, n2] = numbers;
          if (n1 > 12 && n2 <= 12) {
            day = n1;
            month = String(n2).padStart(2, '0');
          } else if (n2 > 12 && n1 <= 12) {
            day = n2;
            month = String(n1).padStart(2, '0');
          } else {
            day = n1;
            month = String(n2).padStart(2, '0');
          }
        } else {
          const yrNum = numbers[2];
          year = yrNum <= 30 ? 2000 + yrNum : 1900 + yrNum;
          day = numbers[0];
          month = String(numbers[1]).padStart(2, '0');
        }
      }
    }

    if (day !== null && month !== null && year !== null) {
      const d = parseInt(day, 10);
      const m = parseInt(month, 10);
      const y = parseInt(year, 10);
      if (d >= 1 && d <= 31 && m >= 1 && m <= 12 && y >= 1800 && y <= 2100) {
        return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      }
    }

    // Fallback: try Date.parse only if text is a comprehensive date string containing a 4-digit year
    if (clean.length >= 6 && /\b(19\d{2}|20\d{2})\b/.test(clean)) {
      const parsedTimestamp = Date.parse(text);
      if (!Number.isNaN(parsedTimestamp)) {
        const d = new Date(parsedTimestamp);
        return d.toISOString().split('T')[0];
      }
    }

    return text.trim();
  }

  /**
   * Extracts a single date component (day, month, or year) from spoken answer.
   * Enables conversational multi-step date gathering (Day in num -> Month in num -> Year in num).
   * Supports digit words ("one two" -> 12, "two zero zero four" -> 2004), single words ("two"), and names ("feb").
   * @param {string} text
   * @param {'day' | 'month' | 'year'} type
   * @returns {string | number | null}
   */
  static extractDateComponent(text, type) {
    if (!text || typeof text !== 'string') return null;
    let raw = text.toLowerCase().trim();

    // Check spoken year phrases first if type is year
    if (type === 'year') {
      const yr = parseSpokenYear(raw);
      if (yr) return yr.year;
    }

    // Convert spoken compound numbers and digit words: "twenty three" -> "23", "gyaarah" -> "11", "two" -> "2"
    let clean = SpeechFormatter.convertNumbers(raw);
    clean = AnswerProcessor.spokenToDigits(clean);

    if (type === 'day') {
      clean = clean.replace(/^(?:my\s+day\s+is|tareekh\s+hai|tarikh\s+hai|day\s+is|din\s+hai|date\s+is)\s+/i, '');
      clean = clean.replace(/\b(?:tarikh|tareekh|din|day|date|janam|tithi|ko)\b/g, ' ').trim();
      clean = clean.replace(/\b(\d{1,2})(?:st|nd|rd|th)\b/gi, '$1');

      // 1. Check numbers: 1 to 31
      const numMatch = clean.match(/\b([1-9]|[0-2]\d|3[01])\b/);
      if (numMatch) {
        const d = parseInt(numMatch[1], 10);
        if (d >= 1 && d <= 31) return String(d).padStart(2, '0');
      }

      // 2. Check word mapping: "twelve", "fifteenth", etc.
      const words = clean.split(/\s+/).filter(Boolean);
      for (const w of words) {
        if (DATE_DAY_WORDS[w] !== undefined && DATE_DAY_WORDS[w] <= 31) {
          return String(DATE_DAY_WORDS[w]).padStart(2, '0');
        }
      }
      return null;
    }

    if (type === 'month') {
      clean = clean.replace(/^(?:my\s+month\s+is|mahina\s+hai|month\s+is)\s+/i, '');
      clean = clean.replace(/\b(?:mahina|month|ka)\b/g, ' ').trim();

      // Check named months first (e.g. "february", "farvari", "march", "अगस्त")
      for (const [mName, mCode] of Object.entries(MONTH_NAMES)) {
        const regex = /[\u0900-\u097F]/.test(mName)
          ? new RegExp(`(?:^|[^a-zA-Z0-9\\u0900-\\u097F])${mName}(?=[^a-zA-Z0-9\\u0900-\\u097F]|$)`, 'i')
          : new RegExp(`\\b${mName}\\b`, 'i');
        if (regex.test(clean)) return mCode;
      }

      clean = clean.replace(/\b(\d{1,2})(?:st|nd|rd|th)\b/gi, '$1');

      // Check numeric month: 1 to 12
      const numMatch = clean.match(/\b([1-9]|0[1-9]|1[0-2])\b/);
      if (numMatch) {
        const m = parseInt(numMatch[1], 10);
        if (m >= 1 && m <= 12) return String(m).padStart(2, '0');
      }

      const words = clean.split(/\s+/).filter(Boolean);
      for (const w of words) {
        if (DATE_DAY_WORDS[w] !== undefined && DATE_DAY_WORDS[w] <= 12) {
          return String(DATE_DAY_WORDS[w]).padStart(2, '0');
        }
      }
      return null;
    }

    if (type === 'year') {
      // Check 4-digit number first: 1800-2099
      const num4 = clean.match(/\b(1[89]\d{2}|20\d{2})\b/);
      if (num4) return parseInt(num4[1], 10);

      // Check if text has a month name (e.g. "22 sep")
      const hasMonthName = Object.keys(MONTH_NAMES).some((m) => new RegExp(`\\b${m}\\b`, 'i').test(raw));
      if (!hasMonthName) {
        // In isolated year step, 2-digit number (e.g. "98" -> 1998, "26" -> 2026) is year
        const num2 = clean.match(/\b(\d{2})\b/);
        if (num2) {
          const val = parseInt(num2[1], 10);
          return val <= 35 ? 2000 + val : 1900 + val;
        }
      } else {
        // If month name is present, only treat 2-digit number as year if there are at least two numbers (e.g. "22 sep 26")
        const allNums = clean.match(/\b\d{1,2}\b/g);
        if (allNums && allNums.length >= 2) {
          const val = parseInt(allNums[allNums.length - 1], 10);
          return val <= 35 ? 2000 + val : 1900 + val;
        }
      }
      return null;
    }

    return null;
  }

  /**
   * Fuzzy matches spoken text against a candidate list of options.
   * Supports:
   * - Ordinal and numeric selection (Devanagari, Hindi Roman, English digits)
   * - Command prefix stripping ("choose", "select", "chuno", "opt for")
   * - Bilingual synonym dictionaries (Police & enterprise terminology)
   * - Automatic Devanagari <-> Latin phonetic transliteration & consonant fingerprinting
   * - Substring, token overlap, and Levenshtein similarity
   * @param {string} text
   * @param {Array<object>} options
   * @returns {string | null}
   */
  static fuzzyMatchOption(text = '', options = []) {
    if (!text || !Array.isArray(options) || options.length === 0) return null;
    const clean = String(text).toLowerCase().trim();
    if (!clean) return null;

    // 0. Ordinal & Number Selection (e.g., "pehla", "पहला", "first", "option 2", "2", "dusra")
    const ORDINAL_MAP = {
      // 1st
      '1': 0, '1st': 0, first: 0, pehla: 0, pahla: 0, pehli: 0, pahli: 0, 'पहला': 0, 'पहली': 0, ek: 0, 'एक': 0,
      // 2nd
      '2': 1, '2nd': 1, second: 1, doosra: 1, dusra: 1, doosri: 1, dusri: 1, 'दूसरा': 1, 'दूसरी': 1, do: 1, 'दो': 1,
      // 3rd
      '3': 2, '3rd': 2, third: 2, teesra: 2, tisra: 2, teesri: 2, tisri: 2, 'तीसरा': 2, 'तीसरी': 2, teen: 2, tin: 2, 'तीन': 2,
      // 4th
      '4': 3, '4th': 3, fourth: 3, chautha: 3, chauthi: 3, 'चौथा': 3, 'चौथी': 3, chaar: 3, char: 3, 'चार': 3,
      // 5th
      '5': 4, '5th': 4, fifth: 4, paanchva: 4, panchva: 4, paanchvi: 4, 'पांचवां': 4, 'पांचवी': 4, paanch: 4, panch: 4, 'पांच': 4,
      // 6th
      '6': 5, '6th': 5, sixth: 5, chhattha: 5, chatha: 5, 'छठा': 5, chhe: 5, chhah: 5, 'छह': 5,
      // 7th
      '7': 6, '7th': 6, seventh: 6, saatva: 6, saat: 6, 'सातवां': 6, 'सात': 6,
      // 8th
      '8': 7, '8th': 7, eighth: 7, aathva: 7, aath: 7, 'आठवां': 7, 'आठ': 7,
      // 9th
      '9': 8, '9th': 8, ninth: 8, nauva: 8, nau: 8, 'नौवां': 8, 'नौ': 8,
      // 10th
      '10': 9, '10th': 9, tenth: 9, dasva: 9, das: 9, dus: 9, 'दसवां': 9, 'दस': 9,
      // Last
      last: options.length - 1, aakhiri: options.length - 1, akhiri: options.length - 1,
      antim: options.length - 1, 'आखिरी': options.length - 1, 'अंतिम': options.length - 1
    };

    // Check direct word match in ORDINAL_MAP
    if (ORDINAL_MAP[clean] !== undefined && options[ORDINAL_MAP[clean]]) {
      return options[ORDINAL_MAP[clean]].value;
    }

    // Check if clean starts or ends with an ordinal token (e.g. "pehla option", "option 2")
    const words = clean.split(/\s+/);
    for (const w of words) {
      if (ORDINAL_MAP[w] !== undefined && options[ORDINAL_MAP[w]]) {
        return options[ORDINAL_MAP[w]].value;
      }
    }

    // Check pattern "option 1", "vikalp 2", "number 3", "no 1"
    const numPatternMatch = clean.match(/(?:option|vikalp|number|no\.?|choice|point)\s*([0-9]+)/i);
    if (numPatternMatch) {
      const idx = parseInt(numPatternMatch[1], 10) - 1;
      if (options[idx]) return options[idx].value;
    }

    // Strip common filler command prefixes
    const stripped = clean
      .replace(/^(?:please\s+)?(?:select|choose|chuno|opt\s+for|i\s+choose|mera\s+hai|mujhe\s+chahiye|write\s+down|daalo|bharo)\s+/i, '')
      .trim();

    // 1. Exact match to value or label
    for (const opt of options) {
      const val = String(opt.value || '').toLowerCase();
      const lbl = String(opt.label || '').toLowerCase();
      if (clean === val || clean === lbl || stripped === val || stripped === lbl) return opt.value;
    }

    // 2. Bilingual Synonym Dictionary Matching
    for (const opt of options) {
      const val = String(opt.value || '');
      const lbl = String(opt.label || '');
      const candidateKeys = [val, lbl, val.toUpperCase(), lbl.toUpperCase()];

      for (const k of candidateKeys) {
        const synonyms = COMMON_SELECT_SYNONYMS[k];
        if (Array.isArray(synonyms)) {
          for (const syn of synonyms) {
            const synLower = syn.toLowerCase();
            if (clean === synLower || stripped === synLower || clean.includes(synLower) || stripped.includes(synLower)) {
              return opt.value;
            }
          }
        }
      }
    }

    // 2.5 Police & District Normalization Matching
    const normDistHi = PoliceLexicon.normalizeDistrict(clean, 'hi');
    const normDistEn = PoliceLexicon.normalizeDistrict(clean, 'en');
    const normTargets = [normDistHi, normDistEn].filter((d) => Boolean(d) && d !== clean);

    for (const target of normTargets) {
      const targetLower = target.toLowerCase();
      for (const opt of options) {
        const val = String(opt.value || '').toLowerCase();
        const lbl = String(opt.label || '').toLowerCase();
        if (
          val === targetLower ||
          lbl === targetLower ||
          lbl.includes(targetLower) ||
          val.includes(targetLower)
        ) {
          return opt.value;
        }
      }
    }

    // 3. Phonetic Transliteration & Consonant Fingerprint Matching
    const cleanTrans = transliterateText(stripped);
    const cleanFingerprint = consonantFingerprint(stripped);

    for (const opt of options) {
      const valTrans = transliterateText(opt.value || '');
      const lblTrans = transliterateText(opt.label || '');

      // Exact transliterated match
      if (cleanTrans === valTrans || cleanTrans === lblTrans) return opt.value;

      // Consonant fingerprint match (e.g. "nigrani" -> "ngrn" matches "निगरानी" -> "ngrn")
      if (cleanFingerprint.length >= 3) {
        const valFingerprint = consonantFingerprint(opt.value || '');
        const lblFingerprint = consonantFingerprint(opt.label || '');
        if (
          (valFingerprint && (cleanFingerprint === valFingerprint || valFingerprint.includes(cleanFingerprint) || cleanFingerprint.includes(valFingerprint))) ||
          (lblFingerprint && (cleanFingerprint === lblFingerprint || lblFingerprint.includes(cleanFingerprint) || cleanFingerprint.includes(lblFingerprint)))
        ) {
          return opt.value;
        }
      }
    }

    // 4. Substring match across raw and transliterated strings
    for (const opt of options) {
      const val = String(opt.value || '').toLowerCase();
      const lbl = String(opt.label || '').toLowerCase();
      const valTrans = transliterateText(opt.value || '');
      const lblTrans = transliterateText(opt.label || '');

      if (
        (val && (clean.includes(val) || stripped.includes(val))) ||
        (lbl && (clean.includes(lbl) || stripped.includes(lbl))) ||
        (valTrans && (cleanTrans.includes(valTrans) || valTrans.includes(cleanTrans))) ||
        (lblTrans && (cleanTrans.includes(lblTrans) || lblTrans.includes(cleanTrans)))
      ) {
        return opt.value;
      }
    }

    // 5. Significant Token match (length > 2)
    const tokens = cleanTrans.split(/\s+/).filter((t) => t.length > 2);
    for (const opt of options) {
      const lblTokens = transliterateText(opt.label || '').split(/\s+/).filter((t) => t.length > 2);
      const valTokens = transliterateText(opt.value || '').split(/\s+/).filter((t) => t.length > 2);

      const hasTokenMatch = tokens.some((t) => lblTokens.includes(t) || valTokens.includes(t));
      if (hasTokenMatch) {
        return opt.value;
      }
    }

    return null;
  }

  /**
   * Normalizes categorical or gender responses to matching option value.
   * @param {string} text
   * @param {Array<object>} [options]
   * @returns {string}
   */
  static normalizeGender(text = '', options = null) {
    const clean = text.toLowerCase().trim();

    let matchedCanonical = null;
    for (const [canonical, aliases] of Object.entries(GENDER_MAP)) {
      for (const alias of aliases) {
        if (alias.length === 1) {
          if (clean === alias) {
            matchedCanonical = canonical;
            break;
          }
        } else {
          if (clean === alias || new RegExp(`\\b${alias}\\b`, 'i').test(clean)) {
            matchedCanonical = canonical;
            break;
          }
        }
      }
      if (matchedCanonical) break;
    }

    if (!matchedCanonical) return text.trim();

    // If field options are provided, match against them
    if (Array.isArray(options) && options.length > 0) {
      for (const opt of options) {
        const optVal = (opt.value || '').toLowerCase();
        const optLabel = (opt.label || '').toLowerCase();
        if (optVal === matchedCanonical || optLabel.includes(matchedCanonical)) {
          return opt.value;
        }
        if (matchedCanonical === 'male' && (optVal === 'm' || optVal === 'male')) {
          return opt.value;
        }
        if (matchedCanonical === 'female' && (optVal === 'f' || optVal === 'female')) {
          return opt.value;
        }
      }
    }

    return matchedCanonical;
  }

  /**
   * Deduplicates adjacent identical spoken tokens (e.g. "sen sen" -> "sen", "Singh Singh" -> "Singh").
   * Prevents speech recognition stutter and double-entry when user repeats a word.
   * @param {string} text
   * @returns {string}
   */
  static deduplicateAdjacentTokens(text = '') {
    if (!text || typeof text !== 'string') return '';
    const words = text.trim().split(/\s+/);
    if (words.length <= 1) return text.trim();
    const result = [];
    for (let i = 0; i < words.length; i++) {
      if (i === 0 || words[i].toLowerCase() !== words[i - 1].toLowerCase()) {
        result.push(words[i]);
      }
    }
    return result.join(' ');
  }

  /**
   * Normalizes boolean/confirmation utterances.
   * @param {string} text
   * @returns {boolean}
   */
  static normalizeBoolean(text = '') {
    const clean = text.toLowerCase().trim();
    const affirmative = ['yes', 'agree', 'accept', 'true', 'haan', 'ha', 'sahi', 'sure', 'theek', 'ok'];
    return affirmative.some((token) => clean.includes(token));
  }

  /**
   * Normalizes spoken email addresses into valid standard lowercase emails.
   * Eliminates whitespace, converts symbols ("at the rate" -> "@", "dot" -> "."),
   * converts spoken numbers ("22", "twenty two" -> "22"), and fixes capital letters.
   * @param {string} text
   * @returns {string}
   */
  static normalizeEmail(text = '') {
    if (!text || typeof text !== 'string') return '';
    let clean = text.toLowerCase().trim();

    // 1. Strip conversational prefixes
    clean = clean.replace(
      /^(?:my\s+email(?:\s+address)?\s+is|email(?:\s+address)?\s+is|mera\s+email\s+hai|email\s+hai|write\s+down)\s+/i,
      ''
    );

    // 2. Convert compound spoken numbers: "twenty two" -> "22", "thirty five" -> "35"
    for (const [tenWord, tenVal] of Object.entries(EMAIL_TENS)) {
      for (const [oneWord, oneVal] of Object.entries(EMAIL_ONES)) {
        clean = clean.replace(new RegExp(`\\b${tenWord}\\s+${oneWord}\\b`, 'gi'), String(tenVal + oneVal));
      }
    }

    // 3. Spoken symbol keywords to characters
    clean = clean.replace(/(?:^|\s+)(?:at\s+the\s+rate|at\s+rate|add\s+the\s+rate|attherate|add\s+rate|एट\s+द\s+रेट|एट\s+रेट|ऐट\s+द\s+रेट|एट|ऐट)(?:\s+|$)/gi, ' @ ');
    clean = clean.replace(/(?:^|\s+)(?:underscore|under\s+score|अंडरस्कोर)(?:\s+|$)/gi, ' _ ');
    clean = clean.replace(/(?:^|\s+)(?:dash|hyphen|डैश)(?:\s+|$)/gi, ' - ');
    clean = clean.replace(/(?:^|\s+)(?:dot|point|डॉट|डाट|पॉइंट|बिंदु)(?:\s+|$)/gi, ' . ');

    // Devanagari domains
    clean = clean.replace(/(?:^|\s+)(?:जीमेल|जी\s*मेल)(?:\s+|$)/gi, ' gmail ');
    clean = clean.replace(/(?:^|\s+)(?:याहू)(?:\s+|$)/gi, ' yahoo ');
    clean = clean.replace(/(?:^|\s+)(?:आउटलुक)(?:\s+|$)/gi, ' outlook ');
    clean = clean.replace(/(?:^|\s+)(?:हॉटमेल)(?:\s+|$)/gi, ' hotmail ');
    clean = clean.replace(/(?:^|\s+)(?:कॉम)(?:\s+|$)/gi, ' com ');

    // Handle standalone English 'at' before domain name or dot (e.g. "prakhar at gmail.com")
    clean = clean.replace(/\bat\s+([a-z0-9\-]+\s*(?:\.))/gi, '@$1');
    clean = clean.replace(/\bat\s+(gmail|yahoo|outlook|hotmail|icloud|protonmail|rediffmail)\b/gi, '@$1');

    // 4. Handle speech quirks in domains: 'g mail' -> 'gmail', 'ya hoo' -> 'yahoo'
    clean = clean.replace(/\bg\s+mail\b/gi, 'gmail');
    clean = clean.replace(/\bya\s+hoo\b/gi, 'yahoo');

    // 5. Handle multipliers: "double five" -> "55"
    clean = clean.replace(/\b(?:double|dabal)\s+([a-z0-9]+)\b/gi, (match, word) => {
      const digit = DIGIT_WORDS[word] || word;
      return `${digit}${digit}`;
    });

    // 6. Convert any remaining digit words: "two two" -> "22", "two" -> "2"
    const tokens = clean.split(/\s+/);
    const converted = tokens.map((t) => (DIGIT_WORDS[t] !== undefined ? DIGIT_WORDS[t] : t));
    clean = converted.join(' ');

    // 7. Transliterate any remaining Devanagari characters (e.g. usernames) to Latin
    if (/[\u0900-\u097F]/.test(clean)) {
      clean = clean.split('@').map((part) => {
        return part.split('.').map((sub) => {
          return /[\u0900-\u097F]/.test(sub) ? transliterateText(sub) : sub;
        }).join('.');
      }).join('@');
    }

    // 8. Remove ALL spaces anywhere in the email string
    clean = clean.replace(/\s+/g, '');

    return clean;
  }

  /**
   * Primary facade: processes raw speech transcript based on field semantic type.
   * @param {string} rawTranscript
   * @param {string} semanticType
   * @param {object} [field]
   * @returns {any}
   */
  static process(rawTranscript = '', semanticType = '', field = {}) {
    if (!rawTranscript) return '';

    const isMultiSelectGroup =
      (semanticType === SEMANTIC_TYPES.MULTI_SELECT_TAGS || field?.type === 'checkbox-group') &&
      semanticType !== SEMANTIC_TYPES.GENERIC_CONFIRMATION;

    // For Single Checkboxes / Confirmation: evaluate rawTranscript directly for affirmative intent
    if (
      semanticType === SEMANTIC_TYPES.GENERIC_CONFIRMATION ||
      (!isMultiSelectGroup && (
        field?.inputType === 'checkbox' ||
        field?.type === 'checkbox' ||
        field?.element?.type === 'checkbox'
      ))
    ) {
      return AnswerProcessor.normalizeBoolean(rawTranscript);
    }

    // For Freeform Notes: Allow full continuous multi-sentence dictation with smart formatting
    if (semanticType === SEMANTIC_TYPES.FREEFORM_NOTES || field?.inputType === 'textarea') {
      let notes = rawTranscript.trim();
      const cleanedAffirmation = notes.replace(/[|।.,!?\s]+$/g, '').trim();
      // If user only spoke pure conversational filler (e.g. "हां जी", "हां", "yes", "ji", "ok"), do not fill the notes field with filler
      const pureAffirmation = /^(?:हां\s+जी|हाँ\s+जी|हांजी|हाँजी|haan\s*ji|हां|हाँ|haan|yes|ji|ok|okay|जी)$/i;
      if (pureAffirmation.test(cleanedAffirmation)) {
        return '';
      }
      notes = notes.replace(/^(?:हां\s+जी|हाँ\s+जी|हांजी|हाँजी|haan\s*ji|हां|हाँ|haan|yes|ji\s+haan|जी\s+हाँ|जी\s+हां|जी|ji|ok|okay|theek\s+hai|ठीक\s+है)\s*[,|।.\-]?\s*/i, '');
      notes = notes.replace(/^(?:write\s+down|likho|notes\s+are|feedback\s+is)\s+/i, '');
      const formatted = SpeechFormatter.format(notes, { autoPunctuation: true, smartNumbers: true });
      return formatted.trim();
    }

    // Step 0: Conversational Voice Correction ("Nahi, Yeh Galat Hai" / "X nahi Y")
    const corrected = AnswerProcessor.extractCorrection(rawTranscript, field);

    // Step 1: Strip conversational preamble (BR-ANS-01)
    let processed = AnswerProcessor.stripFiller(corrected);

    // Apply spoken slash conversion ("BY" -> "/", "45 by 2024" -> "45/2024")
    processed = SpeechFormatter.convertSpokenSlash(processed);

    // Step 2: Semantic specific normalizations
    switch (semanticType) {
      case SEMANTIC_TYPES.PHONE_MOBILE:
      case SEMANTIC_TYPES.POSTAL_PINCODE:
      case SEMANTIC_TYPES.GOVT_ID_AADHAAR:
      case SEMANTIC_TYPES.AGE:
        processed = AnswerProcessor.spokenToDigits(processed);
        // Strip non-digit chars for phone/pincode/aadhaar
        if (semanticType !== SEMANTIC_TYPES.AGE) {
          processed = processed.replace(/\D/g, '');
        }
        break;

      case SEMANTIC_TYPES.GOVT_ID_PAN:
        processed = AnswerProcessor.spokenToDigits(processed).toUpperCase().replace(/\s+/g, '');
        break;

      case SEMANTIC_TYPES.DATE_OF_BIRTH:
        processed = AnswerProcessor.normalizeDate(processed);
        break;

      case SEMANTIC_TYPES.EMAIL_ADDRESS:
        processed = AnswerProcessor.normalizeEmail(processed);
        break;

      case SEMANTIC_TYPES.GENDER:
        processed = AnswerProcessor.normalizeGender(processed, field?.options);
        return processed;

      case SEMANTIC_TYPES.GENERIC_CONFIRMATION:
        return AnswerProcessor.normalizeBoolean(processed);

      case SEMANTIC_TYPES.MULTI_SELECT_TAGS:
        if (Array.isArray(field?.options) && field.options.length > 0) {
          const isNoneUtterance = /^(?:none|no|kuch\s+nahi|nahi|nil|na|koi\s+nahi|nothing)$/i.test(processed.trim());
          const noneOption = field.options.find((o) => /^(?:none|no|kuch\s+nahi|nahi|nil|na|koi\s+nahi|nothing)$/i.test(String(o.value || o.label).trim()));
          if (isNoneUtterance && noneOption) {
            return [noneOption.value];
          }

          const parts = processed.split(/(?:\s+and\s+|\s+aur\s+|,\s*|\s*;\s*|\s+tatha\s+)/i).filter(Boolean);
          if (parts.length > 1) {
            const matchedList = [];
            for (const part of parts) {
              const matched = AnswerProcessor.fuzzyMatchOption(part.trim(), field.options);
              if (matched !== null && !matchedList.includes(matched)) {
                matchedList.push(matched);
              }
            }
            if (matchedList.length > 0) {
              // Mutual exclusivity: if any real condition is selected, remove "None"
              const hasCondition = matchedList.some((v) => !/^(?:none|no|kuch\s+nahi|nahi|nil|na|koi\s+nahi|nothing)$/i.test(String(v)));
              if (hasCondition) {
                return matchedList.filter((v) => !/^(?:none|no|kuch\s+nahi|nahi|nil|na|koi\s+nahi|nothing)$/i.test(String(v)));
              }
              return matchedList;
            }
          }

          const matched = AnswerProcessor.fuzzyMatchOption(processed, field.options);
          if (matched !== null) return [matched];
        }
        break;

      case SEMANTIC_TYPES.GENERIC_SELECT:
        if (Array.isArray(field?.options) && field.options.length > 0) {
          const matched = AnswerProcessor.fuzzyMatchOption(processed, field.options);
          if (matched !== null) return matched;
        }
        break;

      default:
        if (field?.inputType === 'checkbox' || field?.type === 'checkbox' || field?.element?.type === 'checkbox') {
          return AnswerProcessor.normalizeBoolean(processed);
        }
        if (Array.isArray(field?.options) && field.options.length > 0) {
          const matched = AnswerProcessor.fuzzyMatchOption(processed, field.options);
          if (matched !== null) return matched;
        }
        if (field?.inputType === 'number' || field?.inputType === 'tel' || field?.type === 'range') {
          processed = AnswerProcessor.spokenToDigits(processed);
          if (field?.inputType === 'tel') {
            processed = processed.replace(/\D/g, '');
          } else {
            // Keep digits and decimal point for float inputs (e.g. 98.6, 175.5)
            processed = processed.replace(/[^\d.]/g, '');
          }
        } else if (field?.inputType === 'date' || field?.type === 'date') {
          processed = AnswerProcessor.normalizeDate(processed);
        } else if (field?.inputType === 'datetime-local' || field?.type === 'datetime-local') {
          let dateStr = AnswerProcessor.normalizeDate(processed);
          const timeMatch = processed.match(/(\d{1,2}):(\d{2})/);
          if (timeMatch) {
            const hh = timeMatch[1].padStart(2, '0');
            const mm = timeMatch[2];
            processed = dateStr ? `${dateStr}T${hh}:${mm}` : `${new Date().toISOString().split('T')[0]}T${hh}:${mm}`;
          } else if (dateStr) {
            processed = `${dateStr}T09:00`;
          }
        } else if (field?.inputType === 'email' || field?.type === 'email') {
          processed = AnswerProcessor.normalizeEmail(processed);
        }
        break;
    }

    // Step 3: Apply Police & CCTNS Domain Lexicon Normalization (BNS/IPC sections, vocabulary, CG districts)
    if (
      semanticType !== SEMANTIC_TYPES.EMAIL_ADDRESS &&
      semanticType !== SEMANTIC_TYPES.PHONE_MOBILE &&
      semanticType !== SEMANTIC_TYPES.GOVT_ID_AADHAAR &&
      semanticType !== SEMANTIC_TYPES.GOVT_ID_PAN &&
      semanticType !== SEMANTIC_TYPES.DATE_OF_BIRTH
    ) {
      processed = PoliceLexicon.normalize(processed, semanticType, field);
    }

    // Step 4: Special case for FIR, Crime, Case, Section, or Court numbers
    const isFirOrCaseField =
      Boolean(field?.id && /(?:fir|case|crime|court|challan|warrant|act|section)/i.test(field.id)) ||
      Boolean(field?.name && /(?:fir|case|crime|court|challan|warrant|act|section)/i.test(field.name)) ||
      Boolean(field?.rawLabel && /(?:fir|अपराध|प्रकरण|धारा|क्रमांक|केस)/i.test(field.rawLabel));

    if (isFirOrCaseField) {
      // Strip leading speech filler "by" if spoken before numbers: "by 45 by 2025" -> "45/2025"
      processed = processed.replace(/^(?:by|bye|बाय|बाई|भाई|भाय|slash|forward\s+slash|oblique|\/)\s+(?=\d|[a-zA-Z\u0900-\u097F])/i, '');
      // Strip field name spoken prefixes: e.g. "अपराध क्रमांक 45/2024" -> "45/2024"
      processed = processed.replace(/^(?:अपराध\s*(?:क्रमांक|संख्या|नंबर)?|crime\s*(?:number|no|num)?|fir\s*(?:number|no|num)?|केस\s*(?:नंबर|क्रमांक)?|case\s*(?:number|no|num)?|प्रकरण\s*(?:क्रमांक|संख्या)?)\s*(?:hai|है)?\s*[:\-]?\s*/i, '');
      // Re-run spoken slash conversion for any remaining variations (e.g. "45 ki 2024" -> "45/2024")
      processed = SpeechFormatter.convertSpokenSlash(processed);
      if (processed.length > 1) {
        processed = processed.replace(/^\/+/, '').replace(/\/+$/, '');
      }
    }

    // Step 5: Smart Language & Script Normalization
    // If active language is English ('en') or if target field belongs to an English form:
    // Convert any Devanagari Hindi text to clean English text
    const activeLang = field?._engineLang || field?.language || '';
    const hasDevanagari = /[\u0900-\u097F]/.test(processed);

    const labelHasDevanagari = /[\u0900-\u097F]/.test(field?.rawLabel || field?.label || '');
    const isEnglishFieldOrForm = (field?.rawLabel || field?.label) ? !labelHasDevanagari : (activeLang === 'en');

    const requiresEnglish =
      activeLang === 'en' ||
      semanticType === SEMANTIC_TYPES.EMAIL_ADDRESS ||
      semanticType === SEMANTIC_TYPES.PHONE_MOBILE ||
      semanticType === SEMANTIC_TYPES.GOVT_ID_AADHAAR ||
      semanticType === SEMANTIC_TYPES.GOVT_ID_PAN ||
      semanticType === SEMANTIC_TYPES.DATE_OF_BIRTH ||
      field?.inputType === 'email' ||
      field?.inputType === 'tel' ||
      field?.inputType === 'number' ||
      field?.inputType === 'date' ||
      field?.type === 'email' ||
      isEnglishFieldOrForm;

    if (hasDevanagari && requiresEnglish) {
      if (semanticType === SEMANTIC_TYPES.EMAIL_ADDRESS || field?.inputType === 'email' || field?.type === 'email') {
        processed = AnswerProcessor.normalizeEmail(processed);
      } else if (
        semanticType === SEMANTIC_TYPES.PHONE_MOBILE ||
        semanticType === SEMANTIC_TYPES.GOVT_ID_AADHAAR ||
        field?.inputType === 'tel' ||
        field?.inputType === 'number'
      ) {
        processed = AnswerProcessor.spokenToDigits(processed).replace(/\D/g, '');
      } else if (semanticType === SEMANTIC_TYPES.DATE_OF_BIRTH || field?.inputType === 'date') {
        processed = AnswerProcessor.normalizeDate(processed);
      } else {
        const transliterated = transliterateText(processed);
        const isNameField =
          semanticType === SEMANTIC_TYPES.PERSON_FULL_NAME ||
          semanticType === SEMANTIC_TYPES.PERSON_FIRST_NAME ||
          semanticType === SEMANTIC_TYPES.PERSON_LAST_NAME ||
          field?.name === 'firstName' ||
          field?.name === 'middleName' ||
          field?.name === 'lastName' ||
          field?.name === 'name' ||
          /name/i.test(field?.name || '');

        if (isNameField) {
          processed = transliterated.replace(/\b\w/g, (c) => c.toUpperCase());
        } else {
          processed = transliterated;
        }
      }
    }

    const isNameOrShortField =
      semanticType === SEMANTIC_TYPES.PERSON_FULL_NAME ||
      semanticType === SEMANTIC_TYPES.PERSON_FIRST_NAME ||
      semanticType === SEMANTIC_TYPES.PERSON_LAST_NAME ||
      field?.name === 'firstName' ||
      field?.name === 'middleName' ||
      field?.name === 'lastName' ||
      field?.name === 'name' ||
      /name/i.test(field?.name || '');

    if (isNameOrShortField && typeof processed === 'string') {
      processed = AnswerProcessor.deduplicateAdjacentTokens(processed);
      processed = processed.replace(/\b\w/g, (c) => c.toUpperCase());
    }

    // Step 6: Automatic Punctuation Restoration for Free-Text & Multi-Sentence Fields
    const isStructuredField =
      isNameOrShortField ||
      isFirOrCaseField ||
      semanticType === SEMANTIC_TYPES.EMAIL_ADDRESS ||
      semanticType === SEMANTIC_TYPES.PHONE_MOBILE ||
      semanticType === SEMANTIC_TYPES.GOVT_ID_AADHAAR ||
      semanticType === SEMANTIC_TYPES.GOVT_ID_PAN ||
      semanticType === SEMANTIC_TYPES.DATE_OF_BIRTH ||
      field?.inputType === 'email' ||
      field?.inputType === 'tel' ||
      field?.inputType === 'number' ||
      field?.inputType === 'date' ||
      field?.inputType === 'datetime-local' ||
      field?.type === 'email' ||
      field?.type === 'number' ||
      field?.type === 'range' ||
      /email/i.test(field?.name || field?.id || '');

    const rawTag = (field?.element?.tagName || field?.tagName || '').toLowerCase();
    const rawType = (field?.type || field?.inputType || field?.element?.type || '').toLowerCase();
    const isTextareaOrNotes =
      rawTag === 'textarea' ||
      rawType === 'textarea' ||
      semanticType === SEMANTIC_TYPES.FREEFORM_NOTES ||
      field?.element?.getAttribute?.('contenteditable') === 'true';

    const isLongForm =
      isTextareaOrNotes ||
      (rawTag !== 'input' &&
        rawTag !== 'select' &&
        /(?:complaint|incident|narrative|statement|remark|summary|notes|description|freeform|modus)/i.test(
          `${field?.id || ''} ${field?.name || ''} ${field?.rawLabel || ''} ${field?.label || ''} ${field?.placeholder || ''}`
        ));

    if (typeof processed === 'string' && !isStructuredField && isLongForm) {
      processed = SpeechFormatter.restorePunctuation(processed, { isLongForm: true, language: activeLang });
    }

    return processed;
  }
}
