
  const {
    CHARACTERS,
    LEVELS,
    getLevelConfig,
    createBoard,
    findConnectionPath,
    findValidPair,
    countRemainingTiles,
    shuffleRemainingBoard,
    applyBoardShift,
    sound,
    online,
  } = window.PikachuApp;

const STORAGE_KEY = 'pikachu_2p_save_v1';
const CHAR_MAP = new Map(CHARACTERS.map((c) => [c.id, c]));

const DEFAULT_SAVE = {
  unlocked: { easy: 1, normal: 1, hard: 1, expert: 1 },
  stars: {}, // key: `${diff}_${level}` => 1..3
  bestScores: {}, // key: `${diff}_${level}` => number
  unlockAll: false,
  retries: {},
  artMode: 'official', // 'official' | 'svg'
  artModeMigratedV2: true,
  sfxEnabled: true,
};

function loadSave() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_SAVE);
    const parsed = JSON.parse(raw);
    const merged = {
      ...structuredClone(DEFAULT_SAVE),
      ...parsed,
      unlocked: { ...DEFAULT_SAVE.unlocked, ...(parsed.unlocked || {}) },
    };
    if (!parsed.artModeMigratedV2) {
      merged.artMode = 'official';
      merged.artModeMigratedV2 = true;
    }
    return merged;
  } catch {
    return structuredClone(DEFAULT_SAVE);
  }
}

function persistSave(save) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch {
    // Ignore storage quota errors
  }
}

export class Pikachu2PGame {
  constructor(views) {
    this.views = views;
    this.save = loadSave();
    sound.sfxEnabled = this.save.sfxEnabled;

    // Campaign / lobby settings
    this.playType = 'local'; // 'local' | 'online'
    this.mode = 'coop'; // 'coop' | 'versus'
    this.difficulty = 'normal';
    this.currentLevel = 1;
    this.mouseTarget = 'p1'; // 'p1' | 'p2' | 'alternate'
    this.alternateTurn = 1;

    // Active match state
    this.status = 'menu'; // 'menu' | 'playing' | 'paused' | 'won' | 'lost'
    this.config = null;
    this.board = [];
    this.rows = 0;
    this.cols = 0;
    this.timeLeft = 0;
    this.totalTime = 0;
    this.timerInterval = null;
    this.hintsLeft = 0;
    this.shufflesLeft = 0;
    this.hintPair = null;
    this.hintTimeout = null;
    this.moveCount = 0;
    this.lastShiftApplied = 'static';
    this.versusWins = { p1: 0, p2: 0 };

    this.players = {
      1: this.createPlayerState(1),
      2: this.createPlayerState(2),
    };

    // Cached DOM elements
    this.dom = {};
    this.activeBolts = [];
    this.animFrameId = null;

    this.init();
  }

  createPlayerState(id) {
    return {
      id,
      score: 0,
      pairs: 0,
      combo: 0,
      maxCombo: 0,
      lastMatchAt: 0,
      selected: null, // { r, c }
      cursor: { r: 1, c: 1 },
    };
  }

  init() {
    this.cacheDOM();
    this.bindEvents();
    this.bindOnlineEvents();
    this.renderLobby();

    this.showScreen('lobby');
    if (!online.seat) this.checkInviteQueryParam();
    if (online.canUseOnline()) {
      online.connect().catch(() => {});
    }
  }

  checkInviteQueryParam() {
    try {
      const params = new URLSearchParams(window.location.search);
      const roomCode = (params.get('room') || '').trim().toUpperCase();
      if (roomCode) {
        this.playType = 'online';
        this.dom.joinCodeInput.value = roomCode;
        this.renderLobby();
        this.joinOnlineRoom(roomCode);
      }
    } catch {
      // Ignore URL parse error
    }
  }

  cacheDOM() {
    const $ = (id) => document.getElementById(id);
    this.dom = {
      // Screens
      lobbyScreen: $('lobby-screen'),
      gameScreen: $('game-screen'),

      // Lobby controls
      playTypeButtons: document.querySelectorAll('[data-playtype]'),
      onlineRoomBox: $('online-room-box'),
      onlineStatusBanner: $('online-status-banner'),
      onlineJoinControls: $('online-join-controls'),
      createRoomBtn: $('create-room-btn'),
      joinCodeInput: $('join-code-input'),
      joinRoomBtn: $('join-room-btn'),
      onlineActiveRoom: $('online-active-room'),
      roomCodeText: $('room-code-text'),
      roomRoleBadge: $('room-role-badge'),
      roomPeerStatus: $('room-peer-status'),
      copyCodeBtn: $('copy-code-btn'),
      copyInviteBtn: $('copy-invite-btn'),
      leaveRoomBtn: $('leave-room-btn'),
      modeButtons: document.querySelectorAll('[data-mode]'),
      unlockAllBtn: $('unlock-all-btn'),
      openPokedexBtn: $('open-pokedex-btn'),
      livePresencePill: $('live-presence-pill'),
      startGameBtn: $('start-game-btn'),

      // Modals
      pokedexModal: $('pokedex-modal'),
      closePokedexBtn: $('close-pokedex-btn'),
      resultModal: $('result-modal'),
      pauseModal: $('pause-modal'),

      // Game HUD
      backLobbyBtn: $('back-lobby-btn'),
      hudLevelTitle: $('hud-level-title'),
      hudShiftBadge: $('hud-shift-badge'),
      hudDiffBadge: $('hud-diff-badge'),
      hudModeBadge: $('hud-mode-badge'),
      timerBar: $('timer-bar'),
      timerText: $('timer-text'),
      remainingPairsText: $('remaining-pairs'),

      // P1 & P2 HUD
      p1Score: $('p1-score'),
      p1Pairs: $('p1-pairs'),
      p1Combo: $('p1-combo'),
      p1SelectedLabel: $('p1-selected-label'),
      p2Score: $('p2-score'),
      p2Pairs: $('p2-pairs'),
      p2Combo: $('p2-combo'),
      p2SelectedLabel: $('p2-selected-label'),
      teamScore: $('team-score'),
      versusStanding: $('versus-standing'),

      // Action buttons
      hintBtn: $('hint-btn'),
      hintCount: $('hint-count'),
      shuffleBtn: $('shuffle-btn'),
      shuffleCount: $('shuffle-count'),
      pauseBtn: $('pause-btn'),
      hudRoomBadge: $('hud-room-badge'),
      sfxBtn: $('sfx-btn'),
      bgmBtn: $('bgm-btn'),
      mouseSwitchBar: $('mouse-switch-bar'),
      mouseModeBtns: document.querySelectorAll('[data-mouse-target]'),
      onlineEmoteBar: $('online-emote-bar'),
      emoteBtns: document.querySelectorAll('[data-emote]'),

      // Board
      boardStage: $('board-stage'),
      boardGrid: $('board-grid'),
      lightningCanvas: $('lightning-canvas'),
      toastBanner: $('toast-banner'),
      floatingLayer: $('floating-layer'),

      // Pause modal buttons
      resumeBtn: $('resume-btn'),
      restartFromPauseBtn: $('restart-pause-btn'),
      quitFromPauseBtn: $('quit-pause-btn'),

      // Result modal elements
      resultTitle: $('result-title'),
      resultSubtitle: $('result-subtitle'),
      resultStars: $('result-stars'),
      resultStats: $('result-stats'),
      resultNextBtn: $('result-next-btn'),
      resultRetryBtn: $('result-retry-btn'),
      resultLobbyBtn: $('result-lobby-btn'),
      lockOverlay: $('lock-overlay'),
      lockOverlayMsg: $('lock-overlay-msg'),
    };
  }

  isOnlineActive() {
    return this.playType === 'online' && !!online.roomCode;
  }

  isOnlineGuest() {
    return this.isOnlineActive() && online.myPlayerId === 2;
  }

  bindEvents() {
    // Play type selector (local vs online)
    this.dom.playTypeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextType = btn.dataset.playtype;
        if (nextType === 'local' && online.roomCode) {
          online.send('leave_room').catch(() => {});
          // Stay connected to receive global lock changes while playing locally.
        }
        this.playType = nextType;
        this.renderLobby();
      });
    });

    // Online Room actions
    this.dom.createRoomBtn.addEventListener('click', async () => {
      try {
        await online.send('create_room', {
          settings: {
            mode: this.mode,
            difficulty: this.difficulty,
            level: this.currentLevel,
          },
        });
      } catch {
        // Status banner displays connection error
      }
    });

    this.dom.joinRoomBtn.addEventListener('click', () => {
      const code = this.dom.joinCodeInput.value.trim().toUpperCase();
      if (!code) {
        this.setOnlineBanner('Hãy nhập mã phòng 6 ký tự từ bạn của bạn.', true);
        return;
      }
      this.joinOnlineRoom(code);
    });

    this.dom.joinCodeInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        this.dom.joinRoomBtn.click();
      }
    });

    this.dom.copyCodeBtn.addEventListener('click', async () => {
      if (!online.roomCode) return;
      try {
        await navigator.clipboard.writeText(online.roomCode);
        this.dom.copyCodeBtn.textContent = '✅ Đã Copy Mã!';
        setTimeout(() => {
          this.dom.copyCodeBtn.textContent = '📋 Copy Mã Phòng';
        }, 2000);
      } catch {
        prompt('Copy mã phòng này gửi cho bạn của bạn:', online.roomCode);
      }
    });

    this.dom.copyInviteBtn.addEventListener('click', async () => {
      if (!online.roomCode) return;
      const url = `${location.origin}${location.pathname}?room=${online.roomCode}`;
      try {
        await navigator.clipboard.writeText(url);
        this.dom.copyInviteBtn.textContent = '✅ Đã Copy Link!';
        setTimeout(() => {
          this.dom.copyInviteBtn.textContent = '🔗 Copy Link Mời';
        }, 2000);
      } catch {
        prompt('Copy link này gửi cho bạn của bạn:', url);
      }
    });

    this.dom.leaveRoomBtn.addEventListener('click', () => {
      online.send('leave_room').catch(() => {});
      this.renderLobby();
    });

    // Mode selector
    this.dom.modeButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (this.isOnlineGuest()) return;
        this.mode = btn.dataset.mode;
        this.dom.modeButtons.forEach((b) =>
          b.classList.toggle('active', b.dataset.mode === this.mode)
        );
        this.syncOnlineLobbySettings();
      });
    });

    // Unlock all toggle
    this.dom.unlockAllBtn.addEventListener('click', () => {
      this.save.unlockAll = !this.save.unlockAll;
      persistSave(this.save);
      this.renderLevelGrid();
    });

    // Pokédex modal
    this.dom.openPokedexBtn.addEventListener('click', () => {
      this.dom.pokedexModal.classList.remove('hidden');
    });
    this.dom.closePokedexBtn.addEventListener('click', () => {
      this.dom.pokedexModal.classList.add('hidden');
    });
    this.dom.pokedexModal.addEventListener('click', (e) => {
      if (e.target === this.dom.pokedexModal) {
        this.dom.pokedexModal.classList.add('hidden');
      }
    });

    // Start game
    this.dom.startGameBtn.addEventListener('click', () => {
      if (this.playType === 'online') {
        if (!online.roomCode) {
          this.setOnlineBanner('Hãy Tạo Phòng hoặc Vào Phòng trước khi bắt đầu!', true);
          return;
        }
        if (online.myPlayerId !== 1) return;
        online.send('start_level', {
          level: this.currentLevel,
          difficulty: this.difficulty,
          mode: this.mode,
        });
        return;
      }
      this.startLevel(this.currentLevel, this.difficulty);
    });

    // HUD buttons
    this.dom.backLobbyBtn.addEventListener('click', () => this.quitToLobby());
    this.dom.hintBtn.addEventListener('click', () => this.useHint());
    this.dom.shuffleBtn.addEventListener('click', () => this.useManualShuffle());
    this.dom.pauseBtn.addEventListener('click', () => this.togglePause());
    this.dom.sfxBtn.addEventListener('click', () => {
      this.save.sfxEnabled = !this.save.sfxEnabled;
      sound.sfxEnabled = this.save.sfxEnabled;
      persistSave(this.save);
      this.updateAudioButtons();
    });
    this.dom.bgmBtn.addEventListener('click', () => {
      sound.toggleBGM();
      this.updateAudioButtons();
    });

    this.dom.mouseModeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        this.mouseTarget = btn.dataset.mouseTarget;
        this.dom.mouseModeBtns.forEach((b) =>
          b.classList.toggle('active', b.dataset.mouseTarget === this.mouseTarget)
        );
      });
    });

    this.dom.emoteBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!this.isOnlineActive()) return;
        online.send('emote', { text: btn.dataset.emote });
      });
    });

    // Pause modal
    this.dom.resumeBtn.addEventListener('click', () => this.togglePause(false));
    this.dom.restartFromPauseBtn.addEventListener('click', () => {
      this.dom.pauseModal.classList.add('hidden');
      if (this.isOnlineActive()) {
        online.send('start_level', {
          level: this.currentLevel,
          difficulty: this.difficulty,
          mode: this.mode,
        });
      } else {
        this.startLevel(this.currentLevel, this.difficulty);
      }
    });
    this.dom.quitFromPauseBtn.addEventListener('click', () => this.quitToLobby());

    // Result modal
    this.dom.resultNextBtn.addEventListener('click', () => {
      if (!this.isOnlineActive()) this.dom.resultModal.classList.add('hidden');
      const nextLvl = Math.min(LEVELS.length, this.currentLevel + 1);
      if (this.isOnlineActive()) {
        online.send('start_level', {
          level: nextLvl,
          difficulty: this.difficulty,
          mode: this.mode,
        });
      } else {
        this.startLevel(nextLvl, this.difficulty);
      }
    });
    this.dom.resultRetryBtn.addEventListener('click', () => {
      if (!this.isOnlineActive()) this.dom.resultModal.classList.add('hidden');
      if (this.isOnlineActive()) {
        online.send('start_level', {
          level: this.currentLevel,
          difficulty: this.difficulty,
          mode: this.mode,
        });
      } else {
        this.startLevel(this.currentLevel, this.difficulty);
      }
    });
    this.dom.resultLobbyBtn.addEventListener('click', () => {
      this.dom.resultModal.classList.add('hidden');
      this.quitToLobby();
    });

    // Global keyboard controls for 2 players
    window.addEventListener('keydown', (e) => this.handleKeyDown(e));
    document.getElementById('stop-wait').onclick = () => online.send('leave_room');
    const focus = document.getElementById('focus-btn');
    focus.onclick = () => {
      const active = this.dom.gameScreen.classList.toggle('focus');
      focus.setAttribute('aria-pressed', String(active));
      this.layout();
    };
    const full = document.getElementById('full-btn');
    full.onclick = async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await document.documentElement.requestFullscreen();
      } catch {
        if (!this.dom.gameScreen.classList.contains('focus')) focus.click();
        this.showToast('Đã bật tập trung. Trình duyệt không hỗ trợ toàn màn hình.');
      }
    };
    document.addEventListener('fullscreenchange', () => {
      full.textContent = document.fullscreenElement ? '⊡' : '⛶';
      this.layout();
    });
    window.addEventListener('resize', this.layout);
    new ResizeObserver(this.layout).observe(this.dom.boardStage);
    this.bindSwipe();
  }

  layout = () => {
    if (this.dom.gameScreen.classList.contains('hidden') || !this.config) return;
    this.computeTileSize();
    this.syncCanvasSize();
  };

  bindSwipe() {
    const grid = this.dom.boardGrid;
    let start, suppressClick = false;
    grid.addEventListener('pointerdown', e => {
      suppressClick = false;
      start = null;
      if (!e.isPrimary || e.pointerType === 'mouse') return;
      const tile = e.target.closest('.tile-btn');
      if (tile) start = { tile, id: e.pointerId, x: e.clientX, y: e.clientY };
    });
    grid.addEventListener('pointercancel', () => { start = null; });
    grid.addEventListener('pointerup', e => {
      if (!start || e.pointerId !== start.id) return;
      const {tile, x, y} = start;
      start = null;
      if (Math.hypot(e.clientX - x, e.clientY - y) < 10) return;
      const end = document.elementFromPoint(e.clientX, e.clientY)?.closest('.tile-btn');
      if (end === tile) return;
      suppressClick = true;
      if (!end || !grid.contains(tile) || !grid.contains(end)) return;
      const player = this.players[this.isOnlineActive() ? online.myPlayerId : this.resolveMousePlayer()];
      const r = Number(tile.dataset.r), c = Number(tile.dataset.c);
      if (player.selected && (player.selected.r !== r || player.selected.c !== c)) return;
      if (!player.selected) this.selectCell(r, c);
      this.selectCell(Number(end.dataset.r), Number(end.dataset.c));
    });
    grid.addEventListener('click', e => {
      if (suppressClick) e.stopPropagation();
      suppressClick = false;
    }, true);
  }

  showScreen(screenName) {
    this.dom.lobbyScreen.classList.toggle('hidden', screenName !== 'lobby');
    if (screenName === 'game') window.scrollTo(0, 0);
    else if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    this.dom.gameScreen.classList.toggle('hidden', screenName !== 'game');
  }

  bindOnlineEvents() {
    const showLock = (locked, title, message) => {
      const overlay = this.dom.lockOverlay;
      overlay.classList.toggle('hidden', !locked);
      for (const child of overlay.parentElement.children) {
        if (child !== overlay) child.inert = locked;
      }
      if (locked) {
        overlay.querySelector('h2').textContent = title;
        this.dom.lockOverlayMsg.textContent = message;
        this.stopTimer();
      } else if (this.status === 'playing' && !this.isOnlineActive()) {
        this.startTimer();
      }
    };
    const waiting = () => showLock(true, 'Đang kết nối máy chủ', 'Đang kiểm tra trạng thái trò chơi…');
    waiting();
    online.onStatus((state, message) => {
      if (state === 'disconnected') {
        this.setPeerWaiting(false);
        waiting();
        clearTimeout(this.reconnectTimer);
        this.reconnectTimer = setTimeout(() => online.connect().catch(() => {}), 3000);
      }
      if (message) {
        this.setOnlineBanner(
          message,
          state === 'error' || state === 'unavailable' || state === 'disconnected'
        );
      }
      if (state === 'disconnected' && this.playType === 'online') {
        if (this.status !== 'menu') {
          this.stopTimer();
          this.status = 'menu';
          this.dom.pauseModal.classList.add('hidden');
          this.dom.resultModal.classList.add('hidden');
          this.showScreen('lobby');
        }
        this.renderLobby();
      }
    });

    online.onMessage((msg) => {
      if (msg.type === 'lock_state') {
        showLock(msg.locked, 'Trò Chơi Đang Tạm Khóa', msg.message);
        return;
      }

      if (msg.type === 'peer_wait') {
        this.setPeerWaiting(msg.waiting);
        return;
      }
      if (msg.type === 'resume_failed') {
        this.playType = 'online';
        this.setOnlineBanner('Không thể khôi phục chỗ chơi. Hãy vào lại phòng hoặc tạo phòng mới.', true);
        this.renderLobby();
        return;
      }
      if (['room_kicked', 'room_left', 'host_promoted'].includes(msg.type)) this.setPeerWaiting(false);
      if (msg.type === 'host_promoted') {
        this.status = 'menu';
        this.dom.pauseModal.classList.add('hidden');
        this.dom.resultModal.classList.add('hidden');
        this.showScreen('lobby');
      }
      if (msg.type === 'room_kicked') {
        this.stopTimer();
        this.clearHint();
        online.roomCode = null;
        online.myPlayerId = null;
        online.hasGuest = false;
        this.status = 'menu';
        this.dom.pauseModal.classList.add('hidden');
        this.dom.resultModal.classList.add('hidden');
        this.showScreen('lobby');
        this.setOnlineBanner(msg.message || 'Phòng đã bị đóng bởi quản trị viên.', true);
        this.renderLobby();
        return;
      }

      if (msg.type === 'presence_update') {
        if (this.dom.livePresencePill) {
          this.dom.livePresencePill.classList.remove('hidden');
          this.dom.livePresencePill.textContent = `🟢 Đang online: ${msg.onlineCount} người • ${msg.activeRooms} phòng`;
        }
        return;
      }

      if (msg.type === 'room_error') {
        this.setOnlineBanner(msg.message, true);
        return;
      }

      if (msg.type === 'room_joined' || msg.type === 'host_promoted') {
        this.roomMax = msg.maxLevel;
        this.playType = 'online';
        if (msg.settings) {
          this.mode = msg.settings.mode;
          this.difficulty = msg.settings.difficulty;
          this.currentLevel = msg.settings.level;
        }
        this.setOnlineBanner(
          msg.playerId === 1
            ? `Đã tạo/làm chủ phòng ${msg.code}. Hãy gửi link hoặc mã phòng cho bạn của bạn!`
            : `Đã vào phòng ${msg.code} thành công! Chờ chủ phòng bấm Bắt Đầu.`,
          false
        );
        this.renderLobby();
        return;
      }

      if (msg.type === 'room_updated') {
        if (msg.settings) {
          this.mode = msg.settings.mode;
          this.difficulty = msg.settings.difficulty;
          this.currentLevel = msg.settings.level;
        }
        this.renderLobby();
        return;
      }

      if (msg.type === 'peer_left') {
        this.setOnlineBanner('Người chơi 2 đã rời phòng. Bạn có thể chờ người khác vào.', true);
        if (this.status === 'playing' || this.status === 'paused') {
          this.showToast('⚠️ Bạn chơi đã rời phòng!', 3000);
        }
        this.renderLobby();
        return;
      }

      if (msg.type === 'room_left') {
        this.status = 'menu';
        this.dom.pauseModal.classList.add('hidden');
        this.dom.resultModal.classList.add('hidden');
        this.showScreen('lobby');
        this.renderLobby();
        return;
      }

      if (msg.type === 'game_started') {
        this.applyOnlineGameStart(msg);
        return;
      }

      if (msg.type === 'timer_sync') {
        this.timeLeft = msg.timeLeft;
        this.updateTimerUI();
        if (this.timeLeft <= 10 && this.timeLeft > 0) {
          sound.playTick();
        }
        return;
      }

      if (msg.type === 'remote_cursor') {
        const p = this.players[msg.playerId];
        if (p) {
          p.cursor = { r: msg.r, c: msg.c };
          this.refreshTileHighlights();
        }
        return;
      }

      if (msg.type === 'selection_update') {
        const p = this.players[msg.playerId];
        if (p) {
          p.selected = msg.selected;
          if (msg.cursor) p.cursor = msg.cursor;
          if (msg.action === 'deselect') sound.playDeselect();
          else sound.playSelect(msg.playerId);
          this.refreshTileHighlights();
          this.updateHUD();
        }
        return;
      }

      if (msg.type === 'match_fail') {
        if (msg.players) this.players = msg.players;
        if (msg.playerId === online.myPlayerId) sound.playError();
        this.flashMismatch(msg.a.r, msg.a.c, msg.b.r, msg.b.c);
        this.refreshTileHighlights();
        this.updateHUD();
        return;
      }

      if (msg.type === 'match_ok') {
        this.spawnLightningBolt(msg.path, msg.playerId);
        this.spawnFloatingText(
          msg.b.r,
          msg.b.c,
          `+${msg.earned}${msg.combo > 1 ? ` ⚡x${msg.combo}` : ''}`,
          msg.playerId
        );
        sound.playMatch(msg.combo);
        this.board = msg.board;
        this.players = msg.players;
        this.timeLeft = msg.timeLeft;
        this.clearHint();
        if (msg.autoShuffled) {
          sound.playShuffle();
          this.showToast('⚡ Hết nước đi! Pikachu tự động đảo lại bàn cờ!', 2400);
        }
        this.renderBoard();
        this.updateHUD();
        return;
      }

      if (msg.type === 'hint_shown') {
        this.hintsLeft = msg.hintsLeft;
        this.hintPair = msg.pair;
        sound.playHint();
        this.refreshTileHighlights();
        this.updateHUD();
        if (this.hintTimeout) clearTimeout(this.hintTimeout);
        this.hintTimeout = window.setTimeout(() => {
          this.clearHint();
          this.refreshTileHighlights();
        }, 2800);
        return;
      }

      if (msg.type === 'board_shuffled') {
        this.board = msg.board;
        this.shufflesLeft = msg.shufflesLeft;
        this.players[1].selected = null;
        this.players[2].selected = null;
        this.clearHint();
        sound.playShuffle();
        this.showToast(`🔀 P${msg.byPlayer} đã đảo lại bàn cờ!`, 1800);
        this.renderBoard();
        this.updateHUD();
        return;
      }

      if (msg.type === 'pause_changed') {
        this.status = msg.paused ? 'paused' : 'playing';
        this.dom.pauseModal.classList.toggle('hidden', !msg.paused);
        return;
      }

      if (msg.type === 'emote') {
        this.showToast(`💬 P${msg.playerId}: ${msg.text}`, 2200);
        return;
      }

      if (msg.type === 'level_clear') {
        this.versusWins = msg.versusWins;
        this.players = msg.players;
        this.timeLeft = msg.timeLeft;
        this.showLevelClearModal(msg.stars, msg.timeBonus, msg.winner);
        return;
      }

      if (msg.type === 'game_over') {
        this.players = msg.players;
        this.showGameOverModal(msg.remainingPairs, msg.reset);
        return;
      }

      if (msg.type === 'returned_to_lobby') {
        this.roomMax = msg.maxLevel;
        if (msg.settings) {
          this.mode = msg.settings.mode;
          this.difficulty = msg.settings.difficulty;
          this.currentLevel = msg.settings.level;
        }
        this.stopTimer();
        this.clearHint();
        this.status = 'menu';
        this.dom.pauseModal.classList.add('hidden');
        this.dom.resultModal.classList.add('hidden');
        this.showScreen('lobby');
        this.renderLobby();
      }
    });
  }

  setOnlineBanner(text, isError = false) {
    if (!this.dom.onlineStatusBanner) return;
    this.dom.onlineStatusBanner.textContent = text;
    this.dom.onlineStatusBanner.classList.toggle('error', isError);
  }

  setPeerWaiting(waiting) {
    this.peerWaiting = waiting;
    document.getElementById('peer-wait').classList.toggle('hidden', !waiting);
  }

  async joinOnlineRoom(code) {
    try {
      await online.send('join_room', { code });
    } catch {
      // Status banner already reports error
    }
  }

  syncOnlineLobbySettings() {
    if (this.playType === 'online' && online.roomCode && online.myPlayerId === 1) {
      online.send('update_settings', {
        settings: {
          mode: this.mode,
          difficulty: this.difficulty,
          level: this.currentLevel,
        },
      });
    }
  }

  applyOnlineGameStart(msg) {
    this.stopTimer();
    this.clearHint();
    this.mode = msg.settings.mode;
    this.difficulty = msg.settings.difficulty;
    this.currentLevel = msg.settings.level;
    this.config = getLevelConfig(this.currentLevel, this.difficulty);
    this.rows = msg.rows;
    this.cols = msg.cols;
    this.board = msg.board;
    this.totalTime = msg.totalTime;
    this.timeLeft = msg.timeLeft;
    this.hintsLeft = msg.hintsLeft;
    this.shufflesLeft = msg.shufflesLeft;
    this.players = msg.players;
    this.versusWins = msg.versusWins || { p1: 0, p2: 0 };
    this.lastChance = !!msg.lastChance;
    this.status = msg.paused ? 'paused' : 'playing';

    this.dom.pauseModal.classList.toggle('hidden', !msg.paused);
    this.dom.resultModal.classList.add('hidden');
    this.showScreen('game');

    this.updateHUD();
    this.updateAudioButtons();
    this.renderBoard();
    requestAnimationFrame(() => this.syncCanvasSize());
    this.showToast(
      `🌐 Phòng ${online.roomCode} • Bạn là P${online.myPlayerId}! ${this.config.name}`,
      3600
    );
  }

  renderLobby() {
    // Play type toggle & Online room panel
    this.dom.playTypeButtons.forEach((b) =>
      b.classList.toggle('active', b.dataset.playtype === this.playType)
    );
    const isOnlineTab = this.playType === 'online';
    this.dom.onlineRoomBox.classList.toggle('hidden', !isOnlineTab);
    if (isOnlineTab) {
      const inRoom = !!online.roomCode;
      this.dom.onlineJoinControls.classList.toggle('hidden', inRoom);
      this.dom.onlineActiveRoom.classList.toggle('hidden', !inRoom);
      if (inRoom) {
        this.dom.roomCodeText.textContent = online.roomCode;
        this.dom.roomRoleBadge.textContent =
          online.myPlayerId === 1 ? 'Bạn là P1 (Chủ phòng)' : 'Bạn là P2 (Khách)';
        this.dom.roomPeerStatus.textContent = online.hasGuest
          ? '✅ Đã đủ 2 người chơi! Sẵn sàng xuất phát!'
          : '⏳ Đang chờ người chơi 2 vào phòng...';
        this.dom.roomPeerStatus.classList.toggle('ready', online.hasGuest);
      } else if (!online.canUseOnline()) {
        this.setOnlineBanner(
          'Bạn đang mở file trực tiếp (file://). Để chơi Online qua mạng, hãy chạy server (node server.js) hoặc mở qua link server đã đưa lên mạng.',
          true
        );
      }
    }

    const guestLock = this.isOnlineGuest();

    // Mode buttons
    this.dom.modeButtons.forEach((b) => {
      b.classList.toggle('active', b.dataset.mode === this.mode);
      b.disabled = guestLock;
    });

    this.views.difficulty(this.difficulty, guestLock, (id) => {
      this.difficulty = id;
      if (!this.save.unlockAll) {
        this.currentLevel = Math.min(this.currentLevel, this.save.unlocked[id] || 1);
      }
      this.syncOnlineLobbySettings();
      this.renderLobby();
    });
    this.renderLevelGrid();
  }

  renderLevelGrid() {
    const maxUnlocked = this.save.unlocked[this.difficulty] || 1;
    this.dom.unlockAllBtn.classList.toggle('hidden', this.isOnlineActive());
    this.dom.unlockAllBtn.textContent = this.save.unlockAll
      ? `🔓 Đang mở tự do ${LEVELS.length} màn`
      : '🔒 Chế độ vượt từng màn (Bấm để mở hết)';

    this.views.level({
      difficulty: this.difficulty, current: this.currentLevel,
      max: this.isOnlineActive() ? (this.roomMax || Infinity) : this.save.unlockAll ? Infinity : maxUnlocked,
      guest: this.isOnlineGuest(), stars: this.save.stars,
      select: (level) => {
        this.currentLevel = level;
        this.syncOnlineLobbySettings();
        this.renderLevelGrid();
      }
    });

    const selectedCfg = getLevelConfig(this.currentLevel, this.difficulty);
    if (this.isOnlineGuest()) {
      this.dom.startGameBtn.disabled = true;
      this.dom.startGameBtn.textContent = `⏳ Chờ Chủ Phòng (P1) Bắt Đầu Ải ${selectedCfg.level}: ${selectedCfg.name}`;
    } else if (this.playType === 'online' && !online.roomCode) {
      this.dom.startGameBtn.disabled = false;
      this.dom.startGameBtn.textContent = `🌐 Hãy Tạo Phòng Hoặc Vào Phòng Trước`;
    } else {
      this.dom.startGameBtn.disabled = false;
      this.dom.startGameBtn.textContent = `⚡ Bắt Đầu Ải ${selectedCfg.level}: ${selectedCfg.name} (${selectedCfg.difficulty.name})`;
    }
  }

  attemptKey() {
    return [this.difficulty, this.mode, this.currentLevel].join(':');
  }

  startLevel(levelNum, difficultyKey) {
    this.stopTimer();
    this.clearHint();

    this.currentLevel = levelNum;
    this.difficulty = difficultyKey;
    this.lastChance = !!this.save.retries[this.attemptKey()];
    this.config = getLevelConfig(levelNum, difficultyKey);
    this.rows = this.config.rows;
    this.cols = this.config.cols;
    this.totalTime = this.config.totalTime;
    this.timeLeft = this.config.totalTime;
    this.hintsLeft = this.config.difficulty.hints;
    this.shufflesLeft = this.config.difficulty.shuffles;
    this.moveCount = 0;
    this.lastShiftApplied = this.config.shift;
    this.status = 'playing';

    this.players = {
      1: this.createPlayerState(1),
      2: this.createPlayerState(2),
    };
    this.players[1].cursor = { r: 1, c: 1 };
    this.players[2].cursor = { r: this.rows, c: this.cols };

    this.board = createBoard(this.rows, this.cols, this.config.uniqueTypes, CHARACTERS);

    this.dom.pauseModal.classList.add('hidden');
    this.dom.resultModal.classList.add('hidden');
    this.showScreen('game');

    this.updateHUD();
    this.updateAudioButtons();
    this.renderBoard();

    requestAnimationFrame(() => this.syncCanvasSize());
    this.showToast(`Ải ${this.config.level}: ${this.config.name} — ${this.config.story}`, 4200);

    this.startTimer();
  }

  quitToLobby() {
    if (this.isOnlineActive()) {
      online.send('quit_to_lobby').catch(() => {});
      return; // returned_to_lobby carries the authoritative campaign limit.
    }
    this.stopTimer();
    this.clearHint();
    this.status = 'menu';
    this.dom.pauseModal.classList.add('hidden');
    this.dom.resultModal.classList.add('hidden');
    this.showScreen('lobby');
    this.renderLobby();
  }

  startTimer() {
    this.stopTimer();
    this.timerInterval = window.setInterval(() => {
      if (this.status !== 'playing') return;
      this.timeLeft = Math.max(0, this.timeLeft - 1);
      this.updateTimerUI();
      if (this.timeLeft <= 10 && this.timeLeft > 0) {
        sound.playTick();
      }
      if (this.timeLeft <= 0) {
        this.handleGameOver();
      }
    }, 1000);
  }

  stopTimer() {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  togglePause(forceState) {
    if (this.status !== 'playing' && this.status !== 'paused') return;
    const willPause = forceState !== undefined ? forceState : this.status === 'playing';
    if (this.isOnlineActive()) {
      online.send('toggle_pause', { paused: willPause });
      return;
    }
    this.status = willPause ? 'paused' : 'playing';
    this.dom.pauseModal.classList.toggle('hidden', !willPause);
  }

  updateAudioButtons() {
    this.dom.sfxBtn.setAttribute('aria-pressed', String(this.save.sfxEnabled));
    this.dom.bgmBtn.setAttribute('aria-pressed', String(sound.bgmEnabled));
    this.dom.sfxBtn.textContent = this.save.sfxEnabled ? '🔊 Âm hiệu: Bật' : '🔇 Âm hiệu: Tắt';
    this.dom.bgmBtn.textContent = sound.bgmEnabled ? '🎵 Nhạc nền: Bật' : '🎵 Nhạc nền: Tắt';
  }

  updateTimerUI() {
    const mins = Math.floor(this.timeLeft / 60);
    const secs = this.timeLeft % 60;
    this.dom.timerText.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;
    const pct = Math.max(0, (this.timeLeft / this.totalTime) * 100);
    this.dom.timerBar.style.width = `${pct}%`;
    this.dom.timerBar.classList.toggle('danger', pct <= 22);
    this.dom.timerBar.classList.toggle('warning', pct > 22 && pct <= 45);
  }

  updateHUD() {
    document.getElementById('attempt').textContent = this.lastChance ? 'Lượt cuối' : 'Lượt 1/2';
    document.getElementById('mobile-level').textContent = 'Ải ' + this.config.level;
    this.dom.hudLevelTitle.textContent = `Ải ${this.config.level}/${LEVELS.length}: ${this.config.name}`;
    this.dom.hudShiftBadge.textContent = `Luật: ${this.config.shiftLabel}`;
    this.dom.hudDiffBadge.textContent = this.config.difficulty.name;
    this.dom.hudDiffBadge.style.background = this.config.difficulty.badgeColor;
    this.dom.hudModeBadge.textContent =
      this.mode === 'coop' ? '🤝 Co-op Vượt Ải' : '⚔️ 2P Đua Điểm';

    const remainingTiles = countRemainingTiles(this.board, this.rows, this.cols);
    this.dom.remainingPairsText.textContent = `${remainingTiles / 2} cặp còn lại`;

    // P1 & P2 cards
    const p1 = this.players[1];
    const p2 = this.players[2];
    this.dom.p1Score.textContent = p1.score.toLocaleString('vi-VN');
    this.dom.p1Pairs.textContent = `${p1.pairs} cặp`;
    this.dom.p1Combo.textContent = p1.combo > 1 ? `⚡ Combo x${p1.combo}` : 'Sẵn sàng';
    this.dom.p1SelectedLabel.textContent = p1.selected
      ? CHAR_MAP.get(this.board[p1.selected.r]?.[p1.selected.c])?.name || 'Đã chọn'
      : 'Chưa chọn';

    this.dom.p2Score.textContent = p2.score.toLocaleString('vi-VN');
    this.dom.p2Pairs.textContent = `${p2.pairs} cặp`;
    this.dom.p2Combo.textContent = p2.combo > 1 ? `⚡ Combo x${p2.combo}` : 'Sẵn sàng';
    this.dom.p2SelectedLabel.textContent = p2.selected
      ? CHAR_MAP.get(this.board[p2.selected.r]?.[p2.selected.c])?.name || 'Đã chọn'
      : 'Chưa chọn';

    this.dom.teamScore.textContent = (p1.score + p2.score).toLocaleString('vi-VN');
    if (this.mode === 'versus') {
      this.dom.versusStanding.classList.remove('hidden');
      this.dom.versusStanding.textContent = `Tỉ số màn: P1 (${this.versusWins.p1}) - (${this.versusWins.p2}) P2`;
    } else {
      this.dom.versusStanding.classList.add('hidden');
    }

    this.dom.hintCount.textContent = this.hintsLeft;
    this.dom.hintBtn.disabled = this.hintsLeft <= 0;
    this.dom.shuffleCount.textContent = this.shufflesLeft;
    this.dom.shuffleBtn.disabled = this.shufflesLeft <= 0;

    const isOnline = this.isOnlineActive();
    this.dom.restartFromPauseBtn.classList.toggle('hidden', this.isOnlineGuest());
    this.dom.hudRoomBadge.classList.toggle('hidden', !isOnline);
    if (isOnline) {
      this.dom.hudRoomBadge.textContent = `🌐 Phòng: ${online.roomCode} (Bạn là P${online.myPlayerId})`;
    }
    this.dom.mouseSwitchBar.classList.toggle('hidden', isOnline);
    this.dom.onlineEmoteBar.classList.toggle('hidden', !isOnline);

    this.updateTimerUI();
  }

  /**
   * Renders the padded grid: (rows + 2) x (cols + 2) where border ring cells are transparent placeholders
   * so lightning bolts along the outer edge align with exact grid coordinates.
   */
  renderBoard() {
    this.computeTileSize();
    this.refreshTileHighlights();
    requestAnimationFrame(() => this.syncCanvasSize());
  }

  computeTileSize() {
    const { boardStage: stage, boardGrid: grid, gameScreen } = this.dom;
    const compact = matchMedia('(max-width: 960px), (max-height: 540px)').matches ||
      gameScreen.classList.contains('focus');
    gameScreen.classList.toggle('compact', compact);
    // CSS column flow transposes the display only. Board indices and network coordinates stay canonical.
    const width = stage.clientWidth - (compact ? 6 : 20);
    const height = compact ? stage.clientHeight - 6 : Math.max(320, innerHeight - stage.getBoundingClientRect().top - 40);
    const gap = compact ? 2 : 3;
    const rim = compact ? 6 : 12;
    const fit = (space, count) => (space - rim * 2 - (count + 1) * gap) / count;
    const normal = Math.min(fit(width, this.cols), fit(height, this.rows));
    const rotated = Math.min(fit(width, this.rows), fit(height, this.cols));
    this.transposed = compact && rotated > normal;
    const size = Math.max(1, Math.min(72, Math.floor(this.transposed ? rotated : normal)));
    const tracks = n => rim + 'px repeat(' + n + ', var(--tile-size)) ' + rim + 'px';
    grid.style.gridAutoFlow = this.transposed ? 'column' : 'row';
    grid.style.gridTemplateColumns = tracks(this.transposed ? this.rows : this.cols);
    grid.style.gridTemplateRows = tracks(this.transposed ? this.cols : this.rows);
    grid.style.gap = gap + 'px';
    grid.style.setProperty('--tile-size', size + 'px');
    grid.classList.toggle('compact-tiles', size <= 38);
    const shifts = {down:'right', up:'left', left:'up', right:'down',
      convergeX:'convergeY', convergeY:'convergeX', divergeX:'divergeY', divergeY:'divergeX'};
    const mapped = this.transposed ? shifts[this.config.shift] : null;
    const rule = window.PikachuApp.SHIFT_LABELS[mapped] || this.config.shiftLabel;
    this.dom.hudShiftBadge.textContent = 'Luật: ' + rule;
    document.getElementById('pause-info').textContent = [
      'Ải ' + this.config.level + ' • ' + this.config.name, rule,
      this.config.difficulty.name, this.isOnlineActive() ? 'Phòng ' + online.roomCode + ' • P' + online.myPlayerId : ''
    ].filter(Boolean).join(' · ');
  }

  resolveMousePlayer() {
    if (this.mouseTarget === 'p1') return 1;
    if (this.mouseTarget === 'p2') return 2;
    // 'alternate' mode: if P1 has a selection pending, let P1 finish it; otherwise alternate
    if (this.players[1].selected && !this.players[2].selected) return 1;
    if (this.players[2].selected && !this.players[1].selected) return 2;
    return this.alternateTurn;
  }

  refreshTileHighlights() {
    if (!this.board.length) return;
    this.views.board(this.board, this.players, this.hintPair, this.selectCell);
  }

  selectCell = (r, c) => {
          if (this.peerWaiting || this.status !== 'playing') return;
          if (this.isOnlineActive()) {
            const myId = online.myPlayerId;
            this.players[myId].cursor = { r, c };
            online.send('select_tile', { r, c });
            return;
          }
          const targetPlayer = this.resolveMousePlayer();
          this.players[targetPlayer].cursor = { r, c };
          this.handleTileSelect(targetPlayer, r, c);
  };

  handleKeyDown(e) {
    if (this.peerWaiting) return;
    if (this.dom.lockOverlay && !this.dom.lockOverlay.classList.contains('hidden')) return;
    if (this.status !== 'playing' && this.status !== 'paused') return;

    if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
      e.preventDefault();
      this.togglePause();
      return;
    }

    if (this.status !== 'playing') return;

    const key = e.key;
    const lower = key.toLowerCase();

    if (this.isOnlineActive()) {
      const myId = online.myPlayerId;
      if (lower === 'w' || key === 'ArrowUp') {
        e.preventDefault();
        this.moveCursor(myId, -1, 0);
      } else if (lower === 's' || key === 'ArrowDown') {
        e.preventDefault();
        this.moveCursor(myId, 1, 0);
      } else if (lower === 'a' || key === 'ArrowLeft') {
        e.preventDefault();
        this.moveCursor(myId, 0, -1);
      } else if (lower === 'd' || key === 'ArrowRight') {
        e.preventDefault();
        this.moveCursor(myId, 0, 1);
      } else if (
        key === ' ' ||
        lower === 'f' ||
        key === 'Enter' ||
        key === '/' ||
        e.code === 'Numpad0' ||
        e.code === 'ShiftRight'
      ) {
        e.preventDefault();
        const { r, c } = this.players[myId].cursor;
        online.send('select_tile', { r, c });
      } else if (lower === 'h') {
        e.preventDefault();
        this.useHint();
      } else if (lower === 'r') {
        e.preventDefault();
        this.useManualShuffle();
      }
      return;
    }

    // Player 1: WASD + Space / F
    if (lower === 'w') {
      e.preventDefault();
      this.moveCursor(1, -1, 0);
    } else if (lower === 's') {
      e.preventDefault();
      this.moveCursor(1, 1, 0);
    } else if (lower === 'a') {
      e.preventDefault();
      this.moveCursor(1, 0, -1);
    } else if (lower === 'd') {
      e.preventDefault();
      this.moveCursor(1, 0, 1);
    } else if (key === ' ' || lower === 'f') {
      e.preventDefault();
      const { r, c } = this.players[1].cursor;
      this.handleTileSelect(1, r, c);
    }

    // Player 2: Arrow keys + Enter / Slash / ShiftRight / Numpad0
    else if (key === 'ArrowUp') {
      e.preventDefault();
      this.moveCursor(2, -1, 0);
    } else if (key === 'ArrowDown') {
      e.preventDefault();
      this.moveCursor(2, 1, 0);
    } else if (key === 'ArrowLeft') {
      e.preventDefault();
      this.moveCursor(2, 0, -1);
    } else if (key === 'ArrowRight') {
      e.preventDefault();
      this.moveCursor(2, 0, 1);
    } else if (
      key === 'Enter' ||
      key === '/' ||
      e.code === 'Numpad0' ||
      e.code === 'ShiftRight'
    ) {
      e.preventDefault();
      const { r, c } = this.players[2].cursor;
      this.handleTileSelect(2, r, c);
    }

    // Shortcuts for Hint (H) and Shuffle (R)
    else if (lower === 'h') {
      e.preventDefault();
      this.useHint();
    } else if (lower === 'r') {
      e.preventDefault();
      this.useManualShuffle();
    }
  }

  moveCursor(playerId, dr, dc) {
    if (this.transposed) [dr, dc] = [dc, dr];
    const p = this.players[playerId];
    let nr = p.cursor.r + dr;
    let nc = p.cursor.c + dc;
    if (nr < 1) nr = this.rows;
    if (nr > this.rows) nr = 1;
    if (nc < 1) nc = this.cols;
    if (nc > this.cols) nc = 1;
    p.cursor = { r: nr, c: nc };
    this.refreshTileHighlights();
    if (this.isOnlineActive() && playerId === online.myPlayerId) {
      online.send('cursor_move', { r: nr, c: nc });
    }
  }

  handleTileSelect(playerId, r, c) {
    const val = this.board[r]?.[c];
    if (!val) return;

    const p = this.players[playerId];

    // Deselect if clicking same tile
    if (p.selected && p.selected.r === r && p.selected.c === c) {
      p.selected = null;
      sound.playDeselect();
      this.refreshTileHighlights();
      this.updateHUD();
      return;
    }

    // First selection
    if (!p.selected) {
      p.selected = { r, c };
      sound.playSelect(playerId);
      this.refreshTileHighlights();
      this.updateHUD();
      return;
    }

    // Second selection: attempt match
    const r1 = p.selected.r;
    const c1 = p.selected.c;
    const path = findConnectionPath(this.board, this.rows, this.cols, r1, c1, r, c);

    if (path) {
      this.executeMatch(playerId, { r: r1, c: c1 }, { r, c }, path);
    } else {
      // Mismatch: play error, shake tile, and switch selection to the newly clicked tile
      sound.playError();
      this.flashMismatch(r1, c1, r, c);
      p.combo = 0;
      p.selected = { r, c };
      this.refreshTileHighlights();
      this.updateHUD();
    }
  }

  executeMatch(playerId, a, b, path) {
    const p = this.players[playerId];
    const now = Date.now();
    const comboWindow = this.config.difficulty.comboWindowMs;

    if (now - p.lastMatchAt <= comboWindow) {
      p.combo += 1;
    } else {
      p.combo = 1;
    }
    p.lastMatchAt = now;
    p.maxCombo = Math.max(p.maxCombo, p.combo);
    p.pairs += 1;

    // Score formula: base 100 + combo bonus * difficulty multiplier
    const basePoints = 100 + (p.combo - 1) * 35;
    const earned = Math.round(basePoints * this.config.difficulty.scoreMult);
    p.score += earned;
    p.selected = null;

    // Toggle alternate turn for 1-mouse play
    if (this.mouseTarget === 'alternate') {
      this.alternateTurn = playerId === 1 ? 2 : 1;
    }

    // Bonus time on combos or Easy mode
    if (this.difficulty === 'easy') {
      this.timeLeft = Math.min(this.totalTime, this.timeLeft + 1);
    } else if (p.combo >= 3) {
      this.timeLeft = Math.min(this.totalTime, this.timeLeft + 1);
    }

    // Draw lightning bolt along exact path before removing/shifting
    this.spawnLightningBolt(path, playerId);
    this.spawnFloatingText(b.r, b.c, `+${earned}${p.combo > 1 ? ` ⚡x${p.combo}` : ''}`, playerId);
    sound.playMatch(p.combo);

    // Clear matched pair
    this.board[a.r][a.c] = null;
    this.board[b.r][b.c] = null;
    this.clearHint();

    // If the other player had selected one of the matched tiles, clear their selection
    const otherId = playerId === 1 ? 2 : 1;
    const other = this.players[otherId];
    if (
      other.selected &&
      ((other.selected.r === a.r && other.selected.c === a.c) ||
        (other.selected.r === b.r && other.selected.c === b.c))
    ) {
      other.selected = null;
    }

    // Apply level shift mechanics
    const shiftMode = this.config.shift;
    if (shiftMode !== 'static') {
      const applied = applyBoardShift(
        this.board,
        this.rows,
        this.cols,
        shiftMode,
        this.moveCount
      );
      this.lastShiftApplied = applied;
      // Shifting moves tile coordinates, so clear other player's pending selection safely
      if (other.selected) {
        other.selected = null;
      }
    }
    this.moveCount += 1;

    // Check victory or deadlock
    const remaining = countRemainingTiles(this.board, this.rows, this.cols);
    if (remaining === 0) {
      this.renderBoard();
      this.updateHUD();
      this.handleLevelClear();
      return;
    }

    if (!findValidPair(this.board, this.rows, this.cols)) {
      shuffleRemainingBoard(this.board, this.rows, this.cols);
      sound.playShuffle();
      this.showToast('⚡ Hết nước đi! Pikachu tự động đảo lại bàn cờ!', 2400);
    }

    this.renderBoard();
    this.updateHUD();
  }

  flashMismatch(r1, c1, r2, c2) {
    [
      { r: r1, c: c1 },
      { r: r2, c: c2 },
    ].forEach(({ r, c }) => {
      const el = this.getCellElement(r, c);
      if (!el) return;
      el.classList.remove('mismatch-shake');
      void el.offsetWidth;
      el.classList.add('mismatch-shake');
    });
  }

  getCellElement(r, c) {
    const idx = r * (this.cols + 2) + c;
    return this.dom.boardGrid.children[idx] || null;
  }

  useHint() {
    if (this.status !== 'playing' || this.hintsLeft <= 0) return;
    if (this.isOnlineActive()) {
      online.send('use_hint');
      return;
    }
    const pair = findValidPair(this.board, this.rows, this.cols);
    if (!pair) return;

    this.hintsLeft -= 1;
    this.hintPair = pair;
    sound.playHint();
    this.refreshTileHighlights();
    this.updateHUD();

    if (this.hintTimeout) clearTimeout(this.hintTimeout);
    this.hintTimeout = window.setTimeout(() => {
      this.clearHint();
      this.refreshTileHighlights();
    }, 2800);
  }

  clearHint() {
    this.hintPair = null;
    if (this.hintTimeout) {
      clearTimeout(this.hintTimeout);
      this.hintTimeout = null;
    }
  }

  useManualShuffle() {
    if (this.status !== 'playing' || this.shufflesLeft <= 0) return;
    if (this.isOnlineActive()) {
      online.send('use_shuffle');
      return;
    }
    this.shufflesLeft -= 1;
    this.players[1].selected = null;
    this.players[2].selected = null;
    this.clearHint();
    shuffleRemainingBoard(this.board, this.rows, this.cols);
    sound.playShuffle();
    this.showToast('🔀 Đã đảo lại vị trí các Pokémon!', 1800);
    this.renderBoard();
    this.updateHUD();
  }

  handleLevelClear() {
    this.stopTimer();
    const p1 = this.players[1];
    const p2 = this.players[2];
    const timeBonus = Math.round(this.timeLeft * 15 * this.config.difficulty.scoreMult);
    const ratio = this.timeLeft / this.totalTime;
    const stars = ratio >= 0.42 ? 3 : ratio >= 0.18 ? 2 : 1;

    let winner = 'draw';
    if (this.mode === 'versus') {
      if (p1.score > p2.score) {
        this.versusWins.p1 += 1;
        winner = 'p1';
      } else if (p2.score > p1.score) {
        this.versusWins.p2 += 1;
        winner = 'p2';
      }
    }

    this.showLevelClearModal(stars, timeBonus, winner);
  }

  showLevelClearModal(stars, timeBonus, winner) {
    this.stopTimer();
    this.status = 'won';
    sound.playLevelClear();

    const p1 = this.players[1];
    const p2 = this.players[2];
    const finalScore = p1.score + p2.score + timeBonus;

    const key = `${this.difficulty}_${this.currentLevel}`;
    this.save.stars[key] = Math.max(this.save.stars[key] || 0, stars);
    this.save.bestScores[key] = Math.max(this.save.bestScores[key] || 0, finalScore);

    if (!this.isOnlineActive()) delete this.save.retries[this.attemptKey()];
    const currentMax = this.save.unlocked[this.difficulty] || 1;
    if (this.currentLevel >= currentMax && this.currentLevel < LEVELS.length) {
      this.save.unlocked[this.difficulty] = this.currentLevel + 1;
    }
    persistSave(this.save);

    let winnerBanner = '';
    if (this.mode === 'versus') {
      if (winner === 'p1') winnerBanner = '🏆 Người Chơi 1 (Đội Vàng) thắng màn này!';
      else if (winner === 'p2') winnerBanner = '🏆 Người Chơi 2 (Đội Xanh) thắng màn này!';
      else winnerBanner = '🤝 Hai người chơi hòa điểm xuất sắc!';
    }

    this.dom.resultTitle.textContent =
      this.currentLevel === LEVELS.length
        ? '👑 PHÁ ĐẢO TOÀN BỘ 20 ẢI!'
        : `🎉 Vượt Ải ${this.currentLevel} Thành Công!`;

    this.dom.resultSubtitle.textContent =
      winnerBanner || `${this.config.name} • Chế độ ${this.config.difficulty.name}`;

    this.dom.resultStars.innerHTML = [1, 2, 3]
      .map((n) => `<span class="res-star ${n <= stars ? 'lit' : ''}">★</span>`)
      .join('');

    this.dom.resultStats.innerHTML = `
      <div class="stat-row"><span>Điểm P1 (Vàng):</span><strong>${p1.score.toLocaleString('vi-VN')} (${p1.pairs} cặp, max x${p1.maxCombo})</strong></div>
      <div class="stat-row"><span>Điểm P2 (Xanh):</span><strong>${p2.score.toLocaleString('vi-VN')} (${p2.pairs} cặp, max x${p2.maxCombo})</strong></div>
      <div class="stat-row"><span>Thưởng thời gian (${this.timeLeft}s):</span><strong>+${timeBonus.toLocaleString('vi-VN')}</strong></div>
      <div class="stat-row total"><span>Tổng điểm màn:</span><strong>${finalScore.toLocaleString('vi-VN')}</strong></div>
    `;

    this.dom.resultRetryBtn.textContent = '↻ Chơi lại';
    this.dom.resultNextBtn.classList.toggle('hidden', this.currentLevel >= LEVELS.length);
    this.dom.resultModal.classList.remove('hidden');
  }

  handleGameOver() {
    const remPairs = countRemainingTiles(this.board, this.rows, this.cols) / 2;
    const reset = this.lastChance;
    if (reset) {
      for (const key of Object.keys(this.save.retries)) {
        if (key.startsWith(this.difficulty + ':')) delete this.save.retries[key];
      }
      this.save.unlocked[this.difficulty] = 1;
      this.save.unlockAll = false;
    } else {
      this.save.retries[this.attemptKey()] = true;
    }
    persistSave(this.save);
    this.showGameOverModal(remPairs, reset);
  }

  showGameOverModal(remPairs, reset) {
    this.stopTimer();
    this.status = 'lost';
    sound.playGameOver();

    const p1 = this.players[1];
    const p2 = this.players[2];

    const failed = this.currentLevel;
    if (reset) this.currentLevel = 1;
    this.dom.resultTitle.textContent = reset ? 'Hết lượt • Về ải 1' : 'Còn một cơ hội!';
    this.dom.resultSubtitle.textContent = reset
      ? 'Đã hết hai lượt ở ải ' + failed + '. Sao và kỷ lục vẫn được giữ.'
      : 'Ải ' + failed + ' còn ' + remPairs + ' cặp. Hết giờ lần nữa sẽ về ải 1.';
    this.dom.resultRetryBtn.textContent = reset ? '↻ Bắt đầu từ ải 1' : '↻ Chơi lại ải ' + failed;
    this.dom.resultStars.innerHTML =
      '<span class="res-star">★</span><span class="res-star">★</span><span class="res-star">★</span>';
    this.dom.resultStats.innerHTML = `
      <div class="stat-row"><span>Điểm P1 (Vàng):</span><strong>${p1.score.toLocaleString('vi-VN')} (${p1.pairs} cặp)</strong></div>
      <div class="stat-row"><span>Điểm P2 (Xanh):</span><strong>${p2.score.toLocaleString('vi-VN')} (${p2.pairs} cặp)</strong></div>
      <div class="stat-row total"><span>Tổng điểm đội:</span><strong>${(p1.score + p2.score).toLocaleString('vi-VN')}</strong></div>
    `;

    this.dom.resultNextBtn.classList.add('hidden');
    this.dom.resultModal.classList.remove('hidden');
  }

  showToast(msg, duration = 2200) {
    const el = this.dom.toastBanner;
    if (this.dom.gameScreen.classList.contains('compact')) duration = Math.min(duration, 1600);
    el.textContent = msg;
    el.classList.add('visible');
    clearTimeout(this._toastTimer);
    this._toastTimer = setTimeout(() => el.classList.remove('visible'), duration);
  }

  spawnFloatingText(r, c, text, playerId) {
    const cell = this.getCellElement(r, c);
    const stageRect = this.dom.boardStage.getBoundingClientRect();
    if (!cell) return;
    const cellRect = cell.getBoundingClientRect();

    const span = document.createElement('div');
    span.className = `float-pop p${playerId}`;
    span.textContent = text;
    span.style.left = `${cellRect.left - stageRect.left + cellRect.width / 2}px`;
    span.style.top = `${cellRect.top - stageRect.top + 8}px`;

    this.dom.floatingLayer.appendChild(span);
    setTimeout(() => span.remove(), 950);
  }

  syncCanvasSize() {
    const gridRect = this.dom.boardGrid.getBoundingClientRect();
    const stageRect = this.dom.boardStage.getBoundingClientRect();
    const canvas = this.dom.lightningCanvas;
    canvas.width = Math.max(1, Math.round(gridRect.width));
    canvas.height = Math.max(1, Math.round(gridRect.height));
    canvas.style.left = `${Math.round(gridRect.left - stageRect.left)}px`;
    canvas.style.top = `${Math.round(gridRect.top - stageRect.top)}px`;
  }

  spawnLightningBolt(path, playerId) {
    this.syncCanvasSize();
    const gridRect = this.dom.boardGrid.getBoundingClientRect();
    const points = path.map(({r, c}) => {
      const rect = this.getCellElement(r, c).getBoundingClientRect();
      return { x: rect.left - gridRect.left + rect.width / 2, y: rect.top - gridRect.top + rect.height / 2 };
    });

    this.activeBolts.push({
      points,
      color: playerId === 1 ? '#FACC15' : '#38BDF8',
      glow: playerId === 1 ? '#F59E0B' : '#0284C7',
      createdAt: performance.now(),
      duration: 360,
    });

    if (!this.animFrameId) {
      const tick = (now) => {
        this.renderBolts(now);
        if (this.activeBolts.length > 0) {
          this.animFrameId = requestAnimationFrame(tick);
        } else {
          this.animFrameId = null;
        }
      };
      this.animFrameId = requestAnimationFrame(tick);
    }
  }

  renderBolts(now) {
    const canvas = this.dom.lightningCanvas;
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    this.activeBolts = this.activeBolts.filter((b) => now - b.createdAt < b.duration);

    for (const bolt of this.activeBolts) {
      const alpha = 1 - (now - bolt.createdAt) / bolt.duration;
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Outer electric glow
      ctx.strokeStyle = bolt.glow;
      ctx.shadowColor = bolt.color;
      ctx.shadowBlur = 16;
      ctx.lineWidth = 7;
      this.strokeJaggedPath(ctx, bolt.points);

      // Bright white-yellow core
      ctx.strokeStyle = '#FFFFFF';
      ctx.shadowBlur = 6;
      ctx.lineWidth = 2.6;
      this.strokeJaggedPath(ctx, bolt.points);

      // Corner sparks
      ctx.fillStyle = bolt.color;
      for (const pt of bolt.points) {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  strokeJaggedPath(ctx, points) {
    if (points.length < 2) return;
    ctx.beginPath();
    ctx.moveTo(points[0].x, points[0].y);
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i];
      const b = points[i + 1];
      const dist = Math.hypot(b.x - a.x, b.y - a.y);
      const steps = Math.max(2, Math.floor(dist / 22));
      for (let s = 1; s < steps; s++) {
        const t = s / steps;
        const jitter = (Math.random() - 0.5) * 8;
        const isHoriz = Math.abs(b.x - a.x) > Math.abs(b.y - a.y);
        const px = a.x + (b.x - a.x) * t + (isHoriz ? 0 : jitter);
        const py = a.y + (b.y - a.y) * t + (isHoriz ? jitter : 0);
        ctx.lineTo(px, py);
      }
      ctx.lineTo(b.x, b.y);
    }
    ctx.stroke();
  }
}
