/**
 * RemoteMicBridge.js
 * Client-side networking and event coordinator for Mobile-as-Microphone remote pairing.
 * Supports LAN WebSockets and BroadcastChannel fallback for zero-cloud desktop-mobile synchronization.
 */

export class RemoteMicBridge {
  /**
   * Generates a collision-resistant 6-character alphanumeric pairing token.
   * @returns {string}
   */
  static generateSessionId() {
    return 'uvf_' + Math.random().toString(36).substring(2, 8).toUpperCase();
  }

  static _cachedNetworkHost = null;

  /**
   * Caches the detected LAN network host (e.g. "192.168.1.100:5174")
   * @param {string} host
   */
  static setNetworkHost(host) {
    if (host && typeof host === 'string') {
      RemoteMicBridge._cachedNetworkHost = host;
    }
  }

  /**
   * Constructs the mobile web URL for QR code generation.
   * Resolves local network IP address to ensure mobile device can reach desktop server.
   * @param {string} sessionId
   * @param {string} [customHost]
   * @returns {string}
   */
  static buildMobileUrl(sessionId, customHost = null) {
    let host = customHost || RemoteMicBridge._cachedNetworkHost;

    if (!host && typeof window !== 'undefined') {
      const hostname = window.location.hostname;

      // If already accessed via LAN IP or domain
      if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
        const port = window.location.port ? `:${window.location.port}` : '';
        const protocol = window.location.protocol;
        return `${protocol}//${hostname}${port}/?mode=remote-mic&session=${encodeURIComponent(sessionId)}`;
      }
    }

    if (host) {
      return `https://${host}/?mode=remote-mic&session=${encodeURIComponent(sessionId)}`;
    }

    const fallbackPort = typeof window !== 'undefined' && window.location.port
      ? (window.location.port === '5173' ? '5174' : (parseInt(window.location.port, 10) + 1))
      : '5174';
    const fallbackHost = typeof window !== 'undefined' ? `${window.location.hostname}:${fallbackPort}` : `localhost:${fallbackPort}`;
    return `https://${fallbackHost}/?mode=remote-mic&session=${encodeURIComponent(sessionId)}`;
  }

  constructor({ sessionId, role = 'desktop', onTranscript, onStatusChange, onStateSync, onCommand } = {}) {
    this.sessionId = sessionId || RemoteMicBridge.generateSessionId();
    this.role = role; // 'desktop' | 'mobile'
    this.onTranscript = onTranscript;
    this.onStatusChange = onStatusChange;
    this.onStateSync = onStateSync;
    this.onCommand = onCommand;

    this.ws = null;
    this.bc = null;
    this.isConnected = false;
    this.isPaired = false;
    this._reconnectTimer = null;
    this._pollTimer = null;
    this._destroyed = false;

    this._initBroadcastChannel();
    this.connect();
    // Start HTTP polling fallback as safety net for mobile devices that block WSS over self-signed certs
    this._startHttpFallback();
  }

  _startHttpFallback() {
    if (this._destroyed || this._pollTimer || typeof window === 'undefined') return;
    const poll = async () => {
      if (this._destroyed) return;
      try {
        const res = await fetch(`/api/remote-mic/status?sessionId=${encodeURIComponent(this.sessionId)}&role=${encodeURIComponent(this.role)}`);
        if (res.ok) {
          const data = await res.json();
          if (data.paired) {
            if (!this.isPaired) {
              this.isPaired = true;
              this.isConnected = true;
              this.onStatusChange?.({ connected: true, paired: true });
            }
          }
          if (data.desktopState && this.role === 'mobile') {
            this.onStateSync?.(data.desktopState);
          }
        }
      } catch {
        // Suppress poll errors
      }
    };
    poll();
    this._pollTimer = setInterval(poll, 750);
  }

  _initBroadcastChannel() {
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      try {
        this.bc = new BroadcastChannel(`uvf_channel_${this.sessionId}`);
        this.bc.onmessage = (event) => {
          this._handleMessage(event.data);
        };
      } catch (e) {
        // BroadcastChannel optional fallback
      }
    }
  }

  connect() {
    if (this._destroyed || typeof window === 'undefined') return;

    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = window.location.host;
    const wsUrl = `${protocol}//${host}/remote-mic-ws`;

    try {
      this.ws = new WebSocket(wsUrl);

      this.ws.onopen = () => {
        this.isConnected = true;
        this._retryCount = 0;
        const registerType = this.role === 'desktop' ? 'REGISTER_DESKTOP' : 'REGISTER_MOBILE';
        this._sendRaw({
          type: registerType,
          sessionId: this.sessionId
        });
        this.onStatusChange?.({ connected: true, paired: this.isPaired });
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          this._handleMessage(data);
        } catch (e) {
          console.warn('Bridge parse error:', e);
        }
      };

      this.ws.onclose = () => {
        this.isConnected = false;
        if (!this.isPaired) {
          this.onStatusChange?.({ connected: false, paired: false });
        }
        this._scheduleReconnect();
      };

      this.ws.onerror = () => {
        // Handled in onclose
      };
    } catch (err) {
      this._scheduleReconnect();
    }
  }

  _scheduleReconnect() {
    if (this._destroyed) return;
    clearTimeout(this._reconnectTimer);
    this._retryCount = (this._retryCount || 0) + 1;
    // Exponential backoff: 500ms -> 750ms -> 1125ms -> 1687ms -> up to 5000ms max with jitter
    const baseDelay = Math.min(500 * Math.pow(1.5, Math.min(this._retryCount, 6)), 5000);
    const jitter = Math.floor(Math.random() * 200);
    const delay = Math.round(baseDelay + jitter);

    this._reconnectTimer = setTimeout(() => {
      this.connect();
    }, delay);
  }

  _sendRaw(msgObj) {
    try {
      const cleanMsg = { ...msgObj, sessionId: this.sessionId };
      if (cleanMsg.field && typeof cleanMsg.field === 'object') {
        const { element, ...safeField } = cleanMsg.field;
        cleanMsg.field = safeField;
      }

      const payload = JSON.stringify(cleanMsg);
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(payload);
      } else if (typeof window !== 'undefined') {
        // HTTP fallback when WebSocket is not connected or over self-signed certs
        if (cleanMsg.type === 'TRANSCRIPT') {
          fetch('/api/remote-mic/transcript', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: payload
          }).catch(() => { });
        } else if (cleanMsg.type === 'COMMAND' || cleanMsg.type === 'REMOTE_COMMAND') {
          fetch('/api/remote-mic/command', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: payload
          }).catch(() => { });
        }
      }
      if (this.bc) {
        try {
          this.bc.postMessage(cleanMsg);
        } catch (e) {
          // Fallback message pass
        }
      }
    } catch (err) {
      console.warn('RemoteMicBridge serialization error suppressed:', err.message);
    }
  }

  _handleMessage(data) {
    if (!data || typeof data !== 'object') return;

    switch (data.type) {
      case 'MOBILE_CONNECTED':
      case 'REGISTERED_OK':
        this.isPaired = true;
        this.onStatusChange?.({ connected: true, paired: true });
        break;

      case 'MOBILE_DISCONNECTED':
        this.isPaired = false;
        this.onStatusChange?.({ connected: true, paired: false });
        break;

      case 'REMOTE_TRANSCRIPT':
      case 'TRANSCRIPT':
        if (this.role === 'desktop') {
          this.onTranscript?.({
            interim: data.interim || '',
            final: data.final || '',
            isFinal: Boolean(data.final)
          });
        }
        break;

      case 'DESKTOP_STATE':
      case 'STATE_UPDATE':
        if (this.role === 'mobile') {
          this.onStateSync?.({
            field: data.field,
            question: data.question,
            progress: data.progress,
            language: data.language,
            engineState: data.engineState,
            mode: data.mode,
            isComplete: data.isComplete
          });
        }
        break;

      case 'REMOTE_COMMAND':
      case 'COMMAND':
        if (this.role === 'desktop') {
          this.onCommand?.({
            action: data.action,
            payload: data.payload
          });
        }
        break;
    }
  }

  /**
   * Called by Mobile device to send spoken speech transcripts to Desktop.
   * @param {string} interim
   * @param {string} final
   */
  sendTranscript(interim = '', final = '') {
    this._sendRaw({
      type: 'TRANSCRIPT',
      interim,
      final
    });
  }

  /**
   * Called by Desktop to synchronize current question and field state to Mobile.
   * @param {object} stateData
   */
  sendState(stateData = {}) {
    let safeField = null;
    if (stateData.field) {
      const { element, ...rest } = stateData.field;
      safeField = rest;
    }

    this._sendRaw({
      type: 'STATE_UPDATE',
      ...stateData,
      field: safeField
    });
  }

  /**
   * Called by Mobile to trigger remote control actions (skip, repeat, pause, resume).
   * @param {string} action
   * @param {any} [payload]
   */
  sendCommand(action, payload = null) {
    this._sendRaw({
      type: 'COMMAND',
      action,
      payload
    });
  }

  destroy() {
    this._destroyed = true;
    clearTimeout(this._reconnectTimer);
    if (this._pollTimer) {
      clearInterval(this._pollTimer);
      this._pollTimer = null;
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    if (this.bc) {
      this.bc.close();
      this.bc = null;
    }
  }
}

