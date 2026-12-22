/**
 * ConfidenceManager (MOD-UND-03)
 * Calculates and manages numeric confidence thresholds (0.0 to 1.0) for heuristic classification.
 */

export const CONFIDENCE_LEVELS = Object.freeze({
  EXACT_MATCH: 1.0,
  PARTIAL_MATCH: 0.85,
  TYPE_HEURISTIC: 0.75,
  FALLBACK: 0.40
});

export class ConfidenceManager {
  /**
   * Evaluates if a given confidence score meets the minimum confidence gate.
   * @param {number} score
   * @returns {boolean}
   */
  static isAcceptable(score) {
    return typeof score === 'number' && score >= 0.50;
  }

  /**
   * Normalizes a confidence score within the strict [0.0, 1.0] interval.
   * @param {number} score
   * @returns {number}
   */
  static normalize(score) {
    if (typeof score !== 'number' || Number.isNaN(score)) {
      return CONFIDENCE_LEVELS.FALLBACK;
    }
    return Math.min(1.0, Math.max(0.0, parseFloat(score.toFixed(2))));
  }
}

