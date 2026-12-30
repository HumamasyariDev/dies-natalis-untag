import { $, CONFIG, state } from './config.js';
import { sfx } from './audio.js';

const ROOM_STORAGE_KEY = 'stroop_remote_pad_room_v1';
const PEER_PREFIX = 'stroop-pad-untag-';

let peer = null;
let activeConn = null;
let roomCode = '';
let peerReady = false;
let handlers = {
  onButtonKey: () => {},
  onAction: () => {},
  onStatusChange: () => {},
};

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  for (let i = 0; i < 4; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function getOrCreateRoomCode() {
  try {
    const saved = sessionStorage.getItem(ROOM_STORAGE_KEY);
    if (saved && /^[A-Z0-9]{4}$/.test(saved)) return saved;
  } catch (_) {}
  const code = generateRoomCode();
  try { sessionStorage.setItem(ROOM_STORAGE_KEY, code); } catch (_) {}
  return code;
}

export function getControllerUrl() {
  const code = roomCode || getOrCreateRoomCode();
  let base = `${location.origin}${location.pathname.replace(/[^/]*$/, '')}controller.html`;
  if (location.hostname === 'localhost' || location.hostname === '127.0.0.1') {
    if (CONFIG.localIp) {
      const port = location.port || CONFIG.serverPort || 3000;
      base = `http://${CONFIG.localIp}:${port}/controller.html`;
    }
  }
  return `${base}?room=${encodeURIComponent(code)}`;
}

export function isRemotePadConnected() {
  return Boolean(activeConn && activeConn.open);
}

export function isRemotePadModalOpen() {
  const modal = $('remote-pad-modal');
  return Boolean(modal && !modal.classList.contains('hidden'));
}

export function updatePhysicalPadStatus(connected) {
  const el = $('remote-ps3-status');
  if (!el) return;
  if (connected) {
    el.textContent = '✓ Stik PS3 Asli Terhubung!';
    el.className = 'font-mono text-[11px] font-extrabold text-[#15803d] bg-[#dcfce7] border-2 border-zinc-900 rounded-xl px-3 py-2 mt-3 text-center';
  } else {
    el.textContent = 'Menunggu stik PS3... / Siap Layar Sentuh';
    el.className = 'font-mono text-[11px] font-bold text-zinc-700 bg-zinc-100 border-2 border-zinc-900 rounded-xl px-3 py-2 mt-3 text-center';
  }
}

function updateRemoteUI(status, detail = '') {
  const hudBtn = $('btn-remote-pad');
  const hudLabel = $('remote-pad-label');
  const statusEl = $('remote-pad-status');
  const connected = status === 'connected';

  if (hudBtn) {
    hudBtn.classList.toggle('on', connected);
    hudBtn.style.background = connected ? '#dcfce7' : '#ffffff';
  }
  if (hudLabel) {
    hudLabel.textContent = connected ? 'STIK HP ✓' : 'KONTROLER';
  }
  if (statusEl) {
    if (connected) {
      statusEl.textContent = '✓ HP TERHUBUNG! Siap dipakai sebagai Stik PS3.';
      statusEl.className = 'font-mono text-xs font-extrabold text-[#15803d] bg-[#dcfce7] border-2 border-zinc-900 rounded-xl px-3 py-2 mt-3';
    } else if (status === 'ready') {
      statusEl.textContent = 'Menunggu scan QR dari kamera HP...';
      statusEl.className = 'font-mono text-xs font-bold text-zinc-700 bg-amber-50 border-2 border-zinc-900 rounded-xl px-3 py-2 mt-3';
    } else if (status === 'error') {
      statusEl.textContent = detail || 'Gagal tersambung ke server sinyal. Cek koneksi internet.';
      statusEl.className = 'font-mono text-xs font-bold text-red-700 bg-red-50 border-2 border-zinc-900 rounded-xl px-3 py-2 mt-3';
    } else {
      statusEl.textContent = detail || 'Menyiapkan kode ruangan...';
      statusEl.className = 'font-mono text-xs font-bold text-zinc-600 bg-zinc-100 border-2 border-zinc-900 rounded-xl px-3 py-2 mt-3';
    }
  }
  handlers.onStatusChange(connected, roomCode);
}

function renderModalQr() {
  const qrBox = $('remote-pad-qr');
  const codeEl = $('remote-pad-code');
  const urlEl = $('remote-pad-url');
  const url = getControllerUrl();

  if (codeEl) codeEl.textContent = roomCode;
  if (urlEl) urlEl.textContent = url.replace(/^https?:\/\//, '');
  if (!qrBox) return;

  qrBox.innerHTML = '';
  if (typeof window.QRCode === 'undefined') {
    qrBox.textContent = 'QRCode.js tidak tersedia';
    return;
  }
  new window.QRCode(qrBox, {
    text: url,
    width: 184,
    height: 184,
    colorDark: '#111113',
    colorLight: '#ffffff',
    correctLevel: window.QRCode.CorrectLevel.M,
  });
}

function attachConnection(conn) {
  if (activeConn && activeConn !== conn) {
    try { activeConn.close(); } catch (_) {}
  }
  activeConn = conn;

  conn.on('open', () => {
    updateRemoteUI('connected');
    sfx.good();
    try {
      conn.send({ type: 'WELCOME', room: roomCode, phase: state.phase });
    } catch (_) {}
    setTimeout(() => {
      closeRemotePadModal();
    }, 650);
  });

  conn.on('data', (msg) => {
    if (!msg || typeof msg !== 'object') return;
    if (msg.type === 'BTN' && msg.key) {
      handlers.onButtonKey(msg.key);
    } else if (msg.type === 'ACTION' && msg.action) {
      handlers.onAction(msg.action);
    } else if (msg.type === 'PING') {
      try { conn.send({ type: 'PONG', ts: msg.ts }); } catch (_) {}
    }
  });

  conn.on('close', () => {
    if (activeConn === conn) activeConn = null;
    updateRemoteUI(peerReady ? 'ready' : 'init');
  });

  conn.on('error', () => {
    if (activeConn === conn) activeConn = null;
    updateRemoteUI(peerReady ? 'ready' : 'init');
  });
}

function startPeer(forceNewCode = false) {
  if (forceNewCode) {
    roomCode = generateRoomCode();
    try { sessionStorage.setItem(ROOM_STORAGE_KEY, roomCode); } catch (_) {}
  } else {
    roomCode = getOrCreateRoomCode();
  }

  if (peer) {
    try { peer.destroy(); } catch (_) {}
    peer = null;
    peerReady = false;
  }

  renderModalQr();

  if (typeof window.Peer === 'undefined') {
    updateRemoteUI('error', 'Library PeerJS belum termuat. Cek koneksi internet lalu muat ulang.');
    return;
  }

  updateRemoteUI('init', 'Menyiapkan saluran Stik HP...');
  const peerId = `${PEER_PREFIX}${roomCode}`;
  peer = new window.Peer(peerId, {
    debug: 0,
    config: {
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
      ],
    },
  });

  peer.on('open', () => {
    peerReady = true;
    renderModalQr();
    updateRemoteUI(isRemotePadConnected() ? 'connected' : 'ready');
  });

  peer.on('connection', (conn) => {
    attachConnection(conn);
  });

  peer.on('error', (err) => {
    if (err && err.type === 'unavailable-id') {
      startPeer(true);
      return;
    }
    console.warn('[RemotePad] Peer error:', err);
    updateRemoteUI('error', 'Koneksi sinyal terputus. Klik "Buat Kode Baru" untuk mengulang.');
  });

  peer.on('disconnected', () => {
    peerReady = false;
    if (peer && !peer.destroyed) {
      setTimeout(() => {
        try { peer.reconnect(); } catch (_) {}
      }, 1500);
    }
  });
}

export function initRemotePad(cb = {}) {
  handlers = { ...handlers, ...cb };
  startPeer(false);

  $('btn-remote-pad')?.addEventListener('click', (e) => {
    e.stopPropagation();
    sfx.tick();
    openRemotePadModal();
  });
  $('btn-use-physical-pad')?.addEventListener('click', (e) => {
    e.stopPropagation();
    sfx.tick();
    closeRemotePadModal();
  });
  $('btn-remote-pad-close')?.addEventListener('click', (e) => {
    e.stopPropagation();
    sfx.tick();
    closeRemotePadModal();
  });
  $('btn-remote-pad-refresh')?.addEventListener('click', (e) => {
    e.stopPropagation();
    sfx.tick();
    startPeer(true);
  });
  $('remote-pad-modal')?.addEventListener('click', (e) => {
    if (e.target === $('remote-pad-modal')) closeRemotePadModal();
  });
}

export function openRemotePadModal() {
  if (!peer || peer.destroyed) startPeer(false);
  else renderModalQr();
  $('remote-pad-modal')?.classList.remove('hidden');
}

export function closeRemotePadModal() {
  $('remote-pad-modal')?.classList.add('hidden');
}
