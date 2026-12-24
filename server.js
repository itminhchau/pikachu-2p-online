const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { WebSocketServer } = require('ws');

// Reuse the exact same character, level, and game engine logic
require('./src/characters.js');
require('./src/levels.js');
require('./src/engine.js');

const {
  CHARACTERS,
  getLevelConfig,
  createBoard,
  findConnectionPath,
  findValidPair,
  countRemainingTiles,
  shuffleRemainingBoard,
  applyBoardShift,
} = globalThis.PikachuApp;

const PORT = Number(process.env.PORT) || 3000;
const ROOT_DIR = path.join(__dirname, "dist");
const NTFY_TOPIC = (process.env.NTFY_TOPIC ?? 'pikachu-chau-2026-notify').trim();
const NTFY_SERVER = (process.env.NTFY_SERVER || 'https://ntfy.sh').replace(/\/+$/, '');
const NTFY_TOKEN = (process.env.NTFY_TOKEN || '').trim();
const TELEGRAM_BOT_TOKEN = (process.env.TELEGRAM_BOT_TOKEN || '').trim();
const TELEGRAM_CHAT_ID = (process.env.TELEGRAM_CHAT_ID || '').trim();
const DISCORD_WEBHOOK_URL = (process.env.DISCORD_WEBHOOK_URL || '').trim();
const VISIT_COOLDOWN_MS = 15 * 1000; // 15s cooldown per tab to prevent rapid F5 spam
const ADMIN_KEY = (process.env.ADMIN_KEY || 'minhchau2026').trim();

let totalVisits = 0;
const recentVisitIps = new Map();
const { connectDatabase, loadState, saveLock, addVisits } = require('./game-state');
let db;
let stateReady = false;
let gameLocked = true;
let lockMessage;
let savingLock = false;
let pendingVisits = 0;
let visitBatch;

async function flushVisits() {
  visitBatch ??= { count: pendingVisits, id: crypto.randomUUID() };
  try {
    await addVisits(db, visitBatch.count, visitBatch.id);
    pendingVisits -= visitBatch.count;
    visitBatch = null;
    if (pendingVisits) void flushVisits();
  } catch {
    console.warn('Visit update failed, retrying in 10 seconds');
    setTimeout(flushVisits, 10000);
  }
}
let lastNtfyInfo = { status: null, error: null, at: null };

function isValidAdminKey(provided) {
  if (typeof provided !== 'string' || !ADMIN_KEY) return false;
  const a = Buffer.from(provided.trim(), 'utf8');
  const b = Buffer.from(ADMIN_KEY, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function readJsonBody(req, maxBytes = 16384) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > maxBytes) {
        reject(new Error('Body too large'));
      }
    });
    req.on('end', () => {
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function sendApiJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

function getVisitorKey(req) {
  try {
    const parsed = new URL(req?.url || '/', 'http://localhost');
    const cid = (parsed.searchParams.get('cid') || '').trim();
    if (cid) return `cid:${cid.slice(0, 64)}`;
  } catch {
    // Fallback to IP
  }
  const fwd = req?.headers?.['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return `ip:${fwd.split(',')[0].trim()}`;
  }
  return `ip:${req?.socket?.remoteAddress || 'unknown'}`;
}

async function sendNtfyAlert(title, message, tags = 'video_game,zap') {
  if (typeof fetch !== 'function') return { ok: false, error: 'fetch unavailable' };
  const results = [];

  // 1. Telegram Bot (immune to Render shared-IP limits)
  if (TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID) {
    try {
      const res = await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: TELEGRAM_CHAT_ID, text: `${title}\n${message}` }),
        signal: AbortSignal.timeout(8000),
      });
      results.push({ channel: 'telegram', ok: res.ok, status: res.status });
    } catch (err) {
      results.push({ channel: 'telegram', ok: false, status: 0, error: err.message });
    }
  }

  // Use a configured origin, never request headers or an admin credential.
  if (DISCORD_WEBHOOK_URL) {
    try {
      const origin = new URL(process.env.GAME_PUBLIC_URL || process.env.RENDER_EXTERNAL_URL ||
        'https://pikachu-2p-online.onrender.com').origin;
      const link = new URL('/admin#lock', origin);
      const status = gameLocked ? '🔴 Game đang khóa' : '🟢 Game đang mở';
      const res = await fetch(DISCORD_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: `**${title}**\n${message}\n${status}\n🔒 [Mở trang khóa game](${link})`,
          allowed_mentions: { parse: [] },
        }),
        signal: AbortSignal.timeout(8000),
      });
      results.push({ channel: 'discord', ok: res.ok, status: res.status });
      if (!res.ok) console.warn('Discord notification failed, HTTP', res.status);
    } catch {
      console.warn('Discord notification failed. Check webhook and public URL.');
      results.push({ channel: 'discord', ok: false, status: 0 });
    }
  }

  // 3. ntfy.sh (use NTFY_TOKEN for dedicated user quota instead of shared Render IP)
  if (NTFY_TOPIC) {
    try {
      const headers = {
        Title: title,
        Tags: tags,
        Priority: 'high',
        'Content-Type': 'text/plain; charset=utf-8',
      };
      if (NTFY_TOKEN) {
        headers.Authorization = `Bearer ${NTFY_TOKEN}`;
      }
      const res = await fetch(`${NTFY_SERVER}/${encodeURIComponent(NTFY_TOPIC)}`, {
        method: 'POST',
        headers,
        body: message,
        signal: AbortSignal.timeout(8000),
      });
      const errText = res.ok ? null : await res.text().catch(() => '');
      lastNtfyInfo = { status: res.status, error: errText, at: new Date().toISOString() };
      results.push({ channel: 'ntfy', ok: res.ok, ...lastNtfyInfo });
      if (!res.ok) {
        console.warn(`ntfy returned status ${res.status}: ${errText}`);
      } else {
        console.log(`[ntfy] notified topic=${NTFY_TOPIC} status=${res.status}`);
      }
    } catch (err) {
      lastNtfyInfo = { status: 0, error: err.message, at: new Date().toISOString() };
      results.push({ channel: 'ntfy', ok: false, ...lastNtfyInfo });
      console.warn('ntfy alert failed:', err.message);
    }
  }

  const anyOk = results.some((r) => r.ok);
  const firstFail = results.find((r) => !r.ok) || {};
  return {
    ok: anyOk,
    status: anyOk ? 200 : firstFail.status || 0,
    error: anyOk ? null : firstFail.error || 'Chưa cấu hình kênh thông báo',
    channels: results,
  };
}

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

const rooms = new Map();

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  do {
    code = '';
    for (let i = 0; i < 6; i++) {
      code += chars[Math.floor(Math.random() * chars.length)];
    }
  } while (rooms.has(code));
  return code;
}

function sendJSON(ws, payload) {
  if (ws && ws.readyState === 1) {
    ws.send(JSON.stringify(payload));
  }
}

function broadcast(room, payload, excludeWs = null) {
  const msg = JSON.stringify(payload);
  [room.hostWs, room.guestWs].forEach((client) => {
    if (client && client !== excludeWs && client.readyState === 1) {
      client.send(msg);
    }
  });
}

function makePlayerState(id, rows = 6, cols = 10) {
  return {
    id,
    score: 0,
    pairs: 0,
    combo: 0,
    maxCombo: 0,
    lastMatchAt: 0,
    selected: null,
    cursor: id === 1 ? { r: 1, c: 1 } : { r: rows, c: cols },
  };
}

function serializePlayers(room) {
  return {
    1: { ...room.players[1] },
    2: { ...room.players[2] },
  };
}

function stopRoomTimer(room) {
  if (room.timer) {
    clearInterval(room.timer);
    room.timer = null;
  }
}

function startRoomTimer(room) {
  stopRoomTimer(room);
  room.timer = setInterval(() => {
    if (gameLocked || waitingForPlayer(room) || room.status !== 'playing') return;
    room.timeLeft = Math.max(0, room.timeLeft - 1);
    broadcast(room, { type: 'timer_sync', timeLeft: room.timeLeft });
    if (room.timeLeft <= 0) {
      stopRoomTimer(room);
      room.status = 'lost';
      const reset = room.lastChance;
      room.retryLevel = reset ? 1 : room.settings.level;
      if (reset) {
        room.retries.clear();
        room.maxLevel = 1;
      } else {
        room.retries.add(attemptKey(room.settings));
      }
      room.result = {
        reset,
        type: 'game_over',
        players: serializePlayers(room),
        remainingPairs: countRemainingTiles(room.board, room.rows, room.cols) / 2,
      };
      broadcast(room, room.result);
    }
  }, 1000);
}

function attemptKey({level, difficulty, mode}) {
  return [difficulty, mode, level].join(':');
}

function waitingForPlayer(room) {
  return [room.hostWs, room.guestWs].some(client => client?.resumeTimer);
}

function snapshot(room) {
  return {
    type: 'game_started',
    settings: room.settings,
    board: room.board,
    rows: room.rows,
    cols: room.cols,
    timeLeft: room.timeLeft,
    totalTime: room.totalTime,
    hintsLeft: room.hintsLeft,
    shufflesLeft: room.shufflesLeft,
    players: serializePlayers(room),
    versusWins: room.versusWins,
    paused: room.status === 'paused',
    lastChance: room.lastChance,
  };
}

function restoreView(ws, room) {
  if (room.status === 'lobby') return;
  sendJSON(ws, snapshot(room));
  if (room.result) sendJSON(ws, room.result);
}

function sendSeat(ws, room) {
  ws.resumeKey = crypto.randomUUID();
  sendJSON(ws, {
    type: 'room_joined', code: room.code, playerId: ws.playerId,
    resumeKey: ws.resumeKey, hasGuest: !!room.guestWs, settings: room.settings, maxLevel: room.maxLevel,
  });
}

function resumeRoom(ws, msg) {
  const room = rooms.get(msg.code);
  // A guest may have been promoted while their tab was reconnecting.
  const slot = room?.hostWs?.resumeKey === msg.resumeKey ? 'hostWs' : 'guestWs';
  const old = room?.[slot];
  if (!old || !msg.resumeKey || old.resumeKey !== msg.resumeKey || ws.roomCode) {
    return sendJSON(ws, {type: 'resume_failed'});
  }
  clearTimeout(old.resumeTimer);
  old.roomCode = null;
  old.close();
  room[slot] = ws;
  ws.roomCode = room.code;
  ws.playerId = slot === 'hostWs' ? 1 : 2;
  sendSeat(ws, room);
  restoreView(ws, room);
  broadcast(room, {type: 'peer_wait', waiting: waitingForPlayer(room)});
}

function startMatchInRoom(room, levelNum, difficultyKey, mode) {
  stopRoomTimer(room);
  room.settings = {
    mode: mode || room.settings.mode,
    difficulty: difficultyKey || room.settings.difficulty,
    level: Number(levelNum) || room.settings.level,
  };

  if (room.maxLevel) room.settings.level = Math.min(room.settings.level, room.maxLevel);
  room.lastChance = room.retries.has(attemptKey(room.settings));
  room.result = null;
  const config = getLevelConfig(room.settings.level, room.settings.difficulty);
  room.config = config;
  room.rows = config.rows;
  room.cols = config.cols;
  room.totalTime = config.totalTime;
  room.timeLeft = config.totalTime;
  room.hintsLeft = config.difficulty.hints;
  room.shufflesLeft = config.difficulty.shuffles;
  room.moveCount = 0;
  room.status = 'playing';
  room.players = {
    1: makePlayerState(1, config.rows, config.cols),
    2: makePlayerState(2, config.rows, config.cols),
  };
  room.board = createBoard(config.rows, config.cols, config.uniqueTypes, CHARACTERS);

  broadcast(room, snapshot(room));
  startRoomTimer(room);
}

function handleSelectTile(room, playerId, r, c) {
  if (room.status !== 'playing') return;
  if (r < 1 || r > room.rows || c < 1 || c > room.cols) return;
  const val = room.board[r]?.[c];
  if (!val) return;

  const p = room.players[playerId];
  p.cursor = { r, c };

  // Deselect if clicking same tile
  if (p.selected && p.selected.r === r && p.selected.c === c) {
    p.selected = null;
    broadcast(room, {
      type: 'selection_update',
      playerId,
      selected: null,
      cursor: p.cursor,
      action: 'deselect',
    });
    return;
  }

  // First selection
  if (!p.selected) {
    p.selected = { r, c };
    broadcast(room, {
      type: 'selection_update',
      playerId,
      selected: p.selected,
      cursor: p.cursor,
      action: 'select',
    });
    return;
  }

  // Second selection -> validate match
  const r1 = p.selected.r;
  const c1 = p.selected.c;
  const pathPoints = findConnectionPath(room.board, room.rows, room.cols, r1, c1, r, c);

  if (!pathPoints) {
    p.combo = 0;
    p.selected = { r, c };
    broadcast(room, {
      type: 'match_fail',
      playerId,
      a: { r: r1, c: c1 },
      b: { r, c },
      selected: p.selected,
      players: serializePlayers(room),
    });
    return;
  }

  // Match success!
  const now = Date.now();
  const comboWindow = room.config.difficulty.comboWindowMs;
  if (now - p.lastMatchAt <= comboWindow) {
    p.combo += 1;
  } else {
    p.combo = 1;
  }
  p.lastMatchAt = now;
  p.maxCombo = Math.max(p.maxCombo, p.combo);
  p.pairs += 1;

  const basePoints = 100 + (p.combo - 1) * 35;
  const earned = Math.round(basePoints * room.config.difficulty.scoreMult);
  p.score += earned;
  p.selected = null;

  if (room.settings.difficulty === 'easy' || p.combo >= 3) {
    room.timeLeft = Math.min(room.totalTime, room.timeLeft + 1);
  }

  const a = { r: r1, c: c1 };
  const b = { r, c };
  room.board[a.r][a.c] = null;
  room.board[b.r][b.c] = null;

  const otherId = playerId === 1 ? 2 : 1;
  const other = room.players[otherId];
  if (
    other.selected &&
    ((other.selected.r === a.r && other.selected.c === a.c) ||
      (other.selected.r === b.r && other.selected.c === b.c))
  ) {
    other.selected = null;
  }

  const shiftMode = room.config.shift;
  if (shiftMode !== 'static') {
    applyBoardShift(room.board, room.rows, room.cols, shiftMode, room.moveCount);
    if (other.selected) other.selected = null;
  }
  room.moveCount += 1;

  const remaining = countRemainingTiles(room.board, room.rows, room.cols);
  if (remaining === 0) {
    stopRoomTimer(room);
    room.status = 'won';
    room.retries.delete(attemptKey(room.settings));
    if (room.maxLevel && room.settings.level === room.maxLevel) room.maxLevel += 1;
    const timeBonus = Math.round(room.timeLeft * 15 * room.config.difficulty.scoreMult);
    const ratio = room.timeLeft / room.totalTime;
    const stars = ratio >= 0.42 ? 3 : ratio >= 0.18 ? 2 : 1;

    let winner = 'draw';
    if (room.settings.mode === 'versus') {
      if (room.players[1].score > room.players[2].score) {
        room.versusWins.p1 += 1;
        winner = 'p1';
      } else if (room.players[2].score > room.players[1].score) {
        room.versusWins.p2 += 1;
        winner = 'p2';
      }
    }

    broadcast(room, {
      type: 'match_ok',
      playerId,
      a,
      b,
      path: pathPoints,
      earned,
      combo: p.combo,
      board: room.board,
      players: serializePlayers(room),
      timeLeft: room.timeLeft,
      autoShuffled: false,
      cleared: true,
    });

    room.result = {
      type: 'level_clear',
      level: room.settings.level,
      difficulty: room.settings.difficulty,
      mode: room.settings.mode,
      timeLeft: room.timeLeft,
      timeBonus,
      stars,
      winner,
      versusWins: room.versusWins,
      players: serializePlayers(room),
    };
    broadcast(room, room.result);
    return;
  }

  let autoShuffled = false;
  if (!findValidPair(room.board, room.rows, room.cols)) {
    shuffleRemainingBoard(room.board, room.rows, room.cols);
    autoShuffled = true;
  }

  broadcast(room, {
    type: 'match_ok',
    playerId,
    a,
    b,
    path: pathPoints,
    earned,
    combo: p.combo,
    board: room.board,
    players: serializePlayers(room),
    timeLeft: room.timeLeft,
    autoShuffled,
    cleared: false,
  });
}

// HTTP Server for static files + /health + /admin
const server = http.createServer(async (req, res) => {
  if (!stateReady) {
    res.setHeader('Retry-After', '10');
    return sendApiJson(res, 503, { ok: false, message: 'Đang tải trạng thái trò chơi.' });
  }
  const reqPath = (req.url || '/').split('?')[0];

  if (reqPath === '/health') {
    sendApiJson(res, 200, {
      ok: true,
      gameLocked,
      onlineCount: wss.clients.size,
      activeRooms: rooms.size,
      totalVisits,
      lastNtfyInfo,
    });
    return;
  }

  if (reqPath === '/admin') {
    const adminFile = path.join(ROOT_DIR, 'admin.html');
    fs.readFile(adminFile, (err, content) => {
      if (err) {
        res.writeHead(404);
        res.end('Admin page not found');
        return;
      }
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(content);
    });
    return;
  }

  if (reqPath.startsWith('/api/admin/')) {
    const providedKey = req.headers['x-admin-key'];
    if (!isValidAdminKey(providedKey)) {
      sendApiJson(res, 401, { ok: false, error: 'Sai mật khẩu quản trị.' });
      return;
    }

    if (reqPath === '/api/admin/state' && req.method === 'GET') {
      const roomList = [];
      for (const room of rooms.values()) {
        roomList.push({
          code: room.code,
          status: room.status,
          level: room.settings.level,
          difficulty: room.settings.difficulty,
          mode: room.settings.mode,
          players: [room.hostWs, room.guestWs].filter(client => client?.readyState === 1).length,
        });
      }
      sendApiJson(res, 200, {
        ok: true,
        gameLocked,
        lockMessage,
        persistent: Boolean(db),
        pendingVisits,
        onlineCount: wss.clients.size,
        totalVisits,
        rooms: roomList,
      });
      return;
    }

    if (reqPath === '/api/admin/lock' && req.method === 'POST') {
      try {
        const body = await readJsonBody(req);
        if (typeof body?.locked !== 'boolean') {
          return sendApiJson(res, 400, { error: 'Trạng thái khóa không hợp lệ.' });
        }
        if (savingLock) return sendApiJson(res, 409, { error: 'Đang lưu. Vui lòng thử lại.' });
        const message = (typeof body.message === 'string' && body.message.trim().slice(0, 200)) || lockMessage;
        savingLock = true;
        try {
          await saveLock(db, body.locked, message);
        } catch {
          return sendApiJson(res, 503, { error: 'Chưa xác nhận được thay đổi trên database. Vui lòng thử lại.' });
        } finally {
          savingLock = false;
        }
        gameLocked = body.locked;
        lockMessage = message;
        broadcastLockState();
        broadcastPresence();
        sendApiJson(res, 200, { ok: true, gameLocked, lockMessage });
      } catch (err) {
        sendApiJson(res, 400, { ok: false, error: err.message });
      }
      return;
    }

    if (reqPath === '/api/admin/close-room' && req.method === 'POST') {
      try {
        const body = await readJsonBody(req);
        const code = String(body.code || '').trim().toUpperCase();
        const room = rooms.get(code);
        if (!room) {
          sendApiJson(res, 404, { ok: false, error: 'Không tìm thấy phòng.' });
          return;
        }
        stopRoomTimer(room);
        [room.hostWs, room.guestWs].forEach((client) => {
          if (client) {
            clearTimeout(client.resumeTimer);
            client.roomCode = null;
            client.playerId = null;
            sendJSON(client, {
              type: 'room_kicked',
              message: 'Phòng đã bị đóng bởi quản trị viên.',
            });
          }
        });
        rooms.delete(code);
        broadcastPresence();
        sendApiJson(res, 200, { ok: true });
      } catch (err) {
        sendApiJson(res, 400, { ok: false, error: err.message });
      }
      return;
    }

    if (reqPath === '/api/admin/test-ntfy' && req.method === 'POST') {
      const result = await sendNtfyAlert(
        'Pikachu 2P Online - Test Admin',
        `🔔 Kiểm tra thông báo từ Admin!\n👥 Đang online: ${wss.clients.size} người\n📊 Tổng lượt: ${totalVisits}`
      );
      sendApiJson(res, 200, result);
      return;
    }

    sendApiJson(res, 404, { ok: false, error: 'API not found' });
    return;
  }

  const safePath = path.normalize(reqPath === '/' ? '/index.html' : reqPath).replace(/^(\.\.[/\\])+/, '');
  const fullPath = path.join(ROOT_DIR, safePath);

  if (!fullPath.startsWith(ROOT_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.stat(fullPath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    const ext = path.extname(fullPath).toLowerCase();
    const headers = { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' };
    if (ext === '.html' || ext === '.js' || ext === '.css') {
      headers['Cache-Control'] = 'no-cache, no-store, must-revalidate';
    }
    res.writeHead(200, headers);
    fs.createReadStream(fullPath).pipe(res);
  });
});

// WebSocket Server
const wss = new WebSocketServer({ server, verifyClient: () => stateReady });

function broadcastPresence() {
  const payload = JSON.stringify({
    type: 'presence_update',
    onlineCount: wss.clients.size,
    activeRooms: rooms.size,
    totalVisits,
  });
  wss.clients.forEach((client) => {
    if (client.readyState === 1) client.send(payload);
  });
}

function broadcastLockState() {
  const payload = JSON.stringify({
    type: 'lock_state',
    locked: gameLocked,
    message: lockMessage,
  });
  wss.clients.forEach((client) => {
    if (client.readyState === 1) client.send(payload);
  });
}

wss.on('connection', (ws, req) => {
  ws.isAlive = true;
  ws.roomCode = null;
  ws.playerId = null;

  const visitorKey = getVisitorKey(req);
  const now = Date.now();
  const lastSeen = recentVisitIps.get(visitorKey) || 0;
  if (now - lastSeen >= VISIT_COOLDOWN_MS) {
    totalVisits += 1;
    if (db) {
      pendingVisits += 1;
      if (!visitBatch) void flushVisits();
    }
    recentVisitIps.set(visitorKey, now);
    if (recentVisitIps.size > 500) {
      for (const [k, ts] of recentVisitIps.entries()) {
        if (now - ts >= VISIT_COOLDOWN_MS) recentVisitIps.delete(k);
      }
    }
    sendNtfyAlert(
      'Pikachu 2P Online • Lượt truy cập mới',
      [
        '🎮 Có người vừa vào game Pikachu!',
        `👥 Đang online: ${wss.clients.size} người`,
        `🏠 Phòng đang mở: ${rooms.size}`,
        `📊 Tổng lượt truy cập: ${totalVisits}`,
      ].join('\n')
    );
  }
  broadcastPresence();
  sendJSON(ws, {
    type: 'lock_state',
    locked: gameLocked,
    message: lockMessage,
  });

  ws.on('pong', () => {
    ws.isAlive = true;
  });

  ws.on('message', (raw) => {
    let msg;
    try {
      msg = JSON.parse(raw.toString());
    } catch {
      return;
    }

    if (!msg) return;
    if (msg.type === 'resume_room') return resumeRoom(ws, msg);
    if (gameLocked && msg.type !== 'leave_room') {
      sendJSON(ws, {
        type: 'lock_state',
        locked: true,
        message: lockMessage,
      });
      return;
    }

    if (msg.type === 'create_room') {
      leaveCurrentRoom(ws);
      const code = generateRoomCode();
      const room = {
        code,
        hostWs: ws,
        guestWs: null,
        settings: {
          mode: msg.settings?.mode || 'coop',
          difficulty: msg.settings?.difficulty || 'normal',
          level: Number(msg.settings?.level) || 1,
        },
        status: 'lobby',
        board: [],
        rows: 0,
        cols: 0,
        config: null,
        timeLeft: 0,
        totalTime: 0,
        hintsLeft: 0,
        shufflesLeft: 0,
        moveCount: 0,
        versusWins: { p1: 0, p2: 0 },
        players: { 1: makePlayerState(1), 2: makePlayerState(2) },
        timer: null,
        retries: new Set(),
        maxLevel: null,
      };
      rooms.set(code, room);
      ws.roomCode = code;
      ws.playerId = 1;

      sendSeat(ws, room);
      broadcastPresence();
      return;
    }

    if (msg.type === 'join_room') {
      const code = String(msg.code || '').trim().toUpperCase();
      const room = rooms.get(code);
      if (!room) {
        sendJSON(ws, { type: 'room_error', message: `Không tìm thấy phòng "${code}".` });
        return;
      }
      if (room.hostWs === ws || room.guestWs === ws) return;
      if (room.guestWs) {
        sendJSON(ws, { type: 'room_error', message: `Phòng "${code}" đã đủ 2 người chơi.` });
        return;
      }

      leaveCurrentRoom(ws);
      room.guestWs = ws;
      ws.roomCode = code;
      ws.playerId = 2;

      sendSeat(ws, room);

      broadcast(room, {
        type: 'room_updated',
        code,
        hasGuest: true,
        settings: room.settings,
      });

      restoreView(ws, room);
      if (waitingForPlayer(room)) sendJSON(ws, {type: 'peer_wait', waiting: true});
      return;
    }

    const room = ws.roomCode ? rooms.get(ws.roomCode) : null;
    if (!room) return;

    if (msg.type === 'leave_room') {
      leaveCurrentRoom(ws);
      sendJSON(ws, { type: 'room_left' });
      return;
    }

    if (waitingForPlayer(room)) return;
    if (msg.type === 'update_settings' && ws.playerId === 1 && room.status === 'lobby') {
      room.settings = {
        mode: msg.settings?.mode || room.settings.mode,
        difficulty: msg.settings?.difficulty || room.settings.difficulty,
        level: Math.min(Number(msg.settings?.level) || room.settings.level, room.maxLevel || Infinity),
      };
      broadcast(room, {
        type: 'room_updated',
        code: room.code,
        hasGuest: !!(room.guestWs && room.guestWs.readyState === 1),
        settings: room.settings,
      });
      return;
    }

    if (msg.type === 'start_level') {
      // Ignore simultaneous retry clicks once the first one has started a new board.
      if ((ws.playerId === 1 && ['lobby', 'paused'].includes(room.status)) ||
          room.status === 'won' || room.status === 'lost') {
        if (room.status === 'lost') startMatchInRoom(room, room.retryLevel);
        else startMatchInRoom(room, msg.level, msg.difficulty, msg.mode);
      }
      return;
    }

    if (msg.type === 'cursor_move' && room.status === 'playing') {
      const r = Number(msg.r);
      const c = Number(msg.c);
      if (r >= 1 && r <= room.rows && c >= 1 && c <= room.cols) {
        room.players[ws.playerId].cursor = { r, c };
        broadcast(
          room,
          { type: 'remote_cursor', playerId: ws.playerId, r, c },
          ws
        );
      }
      return;
    }

    if (msg.type === 'select_tile') {
      handleSelectTile(room, ws.playerId, Number(msg.r), Number(msg.c));
      return;
    }

    if (msg.type === 'use_hint' && room.status === 'playing') {
      if (room.hintsLeft <= 0) return;
      const pair = findValidPair(room.board, room.rows, room.cols);
      if (!pair) return;
      room.hintsLeft -= 1;
      broadcast(room, {
        type: 'hint_shown',
        pair,
        hintsLeft: room.hintsLeft,
        byPlayer: ws.playerId,
      });
      return;
    }

    if (msg.type === 'use_shuffle' && room.status === 'playing') {
      if (room.shufflesLeft <= 0) return;
      room.shufflesLeft -= 1;
      room.players[1].selected = null;
      room.players[2].selected = null;
      shuffleRemainingBoard(room.board, room.rows, room.cols);
      broadcast(room, {
        type: 'board_shuffled',
        board: room.board,
        shufflesLeft: room.shufflesLeft,
        byPlayer: ws.playerId,
      });
      return;
    }

    if (msg.type === 'toggle_pause') {
      if (room.status !== 'playing' && room.status !== 'paused') return;
      const paused = typeof msg.paused === 'boolean' ? msg.paused : room.status === 'playing';
      room.status = paused ? 'paused' : 'playing';
      broadcast(room, { type: 'pause_changed', paused, byPlayer: ws.playerId });
      return;
    }

    if (msg.type === 'emote') {
      const text = String(msg.text || '').slice(0, 40);
      if (text) {
        broadcast(room, { type: 'emote', playerId: ws.playerId, text });
      }
      return;
    }

    if (msg.type === 'quit_to_lobby') {
      stopRoomTimer(room);
      if (room.status === 'lost') room.settings.level = room.retryLevel;
      room.status = 'lobby';
      broadcast(room, {
        type: 'returned_to_lobby',
        byPlayer: ws.playerId,
        maxLevel: room.maxLevel,
        settings: room.settings,
      });
    }
  });

  ws.on('close', () => {
    const room = rooms.get(ws.roomCode);
    if (room) {
      ws.resumeTimer = setTimeout(() => {
        if (!ws.roomCode) return;
        leaveCurrentRoom(ws);
        broadcast(room, {type: 'peer_wait', waiting: false});
        broadcastPresence();
      }, 60000);
      broadcast(room, {type: 'peer_wait', waiting: true});
    }
    broadcastPresence();
  });
});

function leaveCurrentRoom(ws) {
  if (!ws.roomCode) return;
  const room = rooms.get(ws.roomCode);
  clearTimeout(ws.resumeTimer);
  const oldPlayerId = ws.playerId;
  ws.roomCode = null;
  ws.playerId = null;
  if (!room) return;

  if (oldPlayerId === 1 && room.hostWs === ws) {
    // If host leaves, promote guest or close room
    if (room.guestWs) {
      room.hostWs = room.guestWs;
      room.guestWs = null;
      room.hostWs.playerId = 1;
      stopRoomTimer(room);
      if (room.status === 'lost') room.settings.level = room.retryLevel;
      room.status = 'lobby';
      sendJSON(room.hostWs, {
        type: 'host_promoted',
        code: room.code,
        playerId: 1,
        maxLevel: room.maxLevel,
        hasGuest: false,
        settings: room.settings,
      });
    } else {
      stopRoomTimer(room);
      rooms.delete(room.code);
    }
  } else if (oldPlayerId === 2 && room.guestWs === ws) {
    room.guestWs = null;
    if (room.hostWs) {
      sendJSON(room.hostWs, {
        type: 'peer_left',
        code: room.code,
        hasGuest: false,
        settings: room.settings,
      });
    } else {
      stopRoomTimer(room);
      rooms.delete(room.code);
    }
  }
}

// Keep WebSocket connections alive across cloud proxies
const heartbeat = setInterval(() => {
  wss.clients.forEach((ws) => {
    if (!ws.isAlive) {
      ws.terminate();
      return;
    }
    ws.isAlive = false;
    ws.ping();
  });
}, 25000);

wss.on('close', () => clearInterval(heartbeat));

async function start() {
  try {
    db = connectDatabase();
  } catch {
    console.error('Check DATABASE_URL configuration.');
    process.exitCode = 1;
    clearInterval(heartbeat);
    return;
  }
  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Listening on port ${PORT}, waiting for game state`);
  });
  for (;;) {
    try {
      const state = await loadState(db);
      gameLocked = state.locked;
      lockMessage = state.message;
      totalVisits = state.visits;
      break;
    } catch (error) {
      console.error('Cannot load game state. Retrying in 10 seconds.', error.code || 'DB_ERROR');
      await new Promise(resolve => setTimeout(resolve, 10000));
    }
  }
  stateReady = true;
  console.log('Game state storage:', db ? 'PostgreSQL' : 'local memory');
}
void start();
