/**
 * FormFiller (MOD-ENG-03)
 * Populates DOM form inputs using native prototype property descriptors
 * and dispatches synthetic bubbling events to ensure complete React/Vue/Angular
 * controlled component synchronization.
 * Supports HTMLInputElement, HTMLSelectElement, HTMLTextAreaElement,
 * contenteditable regions, and custom dropdown/tag widgets.
 * Strictly enforces BR-MUT-01 (descriptor setter mutation) and BR-MUT-02 (never submit automatically).
 */

export class FormFiller {
  /**
   * Sets value on an HTMLInputElement using native prototype descriptor.
   * @param {HTMLInputElement} element
   * @param {any} value
   */
  static setInputValue(element, value) {
    let stringVal = value !== null && value !== undefined ? String(value) : '';
    const type = (element.getAttribute ? element.getAttribute('type') || '' : '').toLowerCase();
    if (type === 'datetime-local' && /^\d{4}-\d{2}-\d{2}$/.test(stringVal)) {
      stringVal = `${stringVal}T09:00`;
    }

    // React synthetic event tracker hack: forces React's internal tracker to register a change
    const tracker = element._valueTracker;
    if (tracker) {
      tracker.setValue(stringVal + '_prev');
    }

    let proto = Object.getPrototypeOf(element);
    let valueSetter = Object.getOwnPropertyDescriptor(element, 'value')?.set;
    let protoSetter = null;

    while (proto) {
      const descriptor = Object.getOwnPropertyDescriptor(proto, 'value');
      if (descriptor && descriptor.set) {
        protoSetter = descriptor.set;
        break;
      }
      proto = Object.getPrototypeOf(proto);
    }

    if (protoSetter && valueSetter !== protoSetter) {
      protoSetter.call(element, stringVal);
    } else if (valueSetter) {
      valueSetter.call(element, stringVal);
    } else {
      element.value = stringVal;
    }

    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
    element.dispatchEvent(new Event('blur', { bubbles: true }));
  }

  /**
   * Sets checked state on a checkbox using native prototype descriptor.
   * @param {HTMLInputElement} element
   * @param {boolean} checked
   */
  static setCheckboxValue(element, checked) {
    const isChecked = Boolean(checked);

    if (element.checked !== isChecked) {
      try {
        element.click();
      } catch (e) { }
    }

    if (element.checked !== isChecked) {
      let proto = Object.getPrototypeOf(element);
      let protoSetter = null;

      while (proto) {
        const descriptor = Object.getOwnPropertyDescriptor(proto, 'checked');
        if (descriptor && descriptor.set) {
          protoSetter = descriptor.set;
          break;
        }
        proto = Object.getPrototypeOf(proto);
      }

      if (protoSetter) {
        protoSetter.call(element, isChecked);
      } else {
        element.checked = isChecked;
      }

      element.dispatchEvent(new Event('input', { bubbles: true }));
      element.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }

  /**
   * Sets checked state on a group of checkboxes sharing the same name.
   * @param {HTMLInputElement} element
   * @param {string | Array<string>} value
   * @param {object} [field]
   */
  static setCheckboxGroupValue(element, value, field = {}) {
    const name = element.name;
    const form = element.form;
    const checkboxes = form
      ? Array.from(form.elements).filter(
        (el) => el.tagName === 'INPUT' && el.type === 'checkbox' && el.name === name
      )
      : Array.from(document.querySelectorAll(`input[type="checkbox"][name="${name}"]`));

    let selectedValues = Array.isArray(value)
      ? value.map((v) => String(v).toLowerCase().trim())
      : [String(value).toLowerCase().trim()];

    const hasNone = selectedValues.some((v) => /^(?:none|no|kuch nahi|nahi|nil|na)$/i.test(v));
    const hasCondition = selectedValues.some((v) => !/^(?:none|no|kuch nahi|nahi|nil|na)$/i.test(v) && v !== '');

    if (hasCondition) {
      selectedValues = selectedValues.filter((v) => !/^(?:none|no|kuch nahi|nahi|nil|na)$/i.test(v));
    } else if (hasNone) {
      selectedValues = ['none'];
    }

    checkboxes.forEach((cb) => {
      const cbVal = String(cb.value || '').toLowerCase().trim();
      const cbText = (cb.closest('label')?.textContent || '').toLowerCase().trim();

      const isNoneOption = /^(?:none|no|kuch nahi|nahi|nil|na)$/i.test(cbVal) || /^(?:none|no|kuch nahi|nahi|nil|na)$/i.test(cbText);

      let shouldBeChecked = false;
      if (hasCondition && isNoneOption) {
        shouldBeChecked = false;
      } else if (hasNone && !isNoneOption) {
        shouldBeChecked = false;
      } else {
        shouldBeChecked = selectedValues.some(
          (sv) => sv === cbVal || sv === cbText || cbVal.includes(sv) || sv.includes(cbVal) || cbText.includes(sv)
        );
      }

      if (cb.checked !== shouldBeChecked) {
        try {
          cb.click();
        } catch (e) { }
        if (cb.checked !== shouldBeChecked) {
          FormFiller.setCheckboxValue(cb, shouldBeChecked);
        }
      }
    });
  }

  /**
   * Selects radio button matching the target value.
   * @param {HTMLInputElement} element
   * @param {string} value
   */
  static setRadioValue(element, value) {
    const name = element.name;
    const form = element.form;
    const radios = form
      ? Array.from(form.elements).filter(
        (el) => el.tagName === 'INPUT' && el.type === 'radio' && el.name === name
      )
      : Array.from(document.querySelectorAll(`input[type="radio"][name="${name}"]`));

    const targetRadio = radios.find(
      (r) => String(r.value).toLowerCase() === String(value).toLowerCase()
    );

    const radioToSelect = targetRadio || element;
    if (radioToSelect) {
      // Native click event to trigger React/Vue synthetic onChange on controlled radios
      try {
        radioToSelect.click();
      } catch (e) { }
      FormFiller.setCheckboxValue(radioToSelect, true);
    }
  }

  /**
   * Sets value on a HTMLSelectElement using native prototype descriptor.
   * @param {HTMLSelectElement} element
   * @param {string} value
   */
  static setSelectValue(element, value) {
    const stringVal = String(value);

    const tracker = element._valueTracker;
    if (tracker) {
      tracker.setValue(stringVal + '_prev');
    }

    let proto = Object.getPrototypeOf(element);
    let protoSetter = null;

    while (proto) {
      const descriptor = Object.getOwnPropertyDescriptor(proto, 'value');
      if (descriptor && descriptor.set) {
        protoSetter = descriptor.set;
        break;
      }
      proto = Object.getPrototypeOf(proto);
    }

    if (protoSetter) {
      protoSetter.call(element, stringVal);
    } else {
      element.value = stringVal;
    }

    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
    element.dispatchEvent(new Event('blur', { bubbles: true }));
  }

  /**
   * Sets value on a HTMLTextAreaElement using native prototype descriptor.
   * @param {HTMLTextAreaElement} element
   * @param {string} value
   */
  static setTextAreaValue(element, value) {
    const stringVal = value !== null && value !== undefined ? String(value) : '';

    const tracker = element._valueTracker;
    if (tracker) {
      tracker.setValue(stringVal + '_prev');
    }

    let proto = Object.getPrototypeOf(element);
    let protoSetter = null;

    while (proto) {
      const descriptor = Object.getOwnPropertyDescriptor(proto, 'value');
      if (descriptor && descriptor.set) {
        protoSetter = descriptor.set;
        break;
      }
      proto = Object.getPrototypeOf(proto);
    }

    if (protoSetter) {
      protoSetter.call(element, stringVal);
    } else {
      element.value = stringVal;
    }

    element.dispatchEvent(new Event('input', { bubbles: true }));
    element.dispatchEvent(new Event('change', { bubbles: true }));
    element.dispatchEvent(new Event('blur', { bubbles: true }));
  }

  /**
   * Mutates the target form control based on its tagName and type.
   * Strictly enforces BR-MUT-01 & BR-MUT-02 (never submits form).
   * @param {HTMLElement} element
   * @param {any} value
   * @param {object} [field]
   */
  static fill(element, value, field = {}) {
    if (!element || typeof element !== 'object') return;

    // Handle contenteditable regions
    if (element.getAttribute && element.getAttribute('contenteditable') === 'true') {
      element.textContent = value !== null && value !== undefined ? String(value) : '';
      element.dispatchEvent(new Event('input', { bubbles: true }));
      element.dispatchEvent(new Event('change', { bubbles: true }));
      element.dispatchEvent(new Event('blur', { bubbles: true }));
      return;
    }

    const tagName = element.tagName ? element.tagName.toLowerCase() : '';
    const type = (element.getAttribute ? element.getAttribute('type') || '' : '').toLowerCase();

    if (tagName === 'select') {
      FormFiller.setSelectValue(element, value);
    } else if (tagName === 'textarea') {
      FormFiller.setTextAreaValue(element, value);
    } else if (tagName === 'input') {
      if (type === 'checkbox' || field?.type === 'checkbox-group') {
        if (field?.type === 'checkbox-group' || (Array.isArray(field?.options) && field.options.length > 1)) {
          FormFiller.setCheckboxGroupValue(element, value, field);
        } else {
          FormFiller.setCheckboxValue(element, value);
        }
      } else if (type === 'radio') {
        FormFiller.setRadioValue(element, value);
      } else {
        FormFiller.setInputValue(element, value);
      }
    } else {
      // Custom interactive component (combobox, custom dropdown, tag picker)
      const items = Array.from(
        element.querySelectorAll('[role="option"], li, .tag-item, .pill-item, .chip, .option')
      );
      if (items.length > 0) {
        const search = String(value).toLowerCase();
        const matchedItem = items.find((item) => {
          const dataVal = (item.getAttribute('data-value') || '').toLowerCase();
          const text = (item.textContent || '').trim().toLowerCase();
          return dataVal === search || text === search || text.includes(search);
        });

        if (matchedItem) {
          matchedItem.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
        }
      }

      if ('value' in element) {
        try {
          element.value = value;
        } catch (e) {
          // Ignore
        }
      }

      element.dispatchEvent(new Event('input', { bubbles: true }));
      element.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }
}
