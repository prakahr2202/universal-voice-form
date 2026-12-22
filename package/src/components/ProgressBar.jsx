import React from 'react';

/**
 * ProgressBar (MOD-CMP-01)
 * Visual indicator showing progress percentage and step counter.
 */
export function ProgressBar({ current = 1, total = 1 }) {
  const safeTotal = Math.max(1, total);
  const safeCurrent = Math.min(safeTotal, Math.max(0, current));
  const percentage = Math.round((safeCurrent / safeTotal) * 100);

  return (
    <div className="uvf-progress-wrapper">
      <div className="uvf-progress-info">
        <span>Field {safeCurrent} of {safeTotal}</span>
        <span>{percentage}%</span>
      </div>
      <div
        className="uvf-progress-bar-bg"
        role="progressbar"
        aria-valuenow={percentage}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label="Form completion progress"
      >
        <div
          className="uvf-progress-bar-fill"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

