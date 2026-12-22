import React, { useState, useEffect } from 'react';
import QRCode from 'qrcode';
import { RemoteMicBridge } from '../remote/RemoteMicBridge.js';
import { ModernPhoneIcon } from './Icons.jsx';

/**
 * RemoteMicModal
 * Displays dynamic QR code on Desktop for pairing a mobile smartphone as a wireless microphone.
 */
export function RemoteMicModal({
  isOpen,
  onClose,
  sessionId,
  isPaired,
  onDisconnectMobile,
  lastTranscript = ''
}) {
  const [qrDataUrl, setQrDataUrl] = useState('');
  const [hostOverride, setHostOverride] = useState('');
  const [useHttp, setUseHttp] = useState(false);
  const [copied, setCopied] = useState(false);

  // Discover server LAN network IP automatically
  useEffect(() => {
    if (!isOpen || typeof window === 'undefined') return;

    fetch('/api/remote-mic/network-ip')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.host) {
          RemoteMicBridge.setNetworkHost(data.host);
          setHostOverride(data.host);
        }
      })
      .catch(() => { });
  }, [isOpen]);

  const rawMobileUrl = RemoteMicBridge.buildMobileUrl(sessionId, hostOverride || null);
  const mobileUrl = useHttp
    ? rawMobileUrl.replace('https:', 'http:').replace(':5174', ':5173')
    : rawMobileUrl;

  useEffect(() => {
    if (!isOpen || !sessionId) return;

    let isMounted = true;
    QRCode.toDataURL(mobileUrl, {
      width: 320,
      margin: 2,
      color: { dark: '#0a1020', light: '#ffffff' },
      errorCorrectionLevel: 'M'
    })
      .then((url) => {
        if (isMounted) setQrDataUrl(url);
      })
      .catch((err) => {
        console.error('QR code generation failed:', err);
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, sessionId, mobileUrl]);

  const handleCopyLink = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(mobileUrl).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }).catch(() => {});
    }
  };

  if (!isOpen) return null;

  return (
    <div className="uvf-remote-modal-backdrop" role="dialog" aria-modal="true">
      <div className="uvf-remote-modal-card">
        {/* Modal Header */}
        <div className="uvf-remote-header">
          <div className="uvf-remote-title-group" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span
              className="uvf-remote-icon"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '38px',
                height: '38px',
                borderRadius: '10px',
                background: 'rgba(37, 99, 235, 0.08)',
                color: '#2563eb'
              }}
            >
              <ModernPhoneIcon size={20} color="#2563eb" />
            </span>
            <div>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 700, color: '#0f172a' }}>
                Wireless Mic
              </h3>
            </div>
          </div>
          <button
            type="button"
            className="uvf-close-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            ✕
          </button>
        </div>

        {/* Pairing Status Badge */}
        <div className={`uvf-pair-status ${isPaired ? 'paired' : 'waiting'}`}>
          <span className="uvf-status-pulse"></span>
          <span className="uvf-status-text">
            {isPaired
              ? 'Mobile Connected — Speak into phone'
              : 'Scan QR code with phone camera'}
          </span>
        </div>

        {/* QR Code Container */}
        <div className="uvf-qr-display-box">
          {qrDataUrl ? (
            <img src={qrDataUrl} alt="Scan to use Mobile Mic" className="uvf-qr-image" />
          ) : (
            <div className="uvf-qr-loading">Generating QR code...</div>
          )}

          {isPaired && (
            <div className="uvf-live-mic-banner">
              <span className="uvf-live-indicator">LIVE</span>
              <span>Audio stream connected. Answers appear instantly on desktop!</span>
              {lastTranscript && (
                <div className="uvf-live-transcript-snippet">
                  "{lastTranscript}"
                </div>
              )}
            </div>
          )}
        </div>

        {/* Connection Link & Quick Tips */}
        {!isPaired && (
          <div style={{ marginTop: '12px', textAlign: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', marginBottom: '8px' }}>
              <input
                type="text"
                readOnly
                value={mobileUrl}
                style={{
                  padding: '6px 10px',
                  fontSize: '11px',
                  borderRadius: '6px',
                  border: '1px solid #cbd5e1',
                  background: '#f8fafc',
                  width: '260px',
                  fontFamily: 'monospace',
                  color: '#334155'
                }}
              />
              <button
                type="button"
                onClick={handleCopyLink}
                style={{
                  padding: '6px 12px',
                  fontSize: '11px',
                  fontWeight: 600,
                  borderRadius: '6px',
                  border: '1px solid #cbd5e1',
                  background: copied ? '#dcfce7' : '#ffffff',
                  color: copied ? '#15803d' : '#2563eb',
                  cursor: 'pointer'
                }}
              >
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>

            <div style={{
              background: '#f1f5f9',
              border: '1px solid #e2e8f0',
              borderRadius: '8px',
              padding: '8px 12px',
              fontSize: '11px',
              color: '#475569',
              textAlign: 'left',
              lineHeight: '1.4'
            }}>
              <span style={{ fontWeight: 700, color: '#1e293b' }}>💡 Mobile Browser Note: </span>
              Phone par agar <strong>"Your connection is not private"</strong> dikhe, toh <strong>Advanced ➔ Proceed to site</strong> par tap karein (Local LAN SSL).
            </div>

            <div style={{ marginTop: '6px' }}>
              <button
                type="button"
                onClick={() => setUseHttp(!useHttp)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#64748b',
                  fontSize: '11px',
                  cursor: 'pointer',
                  textDecoration: 'underline'
                }}
              >
                {useHttp ? 'Switch back to HTTPS (Port 5174 - Recommended)' : 'Port 5174 issue? Switch to HTTP (Port 5173)'}
              </button>
            </div>
          </div>
        )}

        {/* Modal Actions */}
        <div className="uvf-modal-actions" style={{ marginTop: '16px' }}>
          {isPaired ? (
            <button
              type="button"
              className="uvf-btn uvf-btn-secondary"
              onClick={onDisconnectMobile}
            >
              Disconnect & Connect Another Phone
            </button>
          ) : (
            <button
              type="button"
              className="uvf-btn uvf-btn-secondary"
              onClick={onClose}
            >
              Use PC Microphone
            </button>
          )}
          <button
            type="button"
            className="uvf-btn uvf-btn-primary"
            onClick={onClose}
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
