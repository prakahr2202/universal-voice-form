/**
 * FormSession (MOD-SES-01)
 * In-memory conversational state and AST session manager.
 * Tracks field completion statuses, answers, error events, and exports canonical completion payloads.
 */

import { QuestionGenerator } from '../engine/QuestionGenerator.js';

export class FormSession {
  /**
   * @param {object} params
   * @param {string} [params.formId='form_default']
   * @param {'html' | 'json'} [params.sourceType='html']
   * @param {'en' | 'hi' | 'hinglish'} [params.language='hinglish']
   * @param {Array<object>} [params.fields=[]] Canonical AST field nodes
   */
  constructor({ formId = 'voice_form', sourceType = 'html', language = 'hinglish', fields = [], preserveOrder = false } = {}) {
    this.formId = formId;
    this.sourceType = sourceType;
    this.language = language;
    this.status = 'idle';
    this.preserveOrder = Boolean(preserveOrder);

    const initialFields = fields.map((f) => ({
      ...f,
      status: f.status === 'skipped' ? 'skipped' : (f.status === 'completed' ? 'completed' : 'pending'),
      value: f.value !== undefined ? f.value : null
    }));

    // Preserves natural visual DOM document order when preserveOrder is true;
    // Otherwise prioritizes required fields per Rule BR-QGN-03.
    this.fields = this.preserveOrder
      ? initialFields
      : QuestionGenerator.prioritizeFields(initialFields);

    this.currentFieldIndex = 0;
    this.answers = {};
    this.fields.forEach((f) => {
      if (f.value !== null && f.value !== undefined && f.value !== '') {
        this.answers[f.name || f.id] = f.value;
      }
    });
    this.errors = [];
    this.createdAt = new Date().toISOString();
  }

  /**
   * Retrieves the current active field in the conversational queue.
   * @returns {object | null}
   */
  getActiveField() {
    if (this.currentFieldIndex < 0 || this.currentFieldIndex >= this.fields.length) {
      return null;
    }
    return this.fields[this.currentFieldIndex];
  }

  /**
   * Sets the active field index directly, by field object reference, or by field identifier.
   * @param {number | string | object} fieldRef
   */
  setActiveField(fieldRef) {
    if (typeof fieldRef === 'number') {
      if (fieldRef >= 0 && fieldRef < this.fields.length) {
        this.currentFieldIndex = fieldRef;
      }
    } else if (typeof fieldRef === 'object' && fieldRef !== null) {
      const idx = this.fields.indexOf(fieldRef);
      if (idx !== -1) {
        this.currentFieldIndex = idx;
      }
    } else if (typeof fieldRef === 'string' && fieldRef) {
      const idx = this.fields.findIndex((f) => f.id === fieldRef || f.name === fieldRef);
      if (idx !== -1) {
        this.currentFieldIndex = idx;
      }
    }
  }

  /**
   * Stores a validated value for a field and marks it completed.
   * @param {string | object} fieldRef
   * @param {any} value
   */
  setFieldValue(fieldRef, value) {
    const field = this.fields.find(
      (f) => f === fieldRef || (fieldRef && (f.id === fieldRef || f.name === fieldRef))
    );
    if (field) {
      field.value = value;
      field.status = 'completed';
      this.answers[field.name || field.id] = value;
    }
  }

  /**
   * Marks a field as skipped. If force is true, allows skipping even if required.
   * @param {string | object} fieldRef
   * @param {boolean} [force=false]
   */
  setFieldSkipped(fieldRef, force = false) {
    const field = this.fields.find(
      (f) => f === fieldRef || (fieldRef && (f.id === fieldRef || f.name === fieldRef))
    );
    if (field && (force || !field.required)) {
      field.status = 'skipped';
    }
  }

  /**
   * Advances active pointer to the next pending field.
   * @returns {object | null}
   */
  nextField() {
    if (this.preserveOrder) {
      // 1. Search forward from current position
      for (let i = this.currentFieldIndex + 1; i < this.fields.length; i++) {
        if (this.fields[i].status !== 'completed' && this.fields[i].status !== 'skipped') {
          this.currentFieldIndex = i;
          return this.fields[i];
        }
      }
      // 2. If nothing pending ahead, check if any earlier fields are pending (wrap around)
      for (let i = 0; i <= this.currentFieldIndex; i++) {
        if (this.fields[i].status !== 'completed' && this.fields[i].status !== 'skipped') {
          this.currentFieldIndex = i;
          return this.fields[i];
        }
      }
      this.currentFieldIndex = -1;
      return null;
    }

    const nextPending = QuestionGenerator.getNextPendingField(this.fields);
    if (!nextPending) {
      this.currentFieldIndex = -1;
      return null;
    }
    const nextIdx = this.fields.indexOf(nextPending);
    if (nextIdx !== -1) {
      this.currentFieldIndex = nextIdx;
      return this.fields[this.currentFieldIndex];
    }
    return null;
  }

  /**
   * Moves active pointer backward to the preceding field.
   * Resets target field to pending so it can be re-filled or re-reviewed.
   * @returns {object | null}
   */
  previousField() {
    if (this.currentFieldIndex > 0) {
      this.currentFieldIndex--;
      const target = this.fields[this.currentFieldIndex];
      if (target) {
        target.status = 'pending';
      }
      return target;
    }
    return this.getActiveField();
  }

  /**
   * Checks whether all required fields have valid answers.
   * @returns {boolean}
   */
  isComplete() {
    const requiredFields = this.fields.filter((f) => f.required);
    if (requiredFields.length === 0) {
      return this.fields.every((f) => f.status === 'completed' || f.status === 'skipped');
    }
    return requiredFields.every((f) => f.status === 'completed' && f.value !== null && f.value !== '');
  }

  /**
   * Appends newly discovered fields (e.g. from a newly activated tab or dynamic sub-form).
   * Prevents duplicates by checking existing DOM element identity and explicit id/name,
   * while keeping newly mounted controls with synthetic field_N IDs unique across tabs.
   * @param {Array<object>} newFields
   */
  appendFields(newFields = []) {
    if (!Array.isArray(newFields) || newFields.length === 0) return;

    const existingElements = new Set(this.fields.map((f) => f.element).filter(Boolean));
    const existingIds = new Set(this.fields.map((f) => f.id || f.name).filter(Boolean));
    let syntheticCounter = this.fields.length;

    const freshNodes = [];
    for (const nf of newFields) {
      if (nf.element && existingElements.has(nf.element)) {
        continue;
      }

      const isSyntheticId =
        typeof nf.id === 'string' &&
        /^field_\d+$/.test(nf.id) &&
        (!nf.name || nf.name === nf.id);
      if (!isSyntheticId && (existingIds.has(nf.id) || (nf.name && existingIds.has(nf.name)))) {
        continue;
      }

      let resolvedId = nf.id;
      let resolvedName = nf.name;
      if (!resolvedId || existingIds.has(resolvedId)) {
        do {
          syntheticCounter++;
          resolvedId = `field_${syntheticCounter}`;
        } while (existingIds.has(resolvedId));
        if (!nf.name || nf.name === nf.id) {
          resolvedName = resolvedId;
        }
      }

      existingIds.add(resolvedId);
      if (resolvedName) existingIds.add(resolvedName);
      if (nf.element) existingElements.add(nf.element);

      freshNodes.push({
        ...nf,
        id: resolvedId,
        name: resolvedName,
        status: nf.status === 'skipped' ? 'skipped' : (nf.status === 'completed' ? 'completed' : 'pending'),
        value: nf.value !== undefined ? nf.value : null
      });
    }

    if (freshNodes.length > 0) {
      const prioritized = this.preserveOrder
        ? freshNodes
        : QuestionGenerator.prioritizeFields(freshNodes);
      this.fields = [...this.fields, ...prioritized];
    }
  }

  /**
   * Exports completed form payload strictly conforming to 06_API_AND_INTEGRATION.md Section 4.
   * @returns {object}
   */
  exportJSON() {
    const completedFields = this.fields.filter((f) => f.status === 'completed').length;
    const skippedFields = this.fields.filter((f) => f.status === 'skipped').length;

    return {
      formId: this.formId,
      sourceType: this.sourceType,
      completedAt: new Date().toISOString(),
      languageUsed: this.language,
      summary: {
        totalFields: this.fields.length,
        completedFields,
        skippedFields
      },
      data: { ...this.answers }
    };
  }
}

