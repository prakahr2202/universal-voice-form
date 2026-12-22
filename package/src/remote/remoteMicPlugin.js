/**
 * remoteMicPlugin.js
 * Zero-cloud, local-network WebSocket relay + HTTP fallback Vite plugin for Remote Mobile Microphone pairing.
 * Relays spoken transcripts and state synchronizations between Desktop and Mobile clients.
 * Supports:
 * 1. Dual-Port setup: Port 5173 (HTTP Desktop) + Port 5174 (HTTPS Mobile Companion for Mobile Web Speech API)
 * 2. High-speed WebSocket relay on /remote-mic-ws
 * 3. HTTP REST fallback relay on /api/remote-mic for mobile devices that block WSS over self-signed certs
 * 4. Automatic session healing (bridges mobile to latest active desktop workstation)
 */

import { WebSocketServer, WebSocket } from 'ws';
import https from 'node:https';
import http from 'node:http';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getLocalIp() {
  try {
    const nets = os.networkInterfaces();
    for (const name of Object.keys(nets)) {
      const lower = name.toLowerCase();
      if (lower.includes('vmnet') || lower.includes('vethernet') || lower.includes('virtualbox') || lower.includes('wsl')) {
        continue;
      }
      const iface = nets[name];
      if (!iface) continue;
      for (const net of iface) {
        if (net.family === 'IPv4' && !net.internal) {
          if (net.address.startsWith('192.168.') || net.address.startsWith('10.') || net.address.startsWith('172.')) {
            return net.address;
          }
        }
      }
    }
  } catch { }
  return 'localhost';
}

export function remoteMicPlugin(options = {}) {
  return {
    name: 'remote-mic-plugin',
    configureServer(server) {
      if (!server.httpServer) return;

      const serverPort = server.config?.server?.port || 5173;
      const companionPort = options.companionPort || options.port || (serverPort === 5173 ? 5174 : serverPort + 1);

      const wss = new WebSocketServer({ noServer: true });
      const sessions = new Map();
      let latestDesktopSessionId = null;
      let latestDesktopWs = null;

      // HTTP REST fallback endpoints on /api/remote-mic
      server.middlewares.use('/api/remote-mic', (req, res) => {
        const url = new URL(req.url || '', 'http://localhost');
        const pathname = url.pathname;

        res.setHeader('Access-Control-Allow-Origin', '*');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

        if (req.method === 'OPTIONS') {
          res.statusCode = 204;
          res.end();
          return;
        }

        const getSession = (sid) => {
          const targetSid = sid || null;
          if (targetSid && !sessions.has(targetSid)) {
            sessions.set(targetSid, { bufferedTranscripts: [] });
          }
          return { sid: targetSid, sess: targetSid ? sessions.get(targetSid) : null };
        };

        if (pathname === '/network-ip' || pathname === '/network-ip/') {
          const ip = getLocalIp();
          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({
            success: true,
            ip,
            port: companionPort,
            host: `${ip}:${companionPort}`,
            mobileUrl: `https://${ip}:${companionPort}/?mode=remote-mic`
          }));
          return;
        }

        if (pathname === '/status' || pathname === '/status/') {
          const reqSid = url.searchParams.get('sessionId');
          const role = url.searchParams.get('role');
          const { sid, sess } = getSession(reqSid);

          const hasDesktop = Boolean(sess && sess.desktop && sess.desktop.readyState === WebSocket.OPEN);

          // If mobile is connecting/polling with valid sessionId matching active desktop:
          if (role === 'mobile' && hasDesktop && reqSid && sess) {
            sess.mobileJoined = true;
            sess.lastMobilePoll = Date.now();
            try {
              sess.desktop.send(JSON.stringify({ type: 'MOBILE_CONNECTED', paired: true, sessionId: reqSid }));
            } catch { }
          }

          const hasMobile = Boolean(
            (sess?.mobile && sess.mobile.readyState === WebSocket.OPEN) ||
            (sess?.mobileJoined && sess.lastMobilePoll && (Date.now() - sess.lastMobilePoll < 5000))
          );

          const isPaired = hasDesktop && hasMobile;

          res.setHeader('Content-Type', 'application/json');
          res.end(JSON.stringify({
            success: true,
            paired: isPaired,
            sessionId: sid || '',
            desktopState: sess?.lastState || null
          }));
          return;
        }

        if (pathname === '/transcript' || pathname === '/transcript/') {
          let body = '';
          req.on('data', chunk => body += chunk);
          req.on('end', () => {
            try {
              const data = JSON.parse(body || '{}');
              const { sess } = getSession(data.sessionId);
              const targetWs = sess.desktop?.readyState === WebSocket.OPEN ? sess.desktop : (latestDesktopWs?.readyState === WebSocket.OPEN ? latestDesktopWs : null);

              if (targetWs) {
                targetWs.send(JSON.stringify({
                  type: 'REMOTE_TRANSCRIPT',
                  interim: data.interim || '',
                  final: data.final || '',
                  isFinal: Boolean(data.final)
                }));
                console.log(`🎙️ [HTTP Relay] Relayed transcript: "${data.final || data.interim}"`);
              }

              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success: true, relayed: Boolean(targetWs) }));
            } catch (err) {
              res.statusCode = 400;
              res.end(JSON.stringify({ error: err.message }));
            }
          });
          return;
        }

        if (pathname === '/command' || pathname === '/command/') {
          let body = '';
          req.on('data', chunk => body += chunk);
          req.on('end', () => {
            try {
              const data = JSON.parse(body || '{}');
              const { sess } = getSession(data.sessionId);
              const targetWs = sess.desktop?.readyState === WebSocket.OPEN ? sess.desktop : (latestDesktopWs?.readyState === WebSocket.OPEN ? latestDesktopWs : null);

              if (targetWs) {
                targetWs.send(JSON.stringify({
                  type: 'REMOTE_COMMAND',
                  action: data.action,
                  payload: data.payload
                }));
                console.log(`📱 [HTTP Relay] Relayed command: "${data.action}"`);
              }

              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ success: true, relayed: Boolean(targetWs) }));
            } catch (err) {
              res.statusCode = 400;
              res.end(JSON.stringify({ error: err.message }));
            }
          });
          return;
        }

        // Default 404 for unknown api subpaths
        res.statusCode = 404;
        res.end(JSON.stringify({ error: 'Endpoint not found' }));
      });

      // Attach WebSocket handler to main Vite HTTP server (port 5173)
      server.httpServer.on('connection', (rawSocket) => {
        rawSocket.on('error', () => { });
      });

      server.httpServer.on('upgrade', (req, socket, head) => {
        socket.on('error', () => { });
        try {
          const url = new URL(req.url || '', 'http://localhost');
          if (url.pathname === '/remote-mic-ws') {
            wss.handleUpgrade(req, socket, head, (ws) => {
              wss.emit('connection', ws, req);
            });
          }
        } catch {
          // Ignore unrelated upgrade requests
        }
      });

      // Resolve SSL certificate for companion HTTPS port 5174 (Mobile Web Speech API)
      const possibleCertPaths = [
        path.resolve(process.cwd(), 'node_modules/.vite/basic-ssl/_cert.pem'),
        path.resolve(process.cwd(), 'cra-web/node_modules/.vite/basic-ssl/_cert.pem'),
        path.resolve(__dirname, '../../node_modules/.vite/basic-ssl/_cert.pem'),
        path.resolve('node_modules/.vite/basic-ssl/_cert.pem')
      ];

      let certPath = null;
      for (const p of possibleCertPaths) {
        if (fs.existsSync(p)) {
          certPath = p;
          break;
        }
      }

      // If certificate does not exist, auto-generate it using openssl
      if (!certPath) {
        try {
          const targetDir = path.resolve(process.cwd(), 'node_modules/.vite/basic-ssl');
          fs.mkdirSync(targetDir, { recursive: true });
          const targetCert = path.join(targetDir, '_cert.pem');
          const gitOpenssl = 'C:\\Program Files\\Git\\usr\\bin\\openssl.exe';
          const opensslCmd = fs.existsSync(gitOpenssl) ? `"${gitOpenssl}"` : 'openssl';
          const localIp = getLocalIp();
          const cmd = `${opensslCmd} req -x509 -newkey rsa:2048 -keyout "${targetCert}" -out "${targetCert}" -days 365 -nodes -subj "/CN=UniversalVoiceForm" -addext "subjectAltName=IP:${localIp},DNS:localhost"`;
          execSync(cmd, { stdio: 'ignore' });
          if (fs.existsSync(targetCert)) {
            certPath = targetCert;
            console.log('✅ Auto-generated SSL certificate for Mobile Mic companion at:', targetCert);
          }
        } catch (e) {
          console.warn('⚠️ Auto-generation of SSL certificate failed:', e.message);
        }
      }

      if (certPath) {
        try {
          const pem = fs.readFileSync(certPath);
          const GLOBAL_KEY = `__UVF_COMPANION_HTTPS_${companionPort}__`;
          const existingCompanion = globalThis[GLOBAL_KEY];

          if (existingCompanion && existingCompanion.listening) {
            existingCompanion.removeAllListeners('request');
            existingCompanion.on('request', server.middlewares);
            console.log(`📱 Mobile Mic companion re-attached on HTTPS: https://0.0.0.0:${companionPort}/`);
          } else {
            const httpsServer = https.createServer({ key: pem, cert: pem }, server.middlewares);
            globalThis[GLOBAL_KEY] = httpsServer;

            httpsServer.on('connection', (rawSocket) => {
              rawSocket.on('error', () => { });
            });

            httpsServer.on('secureConnection', (tlsSocket) => {
              tlsSocket.on('error', () => { });
            });

            httpsServer.on('upgrade', (req, socket, head) => {
              socket.on('error', () => { });
              try {
                const url = new URL(req.url || '', 'https://localhost');
                if (url.pathname === '/remote-mic-ws') {
                  wss.handleUpgrade(req, socket, head, (ws) => {
                    wss.emit('connection', ws, req);
                  });
                }
              } catch { }
            });

            httpsServer.on('clientError', (_err, socket) => {
              try {
                if (socket && socket.writable) {
                  const targetIp = getLocalIp();
                  socket.end(
                    'HTTP/1.1 302 Found\r\n' +
                    `Location: https://${targetIp}:${companionPort}/\r\n` +
                    'Content-Length: 0\r\n' +
                    'Connection: close\r\n\r\n'
                  );
                }
              } catch { }
            });

            httpsServer.on('error', (err) => {
              if (err.code !== 'EADDRINUSE') {
                console.warn('Companion httpsServer warning:', err.message);
              }
            });

            httpsServer.listen(companionPort, '0.0.0.0', () => {
              console.log(`📱 Mobile Mic companion listening on HTTPS: https://0.0.0.0:${companionPort}/`);
            });
          }
        } catch (err) {
          console.warn(`⚠️ Could not initialize port ${companionPort} companion:`, err.message);
        }
      } else {
        // Fallback: Start HTTP companion on companionPort if HTTPS certificate could not be created
        try {
          const GLOBAL_HTTP_KEY = `__UVF_COMPANION_HTTP_${companionPort}__`;
          const existingHttp = globalThis[GLOBAL_HTTP_KEY];
          if (!existingHttp || !existingHttp.listening) {
            const fallbackHttpServer = http.createServer(server.middlewares);
            globalThis[GLOBAL_HTTP_KEY] = fallbackHttpServer;
            fallbackHttpServer.on('upgrade', (req, socket, head) => {
              try {
                const url = new URL(req.url || '', 'http://localhost');
                if (url.pathname === '/remote-mic-ws') {
                  wss.handleUpgrade(req, socket, head, (ws) => {
                    wss.emit('connection', ws, req);
                  });
                }
              } catch { }
            });
            fallbackHttpServer.listen(companionPort, '0.0.0.0', () => {
              console.log(`📱 Mobile Mic companion listening on HTTP (Fallback): http://0.0.0.0:${companionPort}/`);
            });
          }
        } catch (err) {
          console.warn(`⚠️ Could not initialize port ${companionPort} HTTP fallback companion:`, err.message);
        }
      }

      // WebSocket Connection Coordinator
      wss.on('connection', (ws) => {
        let boundSessionId = null;
        let clientRole = null;

        ws.on('message', (raw) => {
          try {
            const data = JSON.parse(raw.toString());
            const { type, sessionId } = data;

            if (type === 'REGISTER_DESKTOP') {
              boundSessionId = sessionId;
              clientRole = 'desktop';
              latestDesktopSessionId = sessionId;
              latestDesktopWs = ws;

              if (!sessions.has(sessionId)) {
                sessions.set(sessionId, { bufferedTranscripts: [] });
              }
              const sess = sessions.get(sessionId);
              sess.desktop = ws;
              console.log(`💻 [WS] Desktop registered for session: ${sessionId}`);

              // Notify both if mobile is already waiting
              if (sess.mobile && sess.mobile.readyState === WebSocket.OPEN) {
                ws.send(JSON.stringify({ type: 'MOBILE_CONNECTED', paired: true }));
                sess.mobile.send(JSON.stringify({ type: 'MOBILE_CONNECTED', paired: true }));
              }
            } else if (type === 'REGISTER_MOBILE') {
              boundSessionId = sessionId;
              clientRole = 'mobile';

              if (!sessionId || sessionId === 'auto') {
                ws.send(JSON.stringify({
                  type: 'MOBILE_DISCONNECTED',
                  reason: 'MISSING_SESSION',
                  message: 'Kripya computer screen par dikh raha QR code scan karein.'
                }));
                return;
              }

              const sess = sessions.get(sessionId);
              if (!sess || !sess.desktop || sess.desktop.readyState !== WebSocket.OPEN) {
                console.log(`⚠️ [WS] Mobile attempted to connect with invalid/expired session: ${sessionId}`);
                ws.send(JSON.stringify({
                  type: 'MOBILE_DISCONNECTED',
                  reason: 'INVALID_OR_EXPIRED_SESSION',
                  message: 'Yeh QR code expire ho chuka hai. Kripya naya QR code scan karein.'
                }));
                return;
              }

              // If another mobile device was previously connected to this session, disconnect it cleanly
              if (sess.mobile && sess.mobile !== ws && sess.mobile.readyState === WebSocket.OPEN) {
                console.log(`🔄 [WS] Replaced old mobile with newly connected phone for session ${sessionId}`);
                try {
                  sess.mobile.send(JSON.stringify({ type: 'MOBILE_DISCONNECTED', reason: 'Replaced by another device' }));
                  sess.mobile.close();
                } catch (e) { }
              }

              sess.mobile = ws;
              console.log(`📱 [WS] Mobile client paired with verified active session: ${sessionId}`);

              // Notify both desktop and mobile immediately!
              if (sess.desktop && sess.desktop.readyState === WebSocket.OPEN) {
                sess.desktop.send(JSON.stringify({ type: 'MOBILE_CONNECTED', paired: true }));
                ws.send(JSON.stringify({ type: 'MOBILE_CONNECTED', paired: true, sessionId }));
              }
              ws.send(JSON.stringify({ type: 'REGISTERED_OK', paired: Boolean(sess.desktop && sess.desktop.readyState === WebSocket.OPEN), sessionId }));

              // Push current desktop state to newly connected phone immediately!
              if (sess.lastState) {
                ws.send(JSON.stringify({
                  type: 'DESKTOP_STATE',
                  field: sess.lastState.field,
                  question: sess.lastState.question,
                  progress: sess.lastState.progress,
                  language: sess.lastState.language,
                  engineState: sess.lastState.engineState,
                  isComplete: Boolean(sess.lastState.isComplete)
                }));
              }
            } else if (type === 'TRANSCRIPT') {
              const sess = sessions.get(boundSessionId || '') || (latestDesktopSessionId ? sessions.get(latestDesktopSessionId) : null);
              const targetWs = sess?.desktop?.readyState === WebSocket.OPEN ? sess.desktop : (latestDesktopWs?.readyState === WebSocket.OPEN ? latestDesktopWs : null);

              if (targetWs) {
                targetWs.send(JSON.stringify({
                  type: 'REMOTE_TRANSCRIPT',
                  interim: data.interim || '',
                  final: data.final || '',
                  isFinal: Boolean(data.final)
                }));
                console.log(`🎙️ [WS] Relayed speech transcript: "${data.final || data.interim}"`);
              }
            } else if (type === 'STATE_UPDATE') {
              const sess = sessions.get(boundSessionId || '') || (latestDesktopSessionId ? sessions.get(latestDesktopSessionId) : null);
              if (sess) {
                sess.lastState = {
                  field: data.field,
                  question: data.question,
                  progress: data.progress,
                  language: data.language,
                  engineState: data.engineState,
                  isComplete: Boolean(data.isComplete)
                };
              }

              if (sess && sess.mobile && sess.mobile.readyState === WebSocket.OPEN) {
                sess.mobile.send(JSON.stringify({
                  type: 'DESKTOP_STATE',
                  field: data.field,
                  question: data.question,
                  progress: data.progress,
                  language: data.language,
                  engineState: data.engineState,
                  isComplete: Boolean(data.isComplete)
                }));
              }
            } else if (type === 'COMMAND') {
              const sess = sessions.get(boundSessionId || '') || (latestDesktopSessionId ? sessions.get(latestDesktopSessionId) : null);
              if (data.action === 'disconnectMobile' && sess) {
                if (sess.mobile && sess.mobile.readyState === WebSocket.OPEN) {
                  try {
                    sess.mobile.send(JSON.stringify({ type: 'DESKTOP_DISCONNECTED' }));
                    sess.mobile.close();
                  } catch (e) { }
                }
                sess.mobile = null;
                console.log(`📱 [WS] Explicit mobile disconnect processed for session: ${boundSessionId}`);
                return;
              }
              const targetWs = sess?.desktop?.readyState === WebSocket.OPEN ? sess.desktop : (latestDesktopWs?.readyState === WebSocket.OPEN ? latestDesktopWs : null);
              if (targetWs) {
                targetWs.send(JSON.stringify({
                  type: 'REMOTE_COMMAND',
                  action: data.action,
                  payload: data.payload
                }));
                console.log(`📱 [WS] Relayed mobile command: "${data.action}"`);
              }
            }
          } catch (e) {
            console.warn('WS message parse error:', e);
          }
        });

        ws.on('close', () => {
          if (boundSessionId && sessions.has(boundSessionId)) {
            const sess = sessions.get(boundSessionId);
            if (clientRole === 'mobile') {
              sess.mobile = null;
              if (sess.desktop && sess.desktop.readyState === WebSocket.OPEN) {
                sess.desktop.send(JSON.stringify({ type: 'MOBILE_DISCONNECTED' }));
              }
            } else if (clientRole === 'desktop') {
              sess.desktop = null;
              if (sess.mobile && sess.mobile.readyState === WebSocket.OPEN) {
                sess.mobile.send(JSON.stringify({ type: 'DESKTOP_DISCONNECTED' }));
              }
            }

            if (!sess.desktop && !sess.mobile) {
              sessions.delete(boundSessionId);
            }
          }
        });
      });

      console.log('🎙️ Remote Mobile Mic WebSocket relay loaded at /remote-mic-ws');
    }
  };
}
