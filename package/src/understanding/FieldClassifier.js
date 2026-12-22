/**
 * FieldClassifier (MOD-UND-01)
 * Deterministic heuristic semantic classification engine.
 * Implements BR-CLS-01 through BR-CLS-04 and compiles Canonical Form Schema AST.
 */

import { SEMANTIC_TYPES, FIELD_DICTIONARY } from './FieldDictionary.js';
import { CONFIDENCE_LEVELS, ConfidenceManager } from './ConfidenceManager.js';

export { SEMANTIC_TYPES };

const FATHER_TOKENS = new Set(['father', 'fathers', 'fathername', 'fathersname', 'pita', 'pitaji', 'walid']);
const MOTHER_TOKENS = new Set(['mother', 'mothers', 'mothername', 'mothersname', 'mata', 'maata', 'mataji', 'valida']);
const SPOUSE_TOKENS = new Set(['spouse', 'husband', 'wife', 'pati', 'patni', 'jeevansathi', 'shohar', 'begum']);
const PHONE_TOKENS = new Set(['phone', 'mobile', 'mob', 'contact', 'cell', 'whatsapp', 'doorbhash']);

const GENERIC_TYPES = new Set([
  SEMANTIC_TYPES.GENERIC_SELECT,
  SEMANTIC_TYPES.GENERIC_CONFIRMATION,
  SEMANTIC_TYPES.GENERIC_TEXT
]);

const tokenize = (str) => {
  if (!str) return [];
  return str
    .toLowerCase()
    .replace(/['’]/g, '')
    .split(/[^a-z0-9\u0900-\u097F]+/)
    .filter(Boolean);
};

const normalizeText = (str) => {
  if (!str) return '';
  return str
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9\u0900-\u097F]+/g, ' ')
    .trim();
};

const toSingleToken = (str) => {
  if (!str) return '';
  return str
    .toLowerCase()
    .replace(/[^a-z0-9\u0900-\u097F]/g, '');
};

const hasAnyToken = (text, tokenSet) => {
  if (!text) return false;
  const tokens = tokenize(text);
  for (const t of tokens) {
    if (tokenSet.has(t)) return true;
  }
  const single = toSingleToken(text);
  for (const t of tokenSet) {
    if (t === 'cell' && single.includes('miscell')) continue;
    if (single.includes(t)) return true;
  }
  return false;
};

const generateTargetSelector = (rawField, index) => {
  if (rawField.id) {
    return `#${rawField.id}`;
  }
  if (rawField.name) {
    return `${rawField.tagName || 'input'}[name="${rawField.name}"]`;
  }
  return `${rawField.tagName || 'input'}:nth-of-type(${index + 1})`;
};

export class FieldClassifier {
  /**
   * Classifies an unclassified field into a Canonical Form Schema AST node.
   * @param {object} rawField
   * @param {number} index
   * @returns {object} Canonical Field AST Node
   */
  static classify(rawField, index = 0) {
    const rawName = rawField.name || '';
    const rawId = rawField.id || '';
    const rawLabel = rawField.rawLabel || '';
    const placeholder = rawField.placeholder || '';
    const inputType = (rawField.type || 'text').toLowerCase();
    const tagName = (rawField.tagName || 'input').toLowerCase();

    let assignedType = null;
    let confidence = 0.0;

    // -------------------------------------------------------------------
    // Rule BR-CLS-02: Family Disambiguation (Father / Mother / Spouse)
    // -------------------------------------------------------------------
    if (
      hasAnyToken(rawName, FATHER_TOKENS) ||
      hasAnyToken(rawId, FATHER_TOKENS) ||
      hasAnyToken(rawLabel, FATHER_TOKENS) ||
      hasAnyToken(placeholder, FATHER_TOKENS)
    ) {
      assignedType = SEMANTIC_TYPES.FATHER_NAME;
      confidence = CONFIDENCE_LEVELS.EXACT_MATCH;
    } else if (
      hasAnyToken(rawName, MOTHER_TOKENS) ||
      hasAnyToken(rawId, MOTHER_TOKENS) ||
      hasAnyToken(rawLabel, MOTHER_TOKENS) ||
      hasAnyToken(placeholder, MOTHER_TOKENS)
    ) {
      assignedType = SEMANTIC_TYPES.MOTHER_NAME;
      confidence = CONFIDENCE_LEVELS.EXACT_MATCH;
    } else if (
      hasAnyToken(rawName, SPOUSE_TOKENS) ||
      hasAnyToken(rawId, SPOUSE_TOKENS) ||
      hasAnyToken(rawLabel, SPOUSE_TOKENS) ||
      hasAnyToken(placeholder, SPOUSE_TOKENS)
    ) {
      assignedType = SEMANTIC_TYPES.SPOUSE_NAME;
      confidence = CONFIDENCE_LEVELS.EXACT_MATCH;
    }

    // -------------------------------------------------------------------
    // Priority 1: Exact ID / Name Attribute Match (BR-CLS-01)
    // -------------------------------------------------------------------
    if (!assignedType) {
      const nameToken = toSingleToken(rawName);
      const idToken = toSingleToken(rawId);
      const nameTokens = tokenize(rawName);
      const idTokens = tokenize(rawId);
      const combinedTokens = [...nameTokens, ...idTokens];

      for (const [typeKey, dictEntry] of Object.entries(FIELD_DICTIONARY)) {
        if (GENERIC_TYPES.has(typeKey)) continue;

        const hasNegative = dictEntry.negativeTokens.some((neg) => combinedTokens.includes(neg));
        if (hasNegative) continue;

        const isExactMatch =
          dictEntry.exactTokens.includes(nameToken) ||
          dictEntry.exactTokens.includes(idToken) ||
          dictEntry.exactTokens.some((et) => combinedTokens.includes(et));

        if (isExactMatch) {
          assignedType = typeKey;
          confidence = CONFIDENCE_LEVELS.EXACT_MATCH;
          break;
        }
      }
    }

    // -------------------------------------------------------------------
    // Priority 2: Substring matching on rawLabel combined with type (BR-CLS-01 & BR-CLS-03)
    // -------------------------------------------------------------------
    if (!assignedType && (rawLabel || inputType === 'tel')) {
      // BR-CLS-03: Phone Disambiguation
      if (
        inputType === 'tel' ||
        hasAnyToken(rawLabel, PHONE_TOKENS) ||
        hasAnyToken(rawName, PHONE_TOKENS) ||
        hasAnyToken(rawId, PHONE_TOKENS)
      ) {
        assignedType = SEMANTIC_TYPES.PHONE_MOBILE;
        confidence = rawLabel ? CONFIDENCE_LEVELS.EXACT_MATCH : CONFIDENCE_LEVELS.TYPE_HEURISTIC;
      }
    }

    if (!assignedType && rawLabel) {
      const normLabel = normalizeText(rawLabel);
      const labelTokens = tokenize(rawLabel);

      for (const [typeKey, dictEntry] of Object.entries(FIELD_DICTIONARY)) {
        if (GENERIC_TYPES.has(typeKey)) continue;

        const hasNegative = dictEntry.negativeTokens.some((neg) => labelTokens.includes(neg));
        if (hasNegative) continue;

        // Check multi-word phrase matching
        for (const phrase of dictEntry.phrases) {
          const normPhrase = normalizeText(phrase);
          if (normLabel === normPhrase) {
            assignedType = typeKey;
            confidence = CONFIDENCE_LEVELS.EXACT_MATCH;
            break;
          }
          if (normLabel.includes(normPhrase)) {
            assignedType = typeKey;
            confidence = CONFIDENCE_LEVELS.PARTIAL_MATCH;
            break;
          }
        }
        if (assignedType) break;

        // Check token intersection
        const matchesToken = dictEntry.exactTokens.some((token) => labelTokens.includes(token));
        if (matchesToken) {
          assignedType = typeKey;
          confidence = CONFIDENCE_LEVELS.PARTIAL_MATCH;
          break;
        }
      }
    }

    // -------------------------------------------------------------------
    // Priority 3: Placeholder Text Matching (BR-CLS-01)
    // -------------------------------------------------------------------
    if (!assignedType && placeholder) {
      const normPlaceholder = normalizeText(placeholder);
      const placeTokens = tokenize(placeholder);

      for (const [typeKey, dictEntry] of Object.entries(FIELD_DICTIONARY)) {
        if (GENERIC_TYPES.has(typeKey)) continue;

        const hasNegative = dictEntry.negativeTokens.some((neg) => placeTokens.includes(neg));
        if (hasNegative) continue;

        for (const phrase of dictEntry.phrases) {
          if (normPlaceholder.includes(normalizeText(phrase))) {
            assignedType = typeKey;
            confidence = CONFIDENCE_LEVELS.PARTIAL_MATCH;
            break;
          }
        }
        if (assignedType) break;

        if (dictEntry.exactTokens.some((t) => placeTokens.includes(t))) {
          assignedType = typeKey;
          confidence = CONFIDENCE_LEVELS.PARTIAL_MATCH;
          break;
        }
      }
    }

    // -------------------------------------------------------------------
    // Priority 4: Native HTML type attribute defaults (BR-CLS-01)
    // -------------------------------------------------------------------
    if (!assignedType) {
      switch (inputType) {
        case 'tel':
          assignedType = SEMANTIC_TYPES.PHONE_MOBILE;
          confidence = CONFIDENCE_LEVELS.TYPE_HEURISTIC;
          break;
        case 'email':
          assignedType = SEMANTIC_TYPES.EMAIL_ADDRESS;
          confidence = CONFIDENCE_LEVELS.TYPE_HEURISTIC;
          break;
        case 'date':
          assignedType = SEMANTIC_TYPES.DATE_OF_BIRTH;
          confidence = CONFIDENCE_LEVELS.TYPE_HEURISTIC;
          break;
        case 'file':
          assignedType = SEMANTIC_TYPES.FILE_ATTACHMENT;
          confidence = CONFIDENCE_LEVELS.EXACT_MATCH;
          break;
        case 'tags':
        case 'pills':
        case 'checkbox-group':
          assignedType = SEMANTIC_TYPES.MULTI_SELECT_TAGS;
          confidence = CONFIDENCE_LEVELS.PARTIAL_MATCH;
          break;
        case 'textarea':
          assignedType = SEMANTIC_TYPES.FREEFORM_NOTES;
          confidence = CONFIDENCE_LEVELS.PARTIAL_MATCH;
          break;
        case 'checkbox':
          // Check if confirmation keyword in label
          if (rawLabel && tokenize(rawLabel).some((t) => ['agree', 'terms', 'consent', 'newsletter', 'subscribe'].includes(t))) {
            assignedType = SEMANTIC_TYPES.GENERIC_CONFIRMATION;
            confidence = CONFIDENCE_LEVELS.PARTIAL_MATCH;
          }
          break;
        default:
          if (tagName === 'select' || (Array.isArray(rawField.options) && rawField.options.length > 0)) {
            const hasGenderOptions =
              Array.isArray(rawField.options) &&
              rawField.options.some((opt) =>
                ['male', 'female', 'other', 'purush', 'mahila'].includes(
                  (opt.value || opt.label || '').toLowerCase()
                )
              );
            if (hasGenderOptions) {
              assignedType = SEMANTIC_TYPES.GENDER;
              confidence = CONFIDENCE_LEVELS.PARTIAL_MATCH;
            }
          } else if (tagName === 'textarea') {
            assignedType = SEMANTIC_TYPES.FREEFORM_NOTES;
            confidence = CONFIDENCE_LEVELS.PARTIAL_MATCH;
          }
          break;
      }
    }

    // -------------------------------------------------------------------
    // Priority 5 / Rule BR-CLS-04: Low-confidence Fallback
    // -------------------------------------------------------------------
    if (!assignedType || !ConfidenceManager.isAcceptable(confidence)) {
      if (tagName === 'select' || (Array.isArray(rawField.options) && rawField.options.length > 0)) {
        assignedType = SEMANTIC_TYPES.GENERIC_SELECT;
      } else if (inputType === 'checkbox') {
        assignedType = SEMANTIC_TYPES.GENERIC_CONFIRMATION;
      } else if (tagName === 'textarea' || inputType === 'textarea') {
        assignedType = SEMANTIC_TYPES.FREEFORM_NOTES;
      } else {
        assignedType = SEMANTIC_TYPES.GENERIC_TEXT;
      }
      confidence = CONFIDENCE_LEVELS.FALLBACK;
    }

    // Construct Canonical Validation Rules
    const validationRules = {};
    if (rawField.required) validationRules.required = true;
    if (rawField.pattern) validationRules.regex = rawField.pattern;
    if (rawField.min !== undefined) validationRules.min = rawField.min;
    if (rawField.max !== undefined) validationRules.max = rawField.max;
    if (rawField.maxLength !== undefined) validationRules.maxLength = rawField.maxLength;

    // Apply default canonical validation regex if none explicitly defined
    if (!validationRules.regex) {
      if (assignedType === SEMANTIC_TYPES.PHONE_MOBILE) {
        validationRules.regex = '^[6-9]\\d{9}$';
      } else if (assignedType === SEMANTIC_TYPES.POSTAL_PINCODE) {
        validationRules.regex = '^\\d{6}$';
      } else if (assignedType === SEMANTIC_TYPES.GOVT_ID_AADHAAR) {
        validationRules.regex = '^\\d{12}$';
      } else if (assignedType === SEMANTIC_TYPES.GOVT_ID_PAN) {
        validationRules.regex = '^[A-Z]{5}[0-9]{4}[A-Z]$';
      }
    }

    const fieldId = rawField.id || rawField.name || `field_${String(index + 1).padStart(2, '0')}`;
    const fieldName = rawField.name || rawField.id || `field_${index + 1}`;

    const isFile = rawField.type === 'file' || inputType === 'file';
    let options = rawField.options || null;
    if (assignedType === SEMANTIC_TYPES.GENERIC_CONFIRMATION && (!options || options.length === 0)) {
      options = [
        { label: 'Yes', value: true },
        { label: 'No', value: false }
      ];
    }

    return {
      id: fieldId,
      name: fieldName,
      targetSelector: generateTargetSelector(rawField, index),
      label: rawField.label || rawField.rawLabel || undefined,
      rawLabel: rawField.rawLabel || fieldName,
      semanticType: assignedType,
      type: rawField.type || inputType,
      inputType,
      confidence: ConfidenceManager.normalize(confidence),
      required: Boolean(rawField.required),
      validationRules,
      options,
      status: isFile ? 'skipped' : 'pending',
      value: null,
      element: rawField.element || null
    };
  }

  /**
   * Compiles an array of unclassified fields into Canonical AST nodes.
   * @param {Array<object>} rawFields
   * @returns {Array<object>}
   */
  static classifyAll(rawFields = []) {
    return rawFields.map((field, idx) => FieldClassifier.classify(field, idx));
  }
}
