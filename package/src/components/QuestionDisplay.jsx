import React, { useState } from 'react';
import { ModernPhoneIcon, ModernPhoneConnectedIcon, ModernSpeakerIcon } from './Icons.jsx';

/**
 * QuestionDisplay (MOD-CMP-01)
 * Conversational question card with typography, subtext constraints,
 * real-time transcript streaming, language switching, and manual input fallback.
 */
export function QuestionDisplay({
  question = '',
  subtext = '',
  transcript = { interim: '', final: '' },
  language = 'hinglish',
  isRequired = false,
  isRemotePaired = false,
  onOpenRemoteModal,
  onLanguageChange,
  onRepeat,
  onSkip,
  onManualSubmit,
  onClose
}) {
  const [manualMode, setManualMode] = useState(false);
  const [typedValue, setTypedValue] = useState('');

  const handleManualFormSubmit = (e) => {
    e.preventDefault();
    if (typedValue.trim() && onManualSubmit) {
      onManualSubmit(typedValue.trim());
      setTypedValue('');
      setManualMode(false);
    }
  };

  return (
    <div className="uvf-question-container">
      {/* Language Selector Toggle & Remote Phone Mic Button */}
      <div className="uvf-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div className="uvf-lang-toggle" role="group" aria-label="Select dialogue language">
          <button
            type="button"
            className={`uvf-lang-btn ${language === 'en' ? 'active' : ''}`}
            onClick={() => onLanguageChange?.('en')}
          >
            EN
          </button>
          <button
            type="button"
            className={`uvf-lang-btn ${language === 'hi' ? 'active' : ''}`}
            onClick={() => onLanguageChange?.('hi')}
          >
            हिंदी
          </button>
          <button
            type="button"
            className={`uvf-lang-btn ${language === 'hinglish' ? 'active' : ''}`}
            onClick={() => onLanguageChange?.('hinglish')}
          >
            Hinglish
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          {onOpenRemoteModal && (
            <button
              type="button"
              className={`uvf-remote-mic-trigger ${isRemotePaired ? 'paired' : ''}`}
              onClick={onOpenRemoteModal}
              title="Scan QR to speak using your mobile phone"
            >
              {isRemotePaired ? (
                <>
                  <ModernPhoneConnectedIcon size={14} color="#16a34a" />
                  <span>Phone Connected</span>
                </>
              ) : (
                <>
                  <ModernPhoneIcon size={14} color="#475569" />
                  <span>Phone Mic QR</span>
                </>
              )}
            </button>
          )}

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="uvf-card-close-btn"
              title="Hide card (voice filling continues in background)"
              aria-label="Hide card"
              style={{
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                fontSize: '18px',
                color: '#64748b',
                padding: '4px 8px',
                lineHeight: 1
              }}
            >
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Main Question Typography with ARIA Live Region */}
      <div className="uvf-question-body" aria-live="polite" aria-atomic="true">
        <h3 className="uvf-question-text">
          {question}
          {isRequired && <span style={{ color: 'var(--uvf-danger)', marginLeft: '4px' }}>*</span>}
        </h3>
        {subtext && <p className="uvf-subtext">{subtext}</p>}
      </div>

      {/* Real-Time Transcript Area */}
      {!manualMode ? (
        <div className="uvf-transcript-box" aria-live="polite">
          {transcript.final ? (
            <span className="uvf-transcript-final">{transcript.final}</span>
          ) : transcript.interim ? (
            <span className="uvf-transcript-interim">{transcript.interim}</span>
          ) : (
            <span className="uvf-transcript-placeholder">
              {isRemotePaired
                ? 'Listening on mobile phone... Speak into your phone.'
                : 'Listening... Speak your answer clearly.'}
            </span>
          )}
        </div>
      ) : (
        /* Manual Type Input Fallback */
        <form className="uvf-manual-box" onSubmit={handleManualFormSubmit}>
          <input
            type="text"
            className="uvf-input"
            placeholder="Type your answer here..."
            value={typedValue}
            onChange={(e) => setTypedValue(e.target.value)}
            autoFocus
          />
          <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
            <button
              type="button"
              className="uvf-btn"
              onClick={() => setManualMode(false)}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="uvf-btn uvf-btn-primary"
              disabled={!typedValue.trim()}
            >
              Apply Answer
            </button>
          </div>
        </form>
      )}

      {/* Action Controls */}
      <div className="uvf-controls">
        <button
          type="button"
          className="uvf-btn"
          onClick={onRepeat}
          title="Repeat Question"
          aria-label="Repeat Question"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
        >
          <ModernSpeakerIcon size={14} color="currentColor" />
          <span>Repeat</span>
        </button>

        <button
          type="button"
          className="uvf-btn"
          onClick={onSkip}
          title="Skip Question"
          aria-label="Skip Question"
        >
          Skip
        </button>

        <button
          type="button"
          className="uvf-btn"
          onClick={() => setManualMode(!manualMode)}
          title="Type answer instead"
          aria-label="Type answer instead"
        >
          <span>⌨️</span> {manualMode ? 'Use Voice' : 'Type'}
        </button>
      </div>
    </div>
  );
}

