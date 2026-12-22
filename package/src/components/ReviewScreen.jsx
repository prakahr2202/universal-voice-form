import React, { useState, useEffect, useRef } from 'react';

/**
 * ReviewScreen (MOD-CMP-01)
 * Tabular review summary of all captured fields and answers with inline edit support,
 * Escape-to-close keyboard handling, and explicit user submission consent.
 */
export function ReviewScreen({
  fields = [],
  answers = {},
  onConfirm,
  onEditField,
  onClearAll,
  onReFill,
  onClose
}) {
  const [editingFieldId, setEditingFieldId] = useState(null);
  const [editValue, setEditValue] = useState('');
  const modalRef = useRef(null);

  // Keyboard navigation & Focus management
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && onClose) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const startEdit = (field) => {
    setEditingFieldId(field.id);
    setEditValue(answers[field.name || field.id] || field.value || '');
  };

  const saveEdit = (fieldId) => {
    if (onEditField) {
      onEditField(fieldId, editValue);
    }
    setEditingFieldId(null);
  };

  const handleClearAll = () => {
    if (window.confirm('Are you sure you want to clear all collected answers?')) {
      onClearAll?.();
    }
  };

  return (
    <div
      className="uvf-review-container"
      ref={modalRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="uvf-review-title"
    >
      <div className="uvf-card-header">
        <h3 id="uvf-review-title" style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>
          Review Your Form Details
        </h3>
        {onClose && (
          <button
            type="button"
            className="uvf-btn"
            style={{ padding: '4px 8px' }}
            onClick={onClose}
            aria-label="Close review screen"
          >
            ✕
          </button>
        )}
      </div>

      <p className="uvf-subtext" style={{ marginBottom: '16px' }}>
        Please check your details below. You can edit any field before submitting.
      </p>

      {/* Tabular Field List */}
      <div className="uvf-review-table-wrapper">
        <table className="uvf-review-table">
          <thead>
            <tr>
              <th>Field Label</th>
              <th>Recorded Value</th>
              <th style={{ width: '80px', textAlign: 'center' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {fields.map((field) => {
              const key = field.name || field.id;
              const val = answers[key] !== undefined ? answers[key] : (field.value || '');
              const isEditing = editingFieldId === field.id;

              return (
                <tr key={field.id}>
                  <td style={{ fontWeight: 500 }}>{field.rawLabel || field.name}</td>
                  <td>
                    {isEditing ? (
                      <input
                        type="text"
                        className="uvf-input"
                        style={{ marginBottom: 0, padding: '4px 8px' }}
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        autoFocus
                      />
                    ) : (
                      <span style={{ color: val ? 'inherit' : 'var(--uvf-text-muted)' }}>
                        {val ? String(val) : '(Not provided)'}
                      </span>
                    )}
                  </td>
                  <td style={{ textAlign: 'center' }}>
                    {isEditing ? (
                      <button
                        type="button"
                        className="uvf-btn uvf-btn-primary"
                        style={{ padding: '4px 8px', fontSize: '12px' }}
                        onClick={() => saveEdit(field.id)}
                      >
                        Save
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="uvf-btn"
                        style={{ padding: '4px 8px', fontSize: '12px' }}
                        onClick={() => startEdit(field)}
                      >
                        Edit
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Bottom Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', gap: '8px', flexWrap: 'wrap' }}>
        <button
          type="button"
          className="uvf-btn"
          style={{ color: 'var(--uvf-danger)', borderColor: 'var(--uvf-danger)' }}
          onClick={handleClearAll}
        >
          Clear All
        </button>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          {onReFill && (
            <button
              type="button"
              className="uvf-btn"
              style={{
                color: '#2563eb',
                borderColor: '#2563eb',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px'
              }}
              onClick={onReFill}
            >
              <span>🔄</span>
              <span>Re-fill Form / दोबारा भरें</span>
            </button>
          )}

          <button
            type="button"
            className="uvf-btn uvf-btn-primary"
            style={{ padding: '10px 20px', fontSize: '14px', fontWeight: 600 }}
            onClick={onConfirm}
          >
            Confirm & Fill Form
          </button>
        </div>
      </div>
    </div>
  );
}

