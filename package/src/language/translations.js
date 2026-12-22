/**
 * Translations (MOD-LNG-02)
 * Concise field label templates, fallback generators, and system messages
 * for English, Hindi, and Hinglish.
 * Adheres to user instruction: Option 1 speaks strictly the field name as written.
 */

import { SEMANTIC_TYPES } from '../understanding/FieldDictionary.js';

export const PROMPT_TEMPLATES = Object.freeze({
  [SEMANTIC_TYPES.PERSON_FULL_NAME]: {
    en: 'Full Name',
    hi: 'पूरा नाम',
    hinglish: 'Full Name'
  },
  [SEMANTIC_TYPES.PERSON_FIRST_NAME]: {
    en: 'First Name',
    hi: 'पहला नाम',
    hinglish: 'First Name'
  },
  [SEMANTIC_TYPES.PERSON_LAST_NAME]: {
    en: 'Last Name',
    hi: 'उपनाम',
    hinglish: 'Last Name'
  },
  [SEMANTIC_TYPES.FATHER_NAME]: {
    en: "Father's Name",
    hi: 'पिता का नाम',
    hinglish: 'Father Name'
  },
  [SEMANTIC_TYPES.MOTHER_NAME]: {
    en: "Mother's Name",
    hi: 'माता का नाम',
    hinglish: 'Mother Name'
  },
  [SEMANTIC_TYPES.SPOUSE_NAME]: {
    en: "Spouse's Name",
    hi: 'जीवनसाथी का नाम',
    hinglish: 'Spouse Name'
  },
  [SEMANTIC_TYPES.DATE_OF_BIRTH]: {
    en: 'Date of Birth',
    hi: 'जन्म तिथि',
    hinglish: 'Date of Birth'
  },
  [SEMANTIC_TYPES.AGE]: {
    en: 'Age',
    hi: 'उम्र',
    hinglish: 'Age'
  },
  [SEMANTIC_TYPES.GENDER]: {
    en: 'Gender',
    hi: 'लिंग',
    hinglish: 'Gender'
  },
  [SEMANTIC_TYPES.PHONE_MOBILE]: {
    en: 'Mobile Number',
    hi: 'मोबाइल नंबर',
    hinglish: 'Mobile Number'
  },
  [SEMANTIC_TYPES.EMAIL_ADDRESS]: {
    en: 'Email Address',
    hi: 'ईमेल पता',
    hinglish: 'Email Address'
  },
  [SEMANTIC_TYPES.STREET_ADDRESS]: {
    en: 'Street Address',
    hi: 'आवासीय पता',
    hinglish: 'Street Address'
  },
  [SEMANTIC_TYPES.CITY]: {
    en: 'City',
    hi: 'शहर',
    hinglish: 'City'
  },
  [SEMANTIC_TYPES.STATE]: {
    en: 'State',
    hi: 'राज्य',
    hinglish: 'State'
  },
  [SEMANTIC_TYPES.POSTAL_PINCODE]: {
    en: 'PIN Code',
    hi: 'पिन कोड',
    hinglish: 'PIN Code'
  },
  [SEMANTIC_TYPES.GOVT_ID_AADHAAR]: {
    en: 'Aadhaar Number',
    hi: 'आधार नंबर',
    hinglish: 'Aadhaar Number'
  },
  [SEMANTIC_TYPES.GOVT_ID_PAN]: {
    en: 'PAN Number',
    hi: 'पैन नंबर',
    hinglish: 'PAN Number'
  },
  [SEMANTIC_TYPES.GENERIC_CONFIRMATION]: {
    en: 'Confirm (Yes / No)',
    hi: 'पुष्टि करें (हाँ / ना)',
    hinglish: 'Confirm (Yes / No)'
  },
  [SEMANTIC_TYPES.FREEFORM_NOTES]: {
    en: 'Remarks',
    hi: 'टिप्पणी',
    hinglish: 'Remarks'
  },
  [SEMANTIC_TYPES.MULTI_SELECT_TAGS]: {
    en: 'Select Options',
    hi: 'विकल्प चुनें',
    hinglish: 'Select Options'
  },
  [SEMANTIC_TYPES.FILE_ATTACHMENT]: {
    en: 'Upload File',
    hi: 'फ़ाइल अपलोड करें',
    hinglish: 'Upload File'
  }
});

const cleanRaw = (raw) => {
  if (!raw) return '';
  return String(raw)
    .replace(/\s+/g, ' ')
    .replace(/[*:\s\-.]+$/, '')
    .replace(/\s*\((?:multi-select|select\s+multiple|cascading|datetime-local|input\s+type|0\s*-\s*10|required|optional)[^)]*\)/gi, '')
    .replace(/[*:\s\-.]+$/, '')
    .trim();
};

export const FALLBACK_TEMPLATES = Object.freeze({
  en: (rawLabel) => cleanRaw(rawLabel) || 'Field',
  hi: (rawLabel) => cleanRaw(rawLabel) || 'विवरण',
  hinglish: (rawLabel) => cleanRaw(rawLabel) || 'Field'
});

export const SUBTEXT_TEMPLATES = Object.freeze({
  [SEMANTIC_TYPES.PHONE_MOBILE]: {
    en: '10 digits without country code',
    hi: 'बिना देश कोड के 10 अंक',
    hinglish: '10 digits bina country code ke'
  },
  [SEMANTIC_TYPES.POSTAL_PINCODE]: {
    en: '6-digit PIN code',
    hi: '6 अंकों का पिन कोड',
    hinglish: '6-digit postal PIN code'
  },
  [SEMANTIC_TYPES.GOVT_ID_AADHAAR]: {
    en: '12-digit unique Aadhaar number',
    hi: '12 अंकों का आधार नंबर',
    hinglish: '12-digit Aadhaar number'
  },
  [SEMANTIC_TYPES.GOVT_ID_PAN]: {
    en: '10-character alphanumeric PAN',
    hi: '10 अक्षरों का पैन नंबर',
    hinglish: '10-character alphanumeric PAN'
  },
  [SEMANTIC_TYPES.DATE_OF_BIRTH]: {
    en: 'Format: DD/MM/YYYY (e.g. 02/02/2005)',
    hi: 'प्रारूप: DD/MM/YYYY (जैसे: 02/02/2005)',
    hinglish: 'Format: DD/MM/YYYY (Jaise: 02/02/2005)'
  },
  [SEMANTIC_TYPES.EMAIL_ADDRESS]: {
    en: 'e.g., name@example.com',
    hi: 'उदाहरण: name@example.com',
    hinglish: 'Jaise: name@example.com'
  }
});

export const SELECT_TEMPLATES = Object.freeze({
  en: {
    withOptions: (optionsStr) => cleanRaw(optionsStr) || 'Select Option',
    general: (label) => cleanRaw(label) || 'Select Option'
  },
  hi: {
    withOptions: (optionsStr) => cleanRaw(optionsStr) || 'विकल्प चुनें',
    general: (label) => cleanRaw(label) || 'विकल्प चुनें'
  },
  hinglish: {
    withOptions: (optionsStr) => cleanRaw(optionsStr) || 'Select Option',
    general: (label) => cleanRaw(label) || 'Select Option'
  }
});

export const SYSTEM_MESSAGES = Object.freeze({
  greeting: {
    en: "Welcome! Let's fill out this form together using your voice.",
    hi: 'नमस्ते! आइए मिलकर आवाज़ के माध्यम से यह फॉर्म भरते हैं।',
    hinglish: 'Namaste! Aaiye voice ke zariye yeh form bharte hain.'
  },
  completed: {
    en: 'The form is complete. Please review your details before submitting.',
    hi: 'आपका फॉर्म पूरा हो गया है। कृपया सबमिट करने से पहले अपने विवरण की समीक्षा करें।',
    hinglish: 'Aapka form poora ho gaya hai. Kripya review karein.'
  },
  retry: {
    en: "That doesn't seem valid. Please try again.",
    hi: 'यह सही नहीं लग रहा है। कृपया पुनः प्रयास करें।',
    hinglish: 'Yeh sahi nahi lag raha hai. Kripya dobara batayein.'
  },
  repeat: {
    en: 'Repeating the question:',
    hi: 'सवाल दोहराया जा रहा है:',
    hinglish: 'Sawaal dohraya ja raha hai:'
  },
  tabTransition: {
    en: (title, nextNum, total) => title ? `Part ${nextNum}: ${title}.` : `Moving to Part ${nextNum} of ${total}.`,
    hi: (title, nextNum, total) => title ? `भाग ${nextNum}: ${title} शुरू कर रहे हैं।` : `भाग ${nextNum} शुरू कर रहे हैं।`,
    hinglish: (title, nextNum, total) => title ? `Part ${nextNum}: ${title} shuru kar rahe hain.` : `Part ${nextNum} shuru kar rahe hain.`
  }
});
