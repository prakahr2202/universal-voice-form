import React from 'react';
import {
  ModernMicIcon,
  ModernMicListeningIcon,
  ModernSpeakerIcon,
  ModernPhoneIcon,
  ModernPhoneConnectedIcon
} from './Icons.jsx';

/**
 * VoiceInputButton (MOD-CMP-01)
 * Floating or inline trigger button reflecting current speech state.
 */
export function VoiceInputButton({
  state = 'IDLE',
  disabled = false,
  isRemotePaired = false,
  onOpenQrModal,
  onClick,
  className = '',
  style = {}
}) {
  const isSpeaking = state === 'SPEAKING';
  const isListening = state === 'LISTENING';
  const isError = state === 'ERROR' || state === 'RETRY_PROMPT';

  let statusClass = '';
  let tooltip = isRemotePaired
    ? 'Phone microphone active — tap to open/pause'
    : 'Start voice form';

  if (disabled) {
    tooltip = 'Voice input not supported or microphone disabled';
  } else if (isSpeaking) {
    statusClass = 'uvf-btn-speaking';
    tooltip = 'Universal Voice Form is speaking...';
  } else if (isListening) {
    statusClass = 'uvf-btn-listening';
    tooltip = isRemotePaired
      ? 'Listening on mobile phone microphone...'
      : 'Listening to your voice...';
  } else if (isError) {
    statusClass = 'uvf-btn-error';
    tooltip = 'Error or retry required';
  }

  if (isRemotePaired) {
    statusClass += ' uvf-btn-remote-paired';
  }

  return (
    <div className="uvf-btn-cluster" style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
      <button
        type="button"
        className={`uvf-trigger-btn ${statusClass} ${className}`.trim()}
        onClick={onClick}
        disabled={disabled}
        title={tooltip}
        aria-label={tooltip}
        style={style}
      >
        {isSpeaking ? (
          <ModernSpeakerIcon size={24} color="#0284c7" />
        ) : isListening ? (
          isRemotePaired ? (
            <ModernPhoneConnectedIcon size={24} color="#16a34a" />
          ) : (
            <ModernMicListeningIcon size={24} color="#22c55e" />
          )
        ) : isRemotePaired ? (
          <ModernPhoneConnectedIcon size={24} color="#16a34a" />
        ) : (
          <ModernMicIcon size={24} color="currentColor" />
        )}

        {isRemotePaired && (
          <span
            style={{
              position: 'absolute',
              top: '-3px',
              right: '-3px',
              width: '12px',
              height: '12px',
              borderRadius: '50%',
              background: '#22c55e',
              border: '2px solid #ffffff'
            }}
            title="Mobile Mic Connected"
          />
        )}
      </button>

      {onOpenQrModal && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpenQrModal();
          }}
          className={`uvf-remote-mic-trigger ${isRemotePaired ? 'paired' : ''}`}
          title="Scan QR to use mobile phone as wireless microphone"
          aria-label="Use Mobile Phone as Microphone"
        >
          {isRemotePaired ? (
            <>
              <ModernPhoneConnectedIcon size={14} color="#16a34a" />
              <span>Phone Mic</span>
            </>
          ) : (
            <>
              <ModernPhoneIcon size={14} color="#475569" />
              <span>Phone Mic</span>
            </>
          )}
        </button>
      )}
    </div>
  );
}

