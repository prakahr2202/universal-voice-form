/**
 * QuestionGenerator (MOD-ENG-01)
 * Dynamic question generation engine for concise, label-based prompts.
 * Adheres strictly to user instruction: Option 1 speaks ONLY what is written on the field
 * (e.g. "जिला", "थाना", "वर्ष", "अपराध क्रमांक", "Full Name", "Date of Birth") without verbose sentence filler.
 * Prioritizes actual extracted DOM rawLabel ("khud hi extract kare aur wahi puche").
 * Supports multi-lingual translation (en, hi, hinglish) with zero mixed-language clutter.
 */

import {
  PROMPT_TEMPLATES,
  FALLBACK_TEMPLATES,
  SUBTEXT_TEMPLATES,
  SELECT_TEMPLATES
} from '../language/translations.js';
import { SEMANTIC_TYPES } from '../understanding/FieldDictionary.js';
import { TtsPhoneticNormalizer } from '../speech/TtsPhoneticNormalizer.js';

export const cleanLabelForPrompt = (rawLabel, fallback = 'Field') => {
  if (!rawLabel) return fallback;
  let text = String(rawLabel).trim();
  // Strip trailing asterisks, colons, hyphens, dots
  text = text.replace(/[*:\s\-.]+$/, '').trim();
  // Strip parenthetical technical hints
  text = text.replace(
    /\s*\((?:multi-select|select\s+multiple|cascading|datetime-local|input\s+type|0\s*-\s*10|required|optional|वैकल्पिक|ऐच्छिक)[^)]*\)/gi,
    ''
  ).trim();
  // Strip verbose guidance instructions (e.g. "कृपया कोई एक विकल्प चुनें", "कृपया विकल्प चुनें", "Please select an option")
  text = text.replace(/\s*\(?कृपया\s+(?:कोई\s+एक\s+)?विकल्प\s+चुनें\)?/gi, '').trim();
  text = text.replace(/\s*\(?please\s+select(?:\s+(?:one|an)?\s+option)?\)?/gi, '').trim();
  // Strip trailing asterisks, colons, hyphens, dots again
  text = text.replace(/[*:\s\-.]+$/, '').trim();
  return text || fallback;
};

export const isGenericLabel = (label) => {
  if (!label) return true;
  const s = String(label).trim().toLowerCase();
  return (
    !s ||
    s === 'field' ||
    s === 'input' ||
    s === 'text' ||
    s === 'custom' ||
    s === 'dropdown' ||
    s === 'select' ||
    s === 'textarea' ||
    s === 'value' ||
    s === 'undefined' ||
    s === 'null' ||
    /^(?:input|field|select|textarea|custom)[_\s-]*\d*$/i.test(s)
  );
};

export const HINDI_LABEL_MAP = Object.freeze({
  'first name': 'पहला नाम',
  'middle name': 'मध्य नाम',
  'last name': 'उपनाम',
  'surname': 'उपनाम',
  'full name': 'पूरा नाम',
  'name': 'नाम',
  'father name': 'पिता का नाम',
  "father's name": 'पिता का नाम',
  'mother name': 'माता का नाम',
  "mother's name": 'माता का नाम',
  'spouse name': 'जीवनसाथी का नाम',
  "spouse's name": 'जीवनसाथी का नाम',
  'date of birth': 'जन्म तिथि',
  'dob': 'जन्म तिथि',
  'birth date': 'जन्म तिथि',
  'age': 'उम्र',
  'gender': 'लिंग',
  'sex': 'लिंग',
  'biological sex': 'लिंग',
  'mobile': 'मोबाइल नंबर',
  'mobile number': 'मोबाइल नंबर',
  'phone': 'फ़ोन नंबर',
  'phone number': 'फ़ोन नंबर',
  'emergency contact person': 'आपातकालीन संपर्क व्यक्ति',
  'emergency contact phone': 'आपातकालीन फ़ोन नंबर',
  'email': 'ईमेल पता',
  'email address': 'ईमेल पता',
  'address': 'आवासीय पता',
  'street address': 'आवासीय पता',
  'residential address': 'निवास पता',
  'city': 'शहर',
  'district': 'जिला',
  'state': 'राज्य',
  'pin code': 'पिन कोड',
  'pincode': 'पिन कोड',
  'postal code': 'पिन कोड',
  'aadhaar': 'आधार नंबर',
  'aadhaar number': 'आधार नंबर',
  'aadhaar card number': 'आधार कार्ड क्रमांक',
  'pan': 'पैन नंबर',
  'pan number': 'पैन नंबर',
  'fir': 'एफ.आई.आर. नंबर',
  'fir no': 'एफ.आई.आर. नंबर',
  'fir no.': 'एफ.आई.आर. नंबर',
  'fir number': 'एफ.आई.आर. नंबर',
  'crime number': 'अपराध क्रमांक',
  'police station': 'थाना',
  'thana': 'थाना',
  'year': 'वर्ष',
  'court': 'न्यायालय',
  'court name': 'न्यायालय का नाम',
  'court name & case number': 'न्यायालय का नाम व प्रकरण क्रमांक',
  'accused': 'आरोपी का नाम',
  'accused name': 'आरोपी का नाम',
  'offender nature': 'उक्त बदमाश किस प्रकृति का',
  'history sheeter': 'हिस्ट्रीशीटर का नाम',
  'history sheeter name': 'हिस्ट्रीशीटर का नाम',
  'offender full name': 'निगरानी/गुंडा बदमाश /गैंग हिस्ट्रीशीटर का नाम',
  'alias': 'उपनाम या उर्फ',
  'alias / nickname': 'उपनाम या उर्फ',
  'identification marks': 'पहचान चिन्ह',
  'height': 'शारीरिक बनावट / कद',
  'height & physical build': 'शारीरिक बनावट / कद',
  'place of birth': 'जन्म स्थान',
  'vehicle details': 'वाहन विवरण',
  'occupation': 'व्यवसाय / आजीविका',
  'occupation / livelihood': 'व्यवसाय / आजीविका',
  'total previous offenses': 'कुल पूर्व अपराधों की संख्या',
  'major crime category': 'मुख्य अपराध श्रेणी',
  'sections applied': 'लागू धाराएं',
  'current legal status': 'वर्तमान स्थिति',
  'current status': 'वर्तमान स्थिति',
  'investigating officer': 'विवेचना अधिकारी',
  'remarks': 'टिप्पणी',
  'notes': 'टिप्पणी',
  'modus operandi & review notes': 'विशेष समीक्षा व मोड्स ऑपरेंडी',
  'weight': 'वजन',
  'blood group': 'रक्त समूह',
  'blood group & rh type': 'रक्त समूह'
});

export const ENGLISH_LABEL_MAP = Object.freeze({
  'अपराध क्रमांक': 'Crime Number',
  'एफ.आई.आर. नंबर': 'FIR No.',
  'जिला': 'District',
  'थाना': 'Police Station',
  'वर्ष': 'Year',
  'आरोपी का नाम': 'Accused Name',
  'विवेचना अधिकारी': 'Investigating Officer',
  'न्यायालय का नाम': 'Court Name',
  'न्यायालय का नाम व प्रकरण क्रमांक': 'Court Name & Case Number',
  'दोषमुक्ति का कारण': 'Reason for Acquittal',
  'प्रस्तावित कार्रवाई': 'Proposed Action',
  'टिप्पणी': 'Remarks',
  'पहला नाम': 'First Name',
  'मध्य नाम': 'Middle Name',
  'उपनाम': 'Last Name',
  'पूरा नाम': 'Full Name',
  'नाम': 'Name',
  'पिता का नाम': "Father's Name",
  'माता का नाम': "Mother's Name",
  'जीवनसाथी का नाम': "Spouse's Name",
  'जन्म तिथि': 'Date of Birth',
  'उम्र': 'Age',
  'लिंग': 'Gender',
  'मोबाइल नंबर': 'Mobile Number',
  'फ़ोन नंबर': 'Phone Number',
  'ईमेल': 'Email Address',
  'ईमेल पता': 'Email Address',
  'निवास पता': 'Residential Address',
  'आवासीय पता': 'Street Address',
  'पता': 'Address',
  'शहर': 'City',
  'राज्य': 'State',
  'पिन कोड': 'PIN Code',
  'आधार नंबर': 'Aadhaar Number',
  'आधार कार्ड क्रमांक': 'Aadhaar Card Number',
  'पैन नंबर': 'PAN Number',
  'उक्त बदमाश किस प्रकृति का': 'Offender Nature',
  'उक्त बदमाश किस प्रकृति का कृपया कोई एक विकल्प चुनें': 'Offender Nature',
  'निगरानी/गुंडा बदमाश /गैंग हिस्ट्रीशीटर का नाम': 'Offender Full Name',
  'हिस्ट्रीशीटर का नाम': 'History Sheeter Name',
  'निगरानी/गुंडा बदमाश/गैंग हिस्ट्रीशीटर का पता': 'Residential Address',
  'निगरानी/गुंडा बदमाश /गैंग हिस्ट्रीशीटर का मोबाईल नंबर': 'Mobile Number',
  'निगरानी/गुंडा बदमाश /गैंग हिस्ट्रीशीटर का मोबाइल नंबर': 'Mobile Number',
  'उपनाम / उर्फ': 'Alias / Nickname',
  'उपनाम या उर्फ': 'Alias / Nickname',
  'पहचान चिन्ह': 'Identification Marks',
  'शारीरिक बनावट / कद': 'Height & Physical Build',
  'जन्म स्थान': 'Place of Birth',
  'वाहन विवरण': 'Vehicle Details',
  'व्यवसाय / आजीविका': 'Occupation / Livelihood',
  'कुल पूर्व अपराधों की संख्या': 'Total Previous Offenses',
  'मुख्य अपराध श्रेणी': 'Major Crime Category',
  'लागू धाराएं': 'Sections Applied',
  'लागू धाराएं (BNS / IPC)': 'Sections Applied (BNS / IPC)',
  'वर्तमान स्थिति': 'Current Status',
  'विशेष समीक्षा व मोड्स ऑपरेंडी': 'Modus Operandi & Review Notes',
  'विशेष समीक्षा': 'Review Notes',
  'अतिरिक्त विवरण': 'Additional Details'
});

export const resolveCanonicalQuestion = (field, lang) => {
  const rawLabel = (field.rawLabel || '').replace(/\s*\*+\s*$/, '').trim();
  const fieldId = (field.id || field.name || '').trim();

  // 1. District (Check before any FIR prefix check!)
  if (
    /(?:district|jila|zilla|ज़िला|जिला)/i.test(rawLabel) ||
    /(?:^district$|firDistrict|jila|zilla)/i.test(fieldId)
  ) {
    return { hi: 'जिला', en: 'District', hinglish: 'District' }[lang];
  }

  // 2. Police Station / Thana
  if (
    /(?:police\s*station|thana|थाना)/i.test(rawLabel) ||
    /(?:^ps$|firPs|thana|policeStation)/i.test(fieldId)
  ) {
    return { hi: 'थाना', en: 'Police Station', hinglish: 'Police Station' }[lang];
  }

  // 3. Year
  if (
    /(?:^year$|वर्ष|साल)/i.test(rawLabel) ||
    /(?:firYear|crimeYear|^year$)/i.test(fieldId)
  ) {
    return { hi: 'वर्ष', en: 'Year', hinglish: 'Year' }[lang];
  }

  // 4. Major Crime Category
  if (
    /(?:major\s*crime|अपराध\s*श्रेणी|मुख्य\s*अपराध)/i.test(rawLabel) ||
    /(?:majorCrime|crimeCategory)/i.test(fieldId)
  ) {
    return { hi: 'मुख्य अपराध श्रेणी', en: 'Major Crime Category', hinglish: 'Major Crime Category' }[lang];
  }

  // 5. Court Name / Case
  if (
    /(?:court\s*case|न्यायालय\s*का\s*नाम\s*व\s*प्रकरण|न्यायालय\s*प्रकरण)/i.test(rawLabel) ||
    /(?:courtCase|caseNumber)/i.test(fieldId)
  ) {
    return { hi: 'न्यायालय का नाम व प्रकरण क्रमांक', en: 'Court Name & Case Number', hinglish: 'Court Name & Case Number' }[lang];
  }

  if (
    /(?:court\s*name|न्यायालय\s*का\s*नाम|अदालत)/i.test(rawLabel) ||
    /(?:courtName|^court$)/i.test(fieldId)
  ) {
    return { hi: 'न्यायालय का नाम', en: 'Court Name', hinglish: 'Court Name' }[lang];
  }

  // 6. FIR / Crime / Case No (STRICT match - never match firDistrict, firPs, firYear, majorCrime, courtCase!)
  if (
    /(?:^(?:fir|crime|case)(?:_?no|_?num|_?number)?$|^dispFirNum$|^(?:fir|crime|case)$|\b(?:fir|crime|case)\s*(?:no|number|num|क्रमांक|संख्या)\b|^अपराध\s*क्रमांक$|^मुकदमा\s*नंबर$)/i.test(rawLabel) ||
    /(?:^fir(?:_?no|_?num|_?number)?$|^crime(?:_?no|_?num|_?number)?$|^dispFirNum$|^firCrimeNumber$)/i.test(fieldId)
  ) {
    if (/अपराध\s*क्रमांक/i.test(rawLabel) || /crime/i.test(fieldId)) {
      return { hi: 'अपराध क्रमांक', en: 'Crime Number', hinglish: 'Crime Number' }[lang];
    }
    return {
      hi: 'एफ.आई.आर. नंबर',
      en: 'FIR No.',
      hinglish: 'FIR No.'
    }[lang];
  }

  // 7. Accused / Offender
  if (
    /(?:accused|आरोपी|अभियुक्त|मुल्जिम)/i.test(rawLabel) ||
    /(?:accusedName|^accused$)/i.test(fieldId)
  ) {
    return { hi: 'आरोपी का नाम', en: 'Accused Name', hinglish: 'Accused Name' }[lang];
  }

  // 8. History Sheeter
  if (
    /(?:history\s*sheeter|हिस्ट्रीशीटर)/i.test(rawLabel) ||
    /(?:historySheeter|^hs$|_hs$)/i.test(fieldId)
  ) {
    return { hi: 'हिस्ट्रीशीटर का नाम', en: 'History Sheeter Name', hinglish: 'History Sheeter Name' }[lang];
  }

  // 9. Investigating Officer / IO
  if (
    /(?:investigator|विवेचक|विवेचना\s*अधिकारी|i\.o\.)/i.test(rawLabel) ||
    /(?:investigatingOfficer|^io$|_io$)/i.test(fieldId)
  ) {
    return { hi: 'विवेचना अधिकारी', en: 'Investigating Officer', hinglish: 'Investigating Officer' }[lang];
  }

  // 10. Reason for Acquittal
  if (
    /(?:acquittal|दोषमुक्ति)/i.test(rawLabel) ||
    /(?:acquittalReason|reasonForAcquittal)/i.test(fieldId)
  ) {
    return { hi: 'दोषमुक्ति का कारण', en: 'Reason for Acquittal', hinglish: 'Reason for Acquittal' }[lang];
  }

  // 11. Post Review Action
  if (
    /(?:action|कार्रवाई|कारवाही|postreview)/i.test(rawLabel) ||
    /(?:postReviewAction|^action$)/i.test(fieldId)
  ) {
    return { hi: 'प्रस्तावित कार्रवाई', en: 'Proposed Action', hinglish: 'Proposed Action' }[lang];
  }

  // 12. Remarks / Additional Notes
  if (
    /(?:remark|टिप्पणी|notes|comment)/i.test(rawLabel) ||
    /(?:^remarks?$|^notes?$)/i.test(fieldId)
  ) {
    return { hi: 'टिप्पणी', en: 'Remarks', hinglish: 'Remarks' }[lang];
  }

  // 13. Alias / Nickname
  if (
    /(?:alias|nickname|उपनाम|उर्फ)/i.test(rawLabel) ||
    /(?:^alias$|^nickname$)/i.test(fieldId)
  ) {
    return { hi: 'उपनाम या उर्फ', en: 'Alias', hinglish: 'Alias' }[lang];
  }

  // 14. Offender Type / Classification
  if (
    (/(?:type|प्रकार)/i.test(rawLabel) && /(?:badmash|निगरानी|गुंडा|offender|history)/i.test(rawLabel)) ||
    (/(?:^type$|criminalType)/i.test(fieldId) && /(?:badmash|निगरानी|गुंडा|offender|history)/i.test(rawLabel))
  ) {
    return { hi: 'प्रकार / श्रेणी', en: 'Classification Type', hinglish: 'Classification Type' }[lang];
  }

  // 15. Status
  if (
    /(?:status|स्थिति)/i.test(rawLabel) ||
    /(?:^status$|^legalStatus$)/i.test(fieldId)
  ) {
    return { hi: 'वर्तमान स्थिति', en: 'Status', hinglish: 'Status' }[lang];
  }

  // 16. Residential Address
  if (
    /(?:residential\s*address|निवास|गाँव|ग्राम|मोहल्ला|street\s*address)/i.test(rawLabel) ||
    (/(?:residentialAddress|^address$)/i.test(fieldId) && !/(?:email|e-mail|mail|web|ip)/i.test(fieldId))
  ) {
    return { hi: 'निवास पता', en: 'Residential Address', hinglish: 'Residential Address' }[lang];
  }

  // 17. Email Address
  if (
    /(?:email|e-mail)/i.test(rawLabel) ||
    /(?:^email$|^emailAddress$)/i.test(fieldId)
  ) {
    return { hi: 'ईमेल पता', en: 'Email Address', hinglish: 'Email Address' }[lang];
  }

  // 18. Witness
  if (/(?:witness|गवाह|साक्षी)/i.test(rawLabel) || /(?:^witness$)/i.test(fieldId)) {
    return { hi: 'गवाह का नाम', en: 'Witness Name', hinglish: 'Witness Name' }[lang];
  }

  // 19. Victim
  if (/(?:victim|पीड़ित)/i.test(rawLabel) || /(?:^victim$)/i.test(fieldId)) {
    return { hi: 'पीड़ित का नाम', en: 'Victim Name', hinglish: 'Victim Name' }[lang];
  }

  return null;
};

export class QuestionGenerator {
  /**
   * Generates concise spoken and visual prompts for a Canonical Form Schema AST field.
   * Adheres to user instruction: Option 1 speaks ONLY what is written on the field
   * without verbose sentences. Prioritizes actual extracted DOM rawLabel.
   * @param {object} field Canonical AST Field node
   * @param {'en' | 'hi' | 'hinglish'} [language='hinglish']
   * @returns {{ spokenPrompt: string, displayPrompt: string, subtext: string }}
   */
  static generate(field, language = 'hinglish') {
    const lang = ['en', 'hi', 'hinglish'].includes(language) ? language : 'hinglish';
    const rawLabelCandidate = field.rawLabel || field.label || field.placeholder || '';
    const cleanLabel = cleanLabelForPrompt(rawLabelCandidate, '');
    const hasMeaningfulLabel = !isGenericLabel(cleanLabel);
    const semanticType = field.semanticType;
    const isConfirmation =
      semanticType === SEMANTIC_TYPES.GENERIC_CONFIRMATION ||
      (field.inputType === 'checkbox' && !field.type?.includes('group') && (!field.options || field.options.length <= 1));

    let spokenPrompt = '';
    let displayPrompt = '';
    let subtext = '';

    if (hasMeaningfulLabel) {
      // Direct label authority: Ask STRICTLY what is written on the field (English -> English, Hindi -> Hindi, Both -> Both)
      spokenPrompt = cleanLabel;
      displayPrompt = cleanLabel;
    } else {
      // Fallback: No meaningful raw label found in DOM, use canonical resolver or semantic fallback
      const canonicalResolved = resolveCanonicalQuestion(field, lang);
      if (canonicalResolved) {
        spokenPrompt = canonicalResolved;
        displayPrompt = spokenPrompt;
      } else {
        const fallbackLabel = field.name || 'Field';
        const cleanFallback = cleanLabelForPrompt(fallbackLabel, 'Field');
        let label = cleanFallback;

        if (lang === 'hi') {
          const lower = cleanFallback.toLowerCase();
          if (HINDI_LABEL_MAP[lower]) {
            label = HINDI_LABEL_MAP[lower];
          } else if (PROMPT_TEMPLATES[semanticType]?.hi) {
            label = PROMPT_TEMPLATES[semanticType].hi;
          }
        } else if (lang === 'en') {
          if (ENGLISH_LABEL_MAP[cleanFallback]) {
            label = ENGLISH_LABEL_MAP[cleanFallback];
          } else if (PROMPT_TEMPLATES[semanticType]?.en) {
            label = PROMPT_TEMPLATES[semanticType].en;
          }
        } else {
          if (ENGLISH_LABEL_MAP[cleanFallback]) {
            label = ENGLISH_LABEL_MAP[cleanFallback];
          }
        }

        spokenPrompt = label;
        displayPrompt = label;
      }
    }

    if (isConfirmation) {
      const promptLocale = TtsPhoneticNormalizer.detectSpeechLocale(displayPrompt, lang);
      subtext = promptLocale === 'hi-IN'
        ? 'हाँ / ना बोलें या टैप करें'
        : 'Answer Yes or No, or tap';
    } else {
      // If options exist, provide them in subtext so the user can see available choices
      const rawOptions = Array.isArray(field.options) ? field.options : [];
      const validOptions = rawOptions.filter(
        (opt) => opt.value !== '' && opt.label && !/select/i.test(opt.label)
      );
      if (validOptions.length > 0 && validOptions.length <= 6 && !subtext) {
        subtext = validOptions.map((o) => o.label || o.value).join(', ');
      }
    }

    // Attach supplementary constraints / subtext hints if not already set
    if (!subtext && SUBTEXT_TEMPLATES[semanticType] && SUBTEXT_TEMPLATES[semanticType][lang]) {
      subtext = SUBTEXT_TEMPLATES[semanticType][lang];
    }

    const speechLocale = TtsPhoneticNormalizer.detectSpeechLocale(displayPrompt, lang);

    return {
      spokenPrompt: TtsPhoneticNormalizer.prepareForSpeech(spokenPrompt, lang),
      displayPrompt,
      subtext,
      speechLocale
    };
  }

  /**
   * Generates concise localized sub-prompts for step-by-step Date entry (Day -> Month -> Year).
   * @param {object} field
   * @param {'day' | 'month' | 'year' | 'full'} step
   * @param {'en' | 'hi' | 'hinglish'} [language='hinglish']
   * @param {object} [dateState]
   * @returns {{ spokenPrompt: string, displayPrompt: string, subtext: string, speechLocale?: string }}
   */
  static generateDateStepPrompt(field, step = 'day', language = 'hinglish', dateState = {}) {
    const lang = ['en', 'hi', 'hinglish'].includes(language) ? language : 'hinglish';
    const rawCandidate = field.rawLabel || field.label || '';
    let rawLabel = cleanLabelForPrompt(rawCandidate, '');
    if (!rawLabel || /^(?:dob|date_of_birth|birth_date|birthdate)$/i.test(rawLabel)) {
      rawLabel = 'Date of Birth';
    }

    if (step === 'day' || step === 'full') {
      const hasDomLabel = Boolean(rawCandidate && !isGenericLabel(cleanLabelForPrompt(rawCandidate, '')));
      const promptLabel = hasDomLabel
        ? rawLabel
        : (lang === 'hi'
          ? (HINDI_LABEL_MAP[rawLabel.toLowerCase()] || (rawLabel === 'Date of Birth' ? 'जन्म तिथि' : rawLabel))
          : rawLabel);

      const speechLocale = TtsPhoneticNormalizer.detectSpeechLocale(promptLabel, lang);

      if (lang === 'hi' || speechLocale === 'hi-IN') {
        return {
          spokenPrompt: promptLabel,
          displayPrompt: promptLabel,
          subtext: 'तारीख बताएं (जैसे: 02/02/2005 या 2)',
          speechLocale
        };
      }
      if (lang === 'hinglish') {
        return {
          spokenPrompt: promptLabel,
          displayPrompt: promptLabel,
          subtext: 'Date batayein (jaise: 02/02/2005 ya 2)',
          speechLocale
        };
      }
      return {
        spokenPrompt: promptLabel,
        displayPrompt: promptLabel,
        subtext: 'State complete date (DD/MM/YYYY) or day (1-31)',
        speechLocale
      };
    }

    if (step === 'month') {
      const dayVal = dateState.day || '01';
      if (lang === 'hi') {
        return {
          spokenPrompt: 'महीना',
          displayPrompt: 'महीना (Month)',
          subtext: `तारीख: ${dayVal} दर्ज है। अब महीना बताएं (1-12)`
        };
      }
      if (lang === 'hinglish') {
        return {
          spokenPrompt: 'Month',
          displayPrompt: 'Month / Mahina',
          subtext: `Day: ${dayVal} darj hai. Ab mahina batayein (1-12)`
        };
      }
      return {
        spokenPrompt: 'Month',
        displayPrompt: 'Month',
        subtext: `Day: ${dayVal} saved. State month (1-12)`
      };
    }

    if (step === 'year') {
      const dayVal = dateState.day || '01';
      const monthVal = dateState.month || '01';
      if (lang === 'hi') {
        return {
          spokenPrompt: 'साल',
          displayPrompt: 'साल (Year)',
          subtext: `तारीख: ${dayVal}/${monthVal} दर्ज है। अब साल बताएं (जैसे: 2005)`
        };
      }
      if (lang === 'hinglish') {
        return {
          spokenPrompt: 'Year',
          displayPrompt: 'Year / Saal',
          subtext: `Date: ${dayVal}/${monthVal} darj hai. Ab saal batayein (jaise 2005)`
        };
      }
      return {
        spokenPrompt: 'Year',
        displayPrompt: 'Year',
        subtext: `Date: ${dayVal}/${monthVal} saved. State 4-digit year (e.g. 2005)`
      };
    }

    return QuestionGenerator.generate(field, language);
  }

  /**
   * Enforces Rule BR-QGN-03:
   * Prioritizes required fields before processing optional fields.
   * @param {Array<object>} fields
   * @returns {Array<object>}
   */
  static prioritizeFields(fields = []) {
    const required = fields.filter((f) => f.required);
    const optional = fields.filter((f) => !f.required);
    return [...required, ...optional];
  }

  /**
   * Retrieves the next pending field following BR-QGN-03 prioritization.
   * A field is considered pending if its status is 'pending' or not completed/skipped.
   * @param {Array<object>} fields
   * @returns {object | null}
   */
  static getNextPendingField(fields = []) {
    const sorted = QuestionGenerator.prioritizeFields(fields);
    return (
      sorted.find((f) => f.status !== 'completed' && f.status !== 'skipped') ||
      null
    );
  }
}
