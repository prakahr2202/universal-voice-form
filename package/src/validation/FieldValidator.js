/**
 * FieldValidator (MOD-VAL-01)
 * Pure deterministic validation engine for evaluated form values.
 * Evaluates required constraints, regex patterns, date bounds,
 * numeric bounds, and select option validity.
 */

import { SEMANTIC_TYPES } from '../understanding/FieldDictionary.js';
import { AnswerProcessor } from '../engine/AnswerProcessor.js';

export const VALIDATION_ERRORS = Object.freeze({
  REQUIRED: {
    errorCode: 'REQUIRED_FIELD_EMPTY',
    errorMessage: {
      en: 'This field is required. Please provide a value.',
      hi: 'यह फ़ील्ड अनिवार्य है। कृपया एक मान बताएं।',
      hinglish: 'Yeh field zaroori hai. Kripya value batayein.'
    }
  },
  INVALID_PHONE: {
    errorCode: 'INVALID_PHONE_NUMBER',
    errorMessage: {
      en: 'Please provide a valid 10-digit mobile number.',
      hi: 'कृपया 10 अंकों का मान्य मोबाइल नंबर बताएं।',
      hinglish: 'Kripya 10 ankon ka valid mobile number batayein.'
    }
  },
  INVALID_EMAIL: {
    errorCode: 'INVALID_EMAIL_ADDRESS',
    errorMessage: {
      en: 'Please provide a valid email address.',
      hi: 'कृपया एक मान्य ईमेल पता बताएं।',
      hinglish: 'Kripya valid email address batayein.'
    }
  },
  INVALID_DATE: {
    errorCode: 'INVALID_DATE',
    errorMessage: {
      en: 'Please provide a valid date in the past.',
      hi: 'कृपया एक मान्य जन्म तिथि बताएं।',
      hinglish: 'Kripya valid date batayein.'
    }
  },
  INVALID_PINCODE: {
    errorCode: 'INVALID_PINCODE',
    errorMessage: {
      en: 'Please provide a valid 6-digit postal PIN code.',
      hi: 'कृपया 6 अंकों का मान्य पिन कोड बताएं।',
      hinglish: 'Kripya 6 ankon ka valid PIN code batayein.'
    }
  },
  INVALID_AADHAAR: {
    errorCode: 'INVALID_AADHAAR',
    errorMessage: {
      en: 'Please provide a valid 12-digit Aadhaar number.',
      hi: 'कृपया 12 अंकों का मान्य आधार नंबर बताएं।',
      hinglish: 'Kripya 12 ankon ka valid Aadhaar number batayein.'
    }
  },
  INVALID_PAN: {
    errorCode: 'INVALID_PAN',
    errorMessage: {
      en: 'Please provide a valid 10-character PAN number.',
      hi: 'कृपया 10 अक्षरों का मान्य पैन नंबर बताएं।',
      hinglish: 'Kripya valid 10-character PAN number batayein.'
    }
  },
  PATTERN_MISMATCH: {
    errorCode: 'PATTERN_MISMATCH',
    errorMessage: {
      en: 'The provided value does not match the required format.',
      hi: 'दिया गया मान आवश्यक प्रारूप से मेल नहीं खाता है।',
      hinglish: 'Diya gaya value format se match nahi karta.'
    }
  },
  INVALID_OPTION: {
    errorCode: 'INVALID_OPTION',
    errorMessage: {
      en: 'Please select one of the valid options.',
      hi: 'कृपया दिए गए विकल्पों में से एक का चयन करें।',
      hinglish: 'Kripya diye gaye options mein se chunein.'
    }
  },
  OUT_OF_BOUNDS: {
    errorCode: 'OUT_OF_BOUNDS',
    errorMessage: {
      en: 'Value is outside the allowed range.',
      hi: 'मान अनुमत सीमा से बाहर है।',
      hinglish: 'Value allowed range se bahar hai.'
    }
  }
});

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[6-9]\d{9}$/;
const PINCODE_REGEX = /^\d{6}$/;
const AADHAAR_REGEX = /^\d{12}$/;
const PAN_REGEX = /^[A-Z]{5}[0-9]{4}[A-Z]$/;

export class FieldValidator {
  /**
   * Validates a normalized value against field validation rules and semantic type.
   * @param {any} value
   * @param {object} [rules={}]
   * @param {object} [field={}]
   * @returns {{ isValid: boolean, errorCode?: string, errorMessage?: { en: string, hi: string, hinglish: string } }}
   */
  static validate(value, rules = {}, field = {}) {
    const isRequired = Boolean(rules.required || field.required);
    const semanticType = field.semanticType;
    const inputType = field.inputType || 'text';

    // 1. Required Check
    const isBoolChecked = value === true || (typeof value === 'string' && /^(true|yes|agree|accept|haan|ha|1|ok)$/i.test(value.trim()));
    const isEmpty =
      value === null ||
      value === undefined ||
      (typeof value === 'string' && value.trim() === '') ||
      (Array.isArray(value) && value.length === 0) ||
      (inputType === 'checkbox' && isRequired && !isBoolChecked);

    if (isEmpty) {
      if (isRequired) {
        return { isValid: false, ...VALIDATION_ERRORS.REQUIRED };
      }
      return { isValid: true };
    }

    const strValue = String(value).trim();

    // 2. Phone Validation
    if (semanticType === SEMANTIC_TYPES.PHONE_MOBILE || inputType === 'tel') {
      if (!PHONE_REGEX.test(strValue)) {
        return { isValid: false, ...VALIDATION_ERRORS.INVALID_PHONE };
      }
    }

    // 3. Email Validation
    if (semanticType === SEMANTIC_TYPES.EMAIL_ADDRESS || inputType === 'email') {
      if (!EMAIL_REGEX.test(strValue)) {
        return { isValid: false, ...VALIDATION_ERRORS.INVALID_EMAIL };
      }
    }

    // 4. Postal PIN Code Validation
    if (semanticType === SEMANTIC_TYPES.POSTAL_PINCODE) {
      if (!PINCODE_REGEX.test(strValue)) {
        return { isValid: false, ...VALIDATION_ERRORS.INVALID_PINCODE };
      }
    }

    // 5. Government ID Validation (Aadhaar & PAN)
    if (semanticType === SEMANTIC_TYPES.GOVT_ID_AADHAAR) {
      if (!AADHAAR_REGEX.test(strValue)) {
        return { isValid: false, ...VALIDATION_ERRORS.INVALID_AADHAAR };
      }
    }
    if (semanticType === SEMANTIC_TYPES.GOVT_ID_PAN) {
      if (!PAN_REGEX.test(strValue.toUpperCase())) {
        return { isValid: false, ...VALIDATION_ERRORS.INVALID_PAN };
      }
    }

    // 6. Date Validation
    if (semanticType === SEMANTIC_TYPES.DATE_OF_BIRTH || inputType === 'date' || inputType === 'datetime-local') {
      const match = strValue.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T\s](\d{2}):(\d{2}))?/);
      if (!match) {
        return { isValid: false, ...VALIDATION_ERRORS.INVALID_DATE };
      }
      const [_, year, month, day] = match.map(Number);
      const dateObj = new Date(year, month - 1, day);
      if (
        dateObj.getFullYear() !== year ||
        dateObj.getMonth() !== month - 1 ||
        dateObj.getDate() !== day
      ) {
        return { isValid: false, ...VALIDATION_ERRORS.INVALID_DATE };
      }

      if (semanticType === SEMANTIC_TYPES.DATE_OF_BIRTH) {
        const now = new Date();
        const maxYear = now.getFullYear() + 2;
        const minDate = new Date('1900-01-01');
        if (dateObj.getFullYear() > maxYear || dateObj < minDate) {
          return { isValid: false, ...VALIDATION_ERRORS.INVALID_DATE };
        }
      }
    }

    // 7. Options / Select / Radio Matching
    if (Array.isArray(field.options) && field.options.length > 0) {
      const validOptionValues = field.options
        .map((opt) => String(opt.value).toLowerCase())
        .filter((v) => v !== '');

      if (validOptionValues.length > 0) {
        if (Array.isArray(value)) {
          const allValid = value.every((v) => {
            const lowerV = String(v).toLowerCase();
            return (
              validOptionValues.includes(lowerV) ||
              field.options.some((opt) => (opt.label || '').toLowerCase() === lowerV) ||
              AnswerProcessor.fuzzyMatchOption(String(v), field.options) !== null
            );
          });
          if (!allValid) {
            return { isValid: false, ...VALIDATION_ERRORS.INVALID_OPTION };
          }
          return { isValid: true };
        }

        const lowerVal = strValue.toLowerCase();
        let isMatched =
          validOptionValues.includes(lowerVal) ||
          field.options.some((opt) => (opt.label || '').toLowerCase() === lowerVal);

        if (!isMatched) {
          const fuzzyMatched = AnswerProcessor.fuzzyMatchOption(strValue, field.options);
          if (fuzzyMatched !== null) {
            isMatched = true;
          }
        }

        if (!isMatched) {
          return { isValid: false, ...VALIDATION_ERRORS.INVALID_OPTION };
        }
      }
    }

    // 8. Custom Regex Pattern (from HTML5 pattern attribute or AST)
    const patternStr = rules.pattern || rules.regex;
    if (patternStr) {
      try {
        const regex = new RegExp(patternStr);
        if (!regex.test(strValue)) {
          return { isValid: false, ...VALIDATION_ERRORS.PATTERN_MISMATCH };
        }
      } catch (e) {
        // Fallback if regex string is malformed
      }
    }

    // 9. Numeric Bounds (min / max)
    if (rules.min !== undefined || rules.max !== undefined) {
      const numVal = parseFloat(strValue);
      if (!Number.isNaN(numVal)) {
        if (rules.min !== undefined && numVal < parseFloat(rules.min)) {
          return { isValid: false, ...VALIDATION_ERRORS.OUT_OF_BOUNDS };
        }
        if (rules.max !== undefined && numVal > parseFloat(rules.max)) {
          return { isValid: false, ...VALIDATION_ERRORS.OUT_OF_BOUNDS };
        }
      }
    }

    // 10. String Length Bounds (minLength / maxLength)
    if (rules.minLength !== undefined && strValue.length < rules.minLength) {
      return { isValid: false, ...VALIDATION_ERRORS.PATTERN_MISMATCH };
    }
    if (rules.maxLength !== undefined && strValue.length > rules.maxLength) {
      return { isValid: false, ...VALIDATION_ERRORS.PATTERN_MISMATCH };
    }

    return { isValid: true };
  }
}

