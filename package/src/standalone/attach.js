/**
 * attach.js
 * Single-line vanilla JavaScript integration and Custom Web Component (<voice-form>)
 * Allows legacy web portals (PHP, JSP, ASP.NET, HTML) to attach voice dictation with a single script tag:
 *
 * <script src="universal-voice-form.min.js"></script>
 * <script>
 *   UniversalVoiceForm.attach('#my-form', { mode: 'rapid', language: 'hi' });
 * </script>
 *
 * Or declarative HTML5 Web Component:
 * <voice-form target="#my-form" mode="rapid"></voice-form>
 */

import React from 'react';
import { createRoot } from 'react-dom/client';
import { VoiceForm } from '../components/VoiceForm.jsx';
import inlineCss from '../components/VoiceForm.css?inline';

let globalRoot = null;
let globalContainer = null;

/**
 * Automatically injects the package CSS into <head> if not already injected.
 */
export function injectStyles() {
  if (typeof document === 'undefined') return;
  const STYLE_ID = 'uvf-injected-styles';
  if (!document.getElementById(STYLE_ID)) {
    const styleEl = document.createElement('style');
    styleEl.id = STYLE_ID;
    styleEl.textContent = inlineCss;
    document.head.appendChild(styleEl);
  }
}

/**
 * Single-line attach API for vanilla HTML, PHP, ASP.NET, and legacy web portals.
 * @param {string | HTMLElement} target Form selector (e.g. '#my-form') or HTMLFormElement
 * @param {object} [options={}]
 * @param {'interview' | 'rapid'} [options.mode='interview'] Dictation mode (Option 1 vs Option 2)
 * @param {'hi' | 'en' | 'hinglish'} [options.language='hi'] Form dialogue language
 * @param {'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'} [options.position='bottom-right']
 * @param {'light' | 'dark' | 'auto'} [options.theme='auto']
 * @param {(fieldId: string, value: any) => void} [options.onFieldFilled]
 * @param {(data: any) => void} [options.onComplete]
 * @param {(err: any) => void} [options.onError]
 * @returns {{ destroy: () => void, setMode: (mode: string) => void }} Controller object
 */
export function attach(target, options = {}) {
  if (typeof document === 'undefined') return null;

  // 1. Automatically inject styles into document head
  injectStyles();

  // 2. Ensure target form exists (or wait for DOM ready)
  const targetElement =
    typeof target === 'string' ? document.querySelector(target) : target;

  if (!targetElement && document.readyState === 'loading') {
    // If DOM is still loading, re-try on DOMContentLoaded
    document.addEventListener('DOMContentLoaded', () => {
      attach(target, options);
    });
    return null;
  }

  // 3. Ensure global mount container exists on <body>
  if (!globalContainer) {
    globalContainer = document.createElement('div');
    globalContainer.id = 'uvf-root-container';
    document.body.appendChild(globalContainer);
  }

  // 4. Mount React root
  if (!globalRoot) {
    globalRoot = createRoot(globalContainer);
  }

  let activeMode = options.mode || 'interview';

  const renderComponent = () => {
    const props = {
      form: target,
      mode: activeMode,
      language: options.language || 'hi',
      position: options.position || 'bottom-right',
      theme: options.theme || 'auto',
      autoShowQrOnMic: options.autoShowQrOnMic ?? true,
      onFieldFilled: options.onFieldFilled,
      onComplete: options.onComplete,
      onError: options.onError
    };

    globalRoot.render(React.createElement(VoiceForm, props));
  };

  renderComponent();

  return {
    destroy: () => {
      if (globalRoot) {
        globalRoot.unmount();
        globalRoot = null;
      }
      if (globalContainer) {
        globalContainer.remove();
        globalContainer = null;
      }
    },
    setMode: (newMode) => {
      activeMode = newMode;
      renderComponent();
    }
  };
}

// -------------------------------------------------------------------
// HTML5 Custom Web Component (<voice-form target="#id" mode="rapid">)
// -------------------------------------------------------------------
if (typeof window !== 'undefined' && typeof customElements !== 'undefined') {
  if (!customElements.get('voice-form')) {
    class VoiceFormCustomElement extends HTMLElement {
      connectedCallback() {
        const target =
          this.getAttribute('target') ||
          this.getAttribute('form') ||
          this.getAttribute('selector') ||
          'form';

        const mode = this.getAttribute('mode') || 'interview';
        const language = this.getAttribute('language') || 'hi';
        const position = this.getAttribute('position') || 'bottom-right';
        const theme = this.getAttribute('theme') || 'auto';

        this._controller = attach(target, {
          mode,
          language,
          position,
          theme
        });
      }

      disconnectedCallback() {
        this._controller?.destroy?.();
      }
    }

    customElements.define('voice-form', VoiceFormCustomElement);
  }
}

// -------------------------------------------------------------------
// Global Window Attachment
// -------------------------------------------------------------------
if (typeof window !== 'undefined') {
  window.UniversalVoiceForm = window.UniversalVoiceForm || {};
  window.UniversalVoiceForm.attach = attach;
  window.UniversalVoiceForm.injectStyles = injectStyles;
}

