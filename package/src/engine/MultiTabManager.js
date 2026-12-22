/**
 * MultiTabManager.js
 * Universal Multi-Tab, Multi-Step, and Wizard Container Controller (MOD-MULTITAB).
 * 
 * Features:
 * - Automatic discovery of tab bars, steppers, and multi-step forms in any DOM container.
 * - Supports standard ARIA tabs ([role="tablist"] > [role="tab"]), Tailwind/Bootstrap tab buttons,
 *   data-tab selectors, and wizard next/prev triggers.
 * - Manages active tab state, calculates hasNextTab / hasPreviousTab, and triggers programmatic tab switching.
 * - Emits state synchronization payloads for Desktop UI and Remote Mobile Mic.
 */

const cleanTabLabel = (text = '') => {
  return text
    .replace(/[\n\r\t]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
};

const ACTION_BUTTON_LABEL_REGEX = /^(?:cancel|close|save|submit|reset|ok|done|back|next|prev|previous|delete|remove|add|refresh|print|export|रद्द|बंद|सबमिट|सहेज|सुरक्षित|अद्यतित|रिफ्रेश|हटाएं|जोड़ें|प्रिंट|वापस)$/i;

const TAB_CONTAINER_HINT_REGEX = /\b(?:tab|tabs|tablist|step|steps|stepper|wizard|nav-tabs|nav-pills|segmented|grid-cols-[2-8]|border-b)\b/i;

export class MultiTabManager {
  /**
   * @param {HTMLElement | string} container Target form or modal container
   * @param {object} [config={}] Configuration options
   * @param {Array<string | object>} [config.tabs] Explicit list of tab selectors or tab definitions
   * @param {string} [config.tabSelector] Custom selector for tab buttons
   * @param {string} [config.panelSelector] Custom selector for tab panels
   * @param {Function} [config.onTabChange] Callback when tab switches: (nextIndex, tab) => void
   * @param {Function} [config.onManualTabClick] Callback when user clicks a tab manually: (nextIndex, tab) => void
   */
  constructor(container, config = {}) {
    this.container = typeof container === 'string' && typeof document !== 'undefined'
      ? document.querySelector(container)
      : container;
    this.config = config;
    this.tabs = [];
    this.currentTabIndex = 0;
    this.hasTabs = false;
    this._clickCleanups = [];

    this._initTabs();
  }

  _filterValidTabs(tabElements) {
    return (tabElements || []).filter((el) => {
      if (!el || el.disabled) return false;
      const type = (el.getAttribute('type') || '').toLowerCase();
      if (type === 'submit' || type === 'reset') return false;
      const text = cleanTabLabel(el.textContent || '');
      if (!text || text.length > 80) return false;
      if (ACTION_BUTTON_LABEL_REGEX.test(text)) return false;
      return true;
    });
  }

  _findSemanticTabsInRoot(root) {
    if (!root) return [];
    let tabElements = Array.from(
      root.querySelectorAll('[role="tablist"] [role="tab"], [role="tab"]')
    );

    if (tabElements.length <= 1) {
      const customSelector = this.config.tabSelector || '.tab-item, .tab-btn, .tab-button, .nav-tabs button, .nav-pills button, [data-tab]';
      tabElements = Array.from(root.querySelectorAll(customSelector));
    }

    if (tabElements.length <= 1) {
      tabElements = Array.from(root.querySelectorAll('[data-step], .step-item, .wizard-step'));
    }

    return this._filterValidTabs(tabElements);
  }

  _findUtilityTabRow(root) {
    if (!root) return [];
    // Never treat a block containing form inputs or top modal titles as a tab bar
    if (root.querySelector('input, select, textarea, form, h1, h2')) return [];

    const candidateContainers = [root, ...Array.from(root.querySelectorAll('div, nav, ul'))];
    for (const row of candidateContainers) {
      if (row.querySelector('input, select, textarea, h1, h2')) continue;
      const directButtons = Array.from(row.children).filter(
        (ch) => ch.tagName && ch.tagName.toUpperCase() === 'BUTTON'
      );
      const validButtons = this._filterValidTabs(directButtons);
      if (validButtons.length < 2 || validButtons.length > 8) continue;

      const rowClass = typeof row.className === 'string' ? row.className : '';
      const hasContainerSignal =
        row.getAttribute('role') === 'tablist' || TAB_CONTAINER_HINT_REGEX.test(rowClass);
      const hasButtonSignal = validButtons.some((btn) => {
        const cls = typeof btn.className === 'string' ? btn.className : '';
        return (
          btn.getAttribute('role') === 'tab' ||
          btn.hasAttribute('aria-selected') ||
          btn.hasAttribute('data-tab') ||
          btn.hasAttribute('data-step') ||
          /\b(?:active|selected|current|border-b-2)\b/i.test(cls)
        );
      });
      const classSignatures = new Set(validButtons.map((btn) => (typeof btn.className === 'string' ? btn.className.trim() : '')));
      const hasActiveContrast = classSignatures.size > 1;

      if (hasContainerSignal || hasButtonSignal || hasActiveContrast) {
        return validButtons;
      }
    }
    return [];
  }

  _bindTabClickListeners() {
    this._clearClickListeners();
    this.tabs.forEach((tab, idx) => {
      if (!tab.element || typeof tab.element.addEventListener !== 'function') return;
      const handler = () => {
        if (this.currentTabIndex !== idx) {
          this.currentTabIndex = idx;
          if (typeof this.config.onManualTabClick === 'function') {
            try {
              this.config.onManualTabClick(idx, tab);
            } catch (e) { }
          }
        }
      };
      tab.element.addEventListener('click', handler);
      this._clickCleanups.push(() => {
        try { tab.element.removeEventListener('click', handler); } catch (e) { }
      });
    });
  }

  _clearClickListeners() {
    this._clickCleanups.forEach((fn) => fn());
    this._clickCleanups = [];
  }

  destroy() {
    this._clearClickListeners();
  }

  /**
   * Discovers and indexes tabs in the target container or its preceding sibling header.
   * @private
   */
  _initTabs() {
    if (!this.container || typeof document === 'undefined') {
      return;
    }

    // 1. Explicit tabs provided via config (e.g. tabs: ['#tab-1', '#tab-2', '#tab-3'])
    if (Array.isArray(this.config.tabs) && this.config.tabs.length > 1) {
      this.tabs = this.config.tabs.map((tabDef, idx) => {
        if (typeof tabDef === 'string') {
          const el = this.container.querySelector(tabDef) || document.querySelector(tabDef);
          const label = el?.getAttribute('data-tab-label') || el?.getAttribute('aria-label') || el?.textContent || `Tab ${idx + 1}`;
          return {
            index: idx,
            selector: tabDef,
            element: el,
            label: cleanTabLabel(label),
            panelId: el?.getAttribute('aria-controls') || null
          };
        }
        return {
          index: idx,
          selector: tabDef.selector || null,
          element: tabDef.element || (tabDef.selector ? (this.container.querySelector(tabDef.selector) || document.querySelector(tabDef.selector)) : null),
          label: cleanTabLabel(tabDef.label || `Tab ${idx + 1}`),
          panelId: tabDef.panelId || null
        };
      });
      this.hasTabs = this.tabs.length > 1;
      this._resolveInitialActiveIndex();
      this._bindTabClickListeners();
      return;
    }

    // 2. Discover tabs inside target container (ARIA / standard selectors / utility classes)
    let validTabs = this._findSemanticTabsInRoot(this.container);
    if (validTabs.length <= 1) {
      validTabs = this._findUtilityTabRow(this.container);
    }

    // 3. Preceding sibling fallback (for modals/cards where tab header sits right above <form id="...">)
    if (validTabs.length <= 1 && this.container.parentElement) {
      let sib = this.container.previousElementSibling;
      let steps = 0;
      while (sib && steps < 5) {
        if (sib.tagName && sib.tagName.toUpperCase() === 'FORM') break;
        const sibSemantic = this._findSemanticTabsInRoot(sib);
        if (sibSemantic.length > 1) {
          validTabs = sibSemantic;
          break;
        }
        const sibUtility = this._findUtilityTabRow(sib);
        if (sibUtility.length > 1) {
          validTabs = sibUtility;
          break;
        }
        sib = sib.previousElementSibling;
        steps++;
      }
    }

    if (validTabs.length > 1) {
      this.tabs = validTabs.map((el, idx) => {
        const label = el.getAttribute('aria-label') || el.getAttribute('data-tab-label') || el.textContent || `Tab ${idx + 1}`;
        const panelId = el.getAttribute('aria-controls') || el.getAttribute('data-target') || null;
        return {
          index: idx,
          element: el,
          label: cleanTabLabel(label),
          panelId
        };
      });
      this.hasTabs = true;
      this._resolveInitialActiveIndex();
      this._bindTabClickListeners();
    }
  }

  /**
   * Determines which tab is currently selected/active.
   * @private
   */
  _resolveInitialActiveIndex() {
    if (!this.hasTabs) return;

    for (let i = 0; i < this.tabs.length; i++) {
      const el = this.tabs[i].element;
      if (!el) continue;

      const isAriaSelected = el.getAttribute('aria-selected') === 'true' ||
        (el.getAttribute('aria-current') && el.getAttribute('aria-current') !== 'false');
      const hasActiveClass = el.classList?.contains('active') ||
        el.classList?.contains('selected') ||
        el.classList?.contains('current') ||
        el.getAttribute('data-active') === 'true';

      if (isAriaSelected || hasActiveClass) {
        this.currentTabIndex = i;
        return;
      }
    }

    // Utility-class heuristic (e.g. Tailwind border-transparent on inactive vs colored border/bg-white on active)
    const transparentCount = this.tabs.filter((t) =>
      typeof t.element?.className === 'string' && t.element.className.includes('border-transparent')
    ).length;
    if (transparentCount === this.tabs.length - 1) {
      const activeIdx = this.tabs.findIndex(
        (t) => typeof t.element?.className === 'string' && !t.element.className.includes('border-transparent')
      );
      if (activeIdx !== -1) {
        this.currentTabIndex = activeIdx;
        return;
      }
    }

    // Default to the first tab (index 0)
    this.currentTabIndex = 0;
  }

  /**
   * Checks if another tab follows the active tab.
   * @returns {boolean}
   */
  hasNextTab() {
    return this.hasTabs && this.currentTabIndex < this.tabs.length - 1;
  }

  /**
   * Checks if a previous tab precedes the active tab.
   * @returns {boolean}
   */
  hasPreviousTab() {
    return this.hasTabs && this.currentTabIndex > 0;
  }

  /**
   * Returns current tab descriptor.
   * @returns {object | null}
   */
  getCurrentTab() {
    return this.hasTabs ? this.tabs[this.currentTabIndex] : null;
  }

  /**
   * Returns next tab descriptor if available.
   * @returns {object | null}
   */
  getNextTab() {
    return this.hasNextTab() ? this.tabs[this.currentTabIndex + 1] : null;
  }

  /**
   * Returns previous tab descriptor if available.
   * @returns {object | null}
   */
  getPreviousTab() {
    return this.hasPreviousTab() ? this.tabs[this.currentTabIndex - 1] : null;
  }

  /**
   * Serializes current tab state for Bridge and UI components.
   * @returns {{ hasTabs: boolean, current: number, total: number, title: string, tabList: string[] }}
   */
  getTabInfo() {
    return {
      hasTabs: this.hasTabs,
      current: this.hasTabs ? this.currentTabIndex + 1 : 1,
      total: this.hasTabs ? this.tabs.length : 1,
      title: this.getCurrentTab()?.label || '',
      tabList: this.tabs.map((t) => t.label)
    };
  }

  /**
   * Switches to a specific tab by index or matching tab name.
   * Dispatches synthetic click events to trigger framework / React state handlers.
   * @param {number | string} targetIndexOrName
   * @returns {boolean} Whether tab switch was successfully triggered
   */
  switchToTab(targetIndexOrName) {
    if (!this.hasTabs) return false;

    let targetIndex = -1;
    if (typeof targetIndexOrName === 'number') {
      targetIndex = targetIndexOrName;
    } else if (typeof targetIndexOrName === 'string') {
      const query = targetIndexOrName.trim().toLowerCase();
      targetIndex = this.tabs.findIndex((t) => t.label.toLowerCase().includes(query));
    }

    if (targetIndex < 0 || targetIndex >= this.tabs.length) {
      return false;
    }

    const tab = this.tabs[targetIndex];
    this.currentTabIndex = targetIndex;

    // 1. Invoke developer callback if supplied
    if (typeof this.config.onTabChange === 'function') {
      try {
        this.config.onTabChange(targetIndex, tab);
      } catch (e) {
        console.warn('MultiTabManager onTabChange callback error:', e);
      }
    }

    // 2. Programmatically click the tab DOM element
    if (tab.element) {
      try {
        tab.element.click();
        tab.element.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
      } catch (e) {
        console.warn('MultiTabManager tab click dispatch error:', e);
      }
    }

    return true;
  }

  /**
   * Transitions forward to the next tab in sequence.
   * @returns {boolean}
   */
  switchToNextTab() {
    if (!this.hasNextTab()) return false;
    return this.switchToTab(this.currentTabIndex + 1);
  }

  /**
   * Transitions backward to the preceding tab in sequence.
   * @returns {boolean}
   */
  switchToPreviousTab() {
    if (!this.hasPreviousTab()) return false;
    return this.switchToTab(this.currentTabIndex - 1);
  }

  /**
   * Returns the DOM element representing the active tab's content panel.
   * @param {HTMLElement} [fallbackContainer]
   * @returns {HTMLElement | null}
   */
  getActivePanel(fallbackContainer = null) {
    const currentTab = this.getCurrentTab();
    if (currentTab?.panelId && typeof document !== 'undefined') {
      const panel = document.getElementById(currentTab.panelId.replace(/^#/, ''));
      if (panel) return panel;
    }

    if (this.container) {
      // Find active tabpanel that is visible and not hidden
      const panels = Array.from(
        this.container.querySelectorAll(
          '[role="tabpanel"], .tab-pane, .tab-content > div, [data-panel], [data-tab-panel]'
        )
      );
      for (const p of panels) {
        const isDisplayNone = p.style && (p.style.display === 'none' || p.style.visibility === 'hidden');
        const isHidden = p.hasAttribute('hidden') || p.getAttribute('aria-hidden') === 'true';
        if (!isDisplayNone && !isHidden) {
          return p;
        }
      }
    }

    return fallbackContainer || this.container;
  }
}
