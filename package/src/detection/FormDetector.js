/**
 * FormDetector (MOD-DET-01)
 * Facade router for form detection across diverse input formats.
 */

import { HTMLFormDetector, FormNotFoundError } from './HTMLFormDetector.js';

export { FormNotFoundError };

export class FormDetector {
  /**
   * Detects form fields from a supported source.
   * @param {{ type: 'html' | 'json', element?: HTMLElement | string, schema?: object }} source
   * @returns {Array<object>}
   */
  static detect(source) {
    if (!source || typeof source !== 'object') {
      throw new Error('FormDetector requires a valid source configuration object.');
    }

    switch (source.type) {
      case 'html':
        return HTMLFormDetector.detect(source.element);

      case 'json':
        throw new Error('JSON form parsing is handled via JSONFormParser (Phase 2).');

      default:
        throw new Error(`Unsupported source type: "${source.type}". Expected "html" or "json".`);
    }
  }
}

