/**
 * HTMLFormDetector (MOD-DET-02)
 * Universal DOM traversal for extracting form controls from any container:
 * standard forms, modals, non-form divs, custom interactive widgets,
 * multi-line textareas, contenteditable elements, and multilingual labels.
 */

export class FormNotFoundError extends Error {
  constructor(message = 'Target form element could not be found in DOM.') {
    super(message);
    this.name = 'FormNotFoundError';
  }
}

const IGNORED_INPUT_TYPES = new Set(['submit', 'reset', 'button', 'image', 'file']);

const OPTIONAL_REGEX = /\(\s*(?:optional|वैकल्पिक|ऐच्छिक|voluntary|not required)\s*\)|\b(?:optional|वैकल्पिक|ऐच्छिक)\b/i;

const escapeSelector = (str) => {
  if (typeof CSS !== 'undefined' && typeof CSS.escape === 'function') {
    return CSS.escape(str);
  }
  return str.replace(/([!"#$%&'()*+,.\/:;<=>?@[\\\]^`{|}~])/g, '\\$1');
};

const cleanLabelText = (text) => {
  if (!text) return '';
  return text
    .replace(/\s+/g, ' ')
    .replace(/[*:\s]+$/, '')
    .trim();
};

const getWrappingLabelText = (labelEl) => {
  const clone = labelEl.cloneNode(true);
  const nestedControls = clone.querySelectorAll('input, select, textarea, button, [contenteditable="true"]');
  nestedControls.forEach((ctrl) => ctrl.remove());
  return clone.textContent || '';
};

export class HTMLFormDetector {
  /**
   * Deep multilingual label resolution across standard and non-standard DOM layouts.
   * Traverses aria attributes, <label for>, wrapping labels, preceding headings (h1-h6),
   * sibling elements, and parent container labels.
   * @param {HTMLElement} el
   * @param {HTMLElement} container
   * @returns {string}
   */
  static resolveLabel(el, container) {
    // 1. Direct aria-label
    const ariaLabel = el.getAttribute('aria-label');
    if (ariaLabel && ariaLabel.trim()) {
      return cleanLabelText(ariaLabel);
    }

    // 2. aria-labelledby reference
    const ariaLabelledBy = el.getAttribute('aria-labelledby');
    if (ariaLabelledBy) {
      const ids = ariaLabelledBy.trim().split(/\s+/);
      const parts = ids
        .map((id) => {
          const refEl =
            (container ? container.querySelector(`#${escapeSelector(id)}`) : null) ||
            document.getElementById(id);
          return refEl ? refEl.textContent || '' : '';
        })
        .filter(Boolean);
      if (parts.length > 0) {
        return cleanLabelText(parts.join(' '));
      }
    }

    // 3. <label for="inputId">
    if (el.id) {
      const selector = `label[for="${escapeSelector(el.id)}"]`;
      const forLabel =
        (container ? container.querySelector(selector) : null) ||
        document.querySelector(selector);
      if (forLabel && forLabel.textContent) {
        return cleanLabelText(forLabel.textContent);
      }
    }

    // 4. Wrapping parent <label>
    const wrappingLabel = el.closest('label');
    if (wrappingLabel) {
      const text = getWrappingLabelText(wrappingLabel);
      if (text && text.trim()) {
        return cleanLabelText(text);
      }
    }

    // 5. Preceding heading elements (H1-H6) or sibling elements
    let prev = el.previousElementSibling;
    while (prev) {
      const tagName = prev.tagName.toUpperCase();
      if (
        ['LABEL', 'SPAN', 'P', 'DIV', 'B', 'STRONG', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'LEGEND', 'TH', 'TD'].includes(
          tagName
        )
      ) {
        const text = prev.textContent ? prev.textContent.trim() : '';
        if (text) {
          return cleanLabelText(text);
        }
      }
      prev = prev.previousElementSibling;
    }

    // 6. Parent container heading or label (e.g. .form-group, fieldset, or nested Tailwind wrapper like <div><label>...</label><div class="relative"><input/></div></div>)
    const parentWrapper = el.closest('.form-group, .form-row, .field, .input-group, fieldset, [role="group"]');
    if (parentWrapper) {
      const parentLabel = parentWrapper.querySelector('label, legend, h1, h2, h3, h4, h5, h6, .label, .field-label');
      if (parentLabel && parentLabel !== el && !parentLabel.contains(el)) {
        const text = parentLabel.textContent ? parentLabel.textContent.trim() : '';
        if (text) {
          return cleanLabelText(text);
        }
      }
    }

    // 6b. Walk up 1-2 single-control wrappers (handles icon/relative input wrappers in Tailwind/MUI/AntD)
    let wrapper = el.parentElement;
    let depth = 0;
    while (wrapper && wrapper !== container && depth < 2) {
      const wTag = wrapper.tagName ? wrapper.tagName.toUpperCase() : '';
      if (wTag === 'FORM' || wTag === 'BODY' || wTag === 'HTML') break;
      const controlCount = wrapper.querySelectorAll('input:not([type="hidden"]), select, textarea, [contenteditable="true"]').length;
      if (controlCount > 1) break;

      const directLabel = wrapper.querySelector('label, legend, .form-label, .field-label, .label');
      if (directLabel && directLabel !== el && !directLabel.contains(el)) {
        const text = directLabel.textContent ? directLabel.textContent.trim() : '';
        if (text) {
          return cleanLabelText(text);
        }
      }

      let wPrev = wrapper.previousElementSibling;
      while (wPrev) {
        const pTag = wPrev.tagName ? wPrev.tagName.toUpperCase() : '';
        if (['LABEL', 'SPAN', 'P', 'DIV', 'B', 'STRONG', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'LEGEND', 'TH', 'TD'].includes(pTag)) {
          const text = wPrev.textContent ? wPrev.textContent.trim() : '';
          if (text) {
            return cleanLabelText(text);
          }
        }
        wPrev = wPrev.previousElementSibling;
      }

      wrapper = wrapper.parentElement;
      depth++;
    }

    // 7. Fallback to placeholder, name, or id
    return cleanLabelText(
      el.getAttribute('placeholder') || el.getAttribute('name') || el.id || ''
    );
  }

  /**
   * Checks whether an element is actively visible in DOM (not hidden by CSS display/visibility or hidden attribute).
   * @param {HTMLElement} el
   * @returns {boolean}
   */
  static isVisible(el) {
    if (!el) return false;
    if (el.style && (el.style.display === 'none' || el.style.visibility === 'hidden')) {
      return false;
    }
    if (typeof el.closest === 'function') {
      const hiddenAncestor = el.closest('[style*="display: none"], [style*="visibility: hidden"], [hidden], .hidden, [aria-hidden="true"]:not([role="tab"])');
      if (hiddenAncestor) {
        return false;
      }
    }
    return true;
  }

  /**
   * Traverses any container (form, div, modal dialog, section) and extracts fields.
   * @param {HTMLElement | string} target
   * @param {object} [detectConfig={}]
   * @param {boolean} [detectConfig.onlyVisible=false]
   * @returns {Array<object>}
   */
  static detect(target, detectConfig = {}) {
    let container = null;

    if (typeof target === 'string') {
      container = document.querySelector(target);
    } else if (target && typeof target === 'object' && target.nodeType === Node.ELEMENT_NODE) {
      container = target;
    }

    if (!container) {
      throw new FormNotFoundError(
        typeof target === 'string'
          ? `Target form element "${target}" was not found in the DOM.`
          : 'Invalid or null DOM element provided to HTMLFormDetector.'
      );
    }

    // 1. Gather primary form controls and contenteditable elements
    const standardControls = ['INPUT', 'SELECT', 'TEXTAREA'].includes(container.tagName)
      ? [container]
      : Array.from(
        container.querySelectorAll('input, select, textarea, [contenteditable="true"]')
      );

    // 2. Gather custom interactive widgets ([role="combobox"], [role="listbox"], .tags, .pills, etc.)
    const customWidgets = Array.from(
      container.querySelectorAll(
        '[role="combobox"], [role="listbox"], [aria-haspopup="listbox"], .custom-select, .tags-input, .pills-input, .chips-input'
      )
    ).filter((widget) => {
      // Ignore if it wraps a standard control that is already in standardControls
      return !widget.querySelector('input, select, textarea');
    });

    // 3. Custom file upload triggers (skipped for voice form filling)
    const customUploadButtons = [];

    const allCandidates = [...standardControls, ...customWidgets];
    allCandidates.sort((a, b) => {
      if (a === b) return 0;
      const position = a.compareDocumentPosition(b);
      if (position & Node.DOCUMENT_POSITION_FOLLOWING) return -1;
      if (position & Node.DOCUMENT_POSITION_PRECEDING) return 1;
      return 0;
    });
    const fields = [];
    const processedElements = new Set();

    for (const el of allCandidates) {
      if (processedElements.has(el)) continue;
      processedElements.add(el);

      // In multi-tab or visible-only mode, skip elements currently hidden in DOM
      if (detectConfig?.onlyVisible && !HTMLFormDetector.isVisible(el)) {
        continue;
      }

      const tagName = el.tagName ? el.tagName.toLowerCase() : 'div';
      const rawType = (el.getAttribute('type') || '').toLowerCase();
      const isContentEditable = el.getAttribute('contenteditable') === 'true';

      // Ignore standard buttons and submit/reset actions (unless it's an explicit file upload trigger)
      if (
        tagName === 'input' &&
        IGNORED_INPUT_TYPES.has(rawType)
      ) {
        continue;
      }
      if (
        tagName === 'button' &&
        !customUploadButtons.includes(el)
      ) {
        continue;
      }

      // Determine control type
      let type = rawType || 'text';
      if (tagName === 'select') {
        type = 'select';
      } else if (tagName === 'textarea' || isContentEditable) {
        type = 'textarea';
      } else if (rawType === 'file' || customUploadButtons.includes(el)) {
        type = 'file';
      } else if (
        el.getAttribute('role') === 'combobox' ||
        el.getAttribute('role') === 'listbox' ||
        el.classList?.contains('custom-select')
      ) {
        type = 'select';
      } else if (
        el.classList?.contains('tags-input') ||
        el.classList?.contains('pills-input') ||
        el.classList?.contains('chips-input')
      ) {
        type = 'tags';
      }

      const rawId = el.getAttribute('id') || '';
      const name = el.getAttribute('name') || '';
      const id = rawId || name || `field_${processedElements.size}`;
      const placeholder = el.getAttribute('placeholder') || '';
      let rawLabel = HTMLFormDetector.resolveLabel(el, container);

      // Determine required flag with optionality heuristics
      let required =
        el.hasAttribute('required') ||
        el.required === true ||
        el.getAttribute('aria-required') === 'true';

      // Check if associated label or parent container indicates required (e.g. .form-label.required or * in text)
      const parentContainer = (typeof el.closest === 'function' ? el.closest('.form-group, .field, .input-group, .form-row, .col-4, .col-6, .col-12, .col-2') : null) || el.parentElement;
      if (!required && parentContainer) {
        const labelEl = parentContainer.querySelector('label, .form-label');
        if (labelEl) {
          if (
            labelEl.classList?.contains('required') ||
            labelEl.querySelector?.('.required, .required-star, [data-required="true"]') ||
            /\*/.test(labelEl.textContent || '')
          ) {
            required = true;
          }
        }
      }

      // Textual Optionality Heuristic: "(Optional)" / "(वैकल्पिक)" in label or placeholder overrides required
      if (OPTIONAL_REGEX.test(rawLabel) || OPTIONAL_REGEX.test(placeholder)) {
        required = false;
      }

      const pattern = el.getAttribute('pattern') || undefined;
      const min = el.getAttribute('min') || undefined;
      const max = el.getAttribute('max') || undefined;
      const maxLength = el.getAttribute('maxlength')
        ? parseInt(el.getAttribute('maxlength'), 10)
        : undefined;

      // Extract options from <select>, custom option elements, or grouped radio buttons
      let options = undefined;
      if (tagName === 'select') {
        options = Array.from(el.querySelectorAll('option')).map((opt) => ({
          label: cleanLabelText(opt.textContent || opt.value || ''),
          value: opt.value
        }));
      } else if (type === 'select' || type === 'tags') {
        const optionNodes = el.querySelectorAll('[role="option"], li, .option, .tag-item, .pill-item, .chip');
        if (optionNodes.length > 0) {
          options = Array.from(optionNodes).map((opt) => ({
            label: cleanLabelText(opt.textContent || opt.getAttribute('data-value') || ''),
            value: opt.getAttribute('data-value') || opt.getAttribute('value') || cleanLabelText(opt.textContent || '')
          }));
        }
      } else if (tagName === 'input' && rawType === 'radio' && name) {
        // Collect all radio inputs in the same group by name to populate available options
        const radioGroup = Array.from(
          (container || document).querySelectorAll(`input[type="radio"][name="${escapeSelector(name)}"]`)
        );
        if (radioGroup.length > 0) {
          radioGroup.forEach((r) => processedElements.add(r));
          options = radioGroup.map((r) => {
            const rVal = r.getAttribute('value') || '';
            const rLabel = HTMLFormDetector.resolveLabel(r, container) || rVal;
            return {
              label: cleanLabelText(rLabel || rVal),
              value: rVal
            };
          });

          // Resolve group label from parent form-group or fieldset
          const groupContainer = el.closest('.form-group, fieldset, .radio-pill-group, .radio-card-grid, .radio-group') || el.parentElement?.parentElement;
          if (groupContainer) {
            const labelEl = groupContainer.querySelector('.form-label, legend, label:not(.radio-pill):not(.radio-card)');
            if (labelEl) {
              const cleanedGroupLabel = cleanLabelText(labelEl.textContent || '');
              if (cleanedGroupLabel) {
                rawLabel = cleanedGroupLabel;
              }
            }
          }
        }
      } else if (tagName === 'input' && rawType === 'checkbox' && name) {
        // Collect all checkboxes in the same group by name to populate multi-select options
        const checkboxGroup = Array.from(
          (container || document).querySelectorAll(`input[type="checkbox"][name="${escapeSelector(name)}"]`)
        );
        if (checkboxGroup.length > 1) {
          checkboxGroup.forEach((c) => processedElements.add(c));
          type = 'checkbox-group';
          options = checkboxGroup.map((c) => {
            const cVal = c.getAttribute('value') || '';
            const cLabel = HTMLFormDetector.resolveLabel(c, container) || cVal;
            return {
              label: cleanLabelText(cLabel || cVal),
              value: cVal
            };
          });

          // Resolve group label from parent form-group, fieldset, or container
          const groupContainer = el.closest('.form-group, fieldset, .form-row, .field, [role="group"]') || el.parentElement?.parentElement;
          if (groupContainer) {
            const labelEl = groupContainer.querySelector('.form-label, legend, label:not(.checkbox-card):not(.checkbox-label):not(.checkbox-item)');
            if (labelEl) {
              const cleanedGroupLabel = cleanLabelText(labelEl.textContent || '');
              if (cleanedGroupLabel) {
                rawLabel = cleanedGroupLabel;
              }
            }
          }
        }
      }

      const field = {
        element: el,
        tagName,
        type,
        name,
        id: (type === 'checkbox-group' || rawType === 'radio') && name ? name : id,
        rawLabel,
        placeholder,
        required
      };

      const existingVal = el.value || (el.isContentEditable ? el.textContent : '') || '';
      if (existingVal && typeof existingVal === 'string' && existingVal.trim()) {
        field._initialDomValue = existingVal.trim();
        // Do not attach pre-existing field.value for radio buttons, select defaults, checkboxes, or sliders
        // so FormSession does not prematurely skip them during dialogue
        const isDefaultOptionControl =
          tagName === 'select' ||
          rawType === 'radio' ||
          rawType === 'checkbox' ||
          rawType === 'range' ||
          rawType === 'color';
        if (!isDefaultOptionControl) {
          field.value = existingVal.trim();
        }
      }

      if (pattern !== undefined) field.pattern = pattern;
      if (min !== undefined) field.min = min;
      if (max !== undefined) field.max = max;
      if (maxLength !== undefined && !Number.isNaN(maxLength)) field.maxLength = maxLength;
      if (options !== undefined) field.options = options;

      fields.push(field);
    }

    return fields;
  }
}
