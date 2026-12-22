import React from 'react';

/**
 * Modern SVG Icons for Universal Voice Form
 * Crisp, scalable vector icons replacing legacy emojis.
 */

export function ModernMicIcon({ size = 22, color = 'currentColor', className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="9" y="2" width="6" height="11" rx="3" fill="currentColor" fillOpacity="0.12" />
      <path d="M19 10v1a7 7 0 0 1-14 0v-1" />
      <line x1="12" y1="18" x2="12" y2="22" />
      <line x1="8" y1="22" x2="16" y2="22" />
    </svg>
  );
}

export function ModernMicListeningIcon({ size = 22, color = '#22c55e', className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <rect x="9" y="2" width="6" height="11" rx="3" fill={color} fillOpacity="0.25" />
      <path d="M19 10v1a7 7 0 0 1-14 0v-1" />
      <line x1="12" y1="18" x2="12" y2="22" />
      <line x1="8" y1="22" x2="16" y2="22" />
      <path d="M22 9a7 7 0 0 1 0 6" strokeWidth="2" strokeDasharray="2 2" />
      <path d="M2 9a7 7 0 0 0 0 6" strokeWidth="2" strokeDasharray="2 2" />
    </svg>
  );
}

export function ModernSpeakerIcon({ size = 22, color = '#0284c7', className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" fillOpacity="0.15" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    </svg>
  );
}

export function ModernPhoneIcon({ size = 15, color = 'currentColor', className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      style={{ display: 'inline-block', verticalAlign: 'middle' }}
    >
      <rect width="14" height="20" x="5" y="2" rx="3" ry="3" />
      <path d="M10 5h4" strokeWidth="2" />
      <circle cx="12" cy="18" r="1" fill={color} />
    </svg>
  );
}

export function ModernPhoneConnectedIcon({ size = 15, color = '#16a34a', className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
      style={{ display: 'inline-block', verticalAlign: 'middle' }}
    >
      <rect width="14" height="20" x="4" y="2" rx="3" ry="3" fill="#22c55e" fillOpacity="0.15" />
      <circle cx="11" cy="18" r="1" fill={color} />
      <path d="M19 7a4 4 0 0 1 0 5" stroke="#22c55e" strokeWidth="2.2" />
      <path d="M22 5a7 7 0 0 1 0 9" stroke="#22c55e" strokeWidth="2" strokeDasharray="2 2" />
    </svg>
  );
}

