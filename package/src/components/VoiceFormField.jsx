import React, { useRef } from 'react';
import { InlineVoiceInput } from './InlineVoiceInput.jsx';
import './VoiceForm.css';

/**
 * VoiceFormField (MOD-CMP-09)
 * Pre-styled form field component with built-in inline microphone dictation button.
 * Supports text inputs, textareas, emails, phones, numbers, and dates.
 */
export function VoiceFormField({
  id,
  name,
  label,
  type = 'text',
  value,
  defaultValue,
  onChange,
  placeholder,
  required = false,
  rows = 3,
  language = 'hinglish',
  semanticType = '',
  autoPunctuation = true,
  smartNumbers = true,
  className = '',
  style = {}
}) {
  const inputRef = useRef(null);

  const isTextarea = type === 'textarea';

  return (
    <div className={`uvf-form-field-group ${className}`} style={{ marginBottom: '14px', ...style }}>
      {label && (
        <label
          htmlFor={id || name}
          style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '4px', color: '#1e293b' }}
        >
          {label} {required && <span style={{ color: '#ef4444' }}>*</span>}
        </label>
      )}

      <div style={{ display: 'flex', alignItems: isTextarea ? 'flex-start' : 'center', position: 'relative' }}>
        {isTextarea ? (
          <textarea
            ref={inputRef}
            id={id || name}
            name={name || id}
            rows={rows}
            value={value}
            defaultValue={defaultValue}
            onChange={onChange}
            placeholder={placeholder}
            required={required}
            style={{
              flex: 1,
              width: '100%',
              padding: '8px 10px',
              borderRadius: '6px',
              border: '1px solid #cbd5e1',
              fontFamily: 'inherit',
              fontSize: '14px',
              boxSizing: 'border-box'
            }}
          />
        ) : (
          <input
            ref={inputRef}
            id={id || name}
            name={name || id}
            type={type}
            value={value}
            defaultValue={defaultValue}
            onChange={onChange}
            placeholder={placeholder}
            required={required}
            style={{
              flex: 1,
              width: '100%',
              padding: '8px 10px',
              borderRadius: '6px',
              border: '1px solid #cbd5e1',
              fontSize: '14px',
              boxSizing: 'border-box'
            }}
          />
        )}

        <InlineVoiceInput
          target={inputRef}
          language={language}
          semanticType={semanticType}
          autoPunctuation={autoPunctuation}
          smartNumbers={smartNumbers}
        />
      </div>
    </div>
  );
}

