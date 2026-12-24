(function (global) {
  const App = (global.PikachuApp = global.PikachuApp || {});

  class OnlineClient {
    constructor() {
      this.ws = null;
      this.cid = this.getTabSessionId();
      try {
        if (performance.getEntriesByType('navigation')[0]?.type === 'reload') {
          this.seat = JSON.parse(sessionStorage.getItem('pikachu_seat'));
        } else sessionStorage.removeItem('pikachu_seat');
      } catch {
        /* in-memory reconnect still works */
      }
      this.connected = false;
      this.roomCode = null;
      this.myPlayerId = null; // 1 (Host) | 2 (Guest)
      this.hasGuest = false;
      this.listeners = new Set();
      this.statusListeners = new Set();
    }

    canUseOnline() {
      return (
        typeof location !== 'undefined' &&
        (location.protocol === 'http:' || location.protocol === 'https:')
      );
    }

    getTabSessionId() {
      const key = 'pikachu_tab_cid';
      try {
        const navEntry = performance.getEntriesByType?.('navigation')?.[0];
        const isReload = navEntry && navEntry.type === 'reload';
        let id = isReload ? sessionStorage.getItem(key) : null;
        if (!id) {
          id =
            typeof crypto !== 'undefined' && crypto.randomUUID
              ? crypto.randomUUID()
              : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
          sessionStorage.setItem(key, id);
        }
        return id;
      } catch {
        return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
      }
    }

    getWsUrl() {
      const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
      const cid = encodeURIComponent(this.cid);
      return `${proto}//${location.host}/?cid=${cid}`;
    }

    onMessage(fn) {
      this.listeners.add(fn);
      return () => this.listeners.delete(fn);
    }

    onStatus(fn) {
      this.statusListeners.add(fn);
      return () => this.statusListeners.delete(fn);
    }

    emitStatus(state, message = '') {
      this.statusListeners.forEach((fn) => fn(state, message));
    }

    connect() {
      if (!this.canUseOnline()) {
        this.emitStatus(
          'unavailable',
          'Bạn đang mở file trực tiếp (file://). Để chơi Online xa nhau, hãy mở qua link server (https://... hoặc http://localhost:3000).',
        );
        return Promise.reject(new Error('No HTTP/WS host'));
      }

      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        return Promise.resolve();
      }

      if (this.ws && this.ws.readyState === WebSocket.CONNECTING) {
        return this._connectPromise;
      }

      this.emitStatus('connecting', 'Đang kết nối máy chủ...');
      this._connectPromise = new Promise((resolve, reject) => {
        const ws = new WebSocket(this.getWsUrl());
        this.ws = ws;

        ws.addEventListener('open', () => {
          this.connected = true;
          if (this.seat) ws.send(JSON.stringify({ type: 'resume_room', ...this.seat }));
          this.emitStatus('connected', 'Đã kết nối máy chủ!');
          resolve();
        });

        ws.addEventListener('message', (event) => {
          if (ws !== this.ws) return;
          let msg;
          try {
            msg = JSON.parse(event.data);
          } catch {
            return;
          }
          if (msg.type === 'room_joined' || msg.type === 'host_promoted') {
            this.seat = {
              code: msg.code,
              playerId: msg.playerId,
              resumeKey: msg.resumeKey || this.seat?.resumeKey,
            };
            try {
              sessionStorage.setItem('pikachu_seat', JSON.stringify(this.seat));
            } catch {}
            this.roomCode = msg.code;
            this.myPlayerId = msg.playerId;
            this.hasGuest = !!msg.hasGuest;
          } else if (msg.type === 'room_updated' || msg.type === 'peer_left') {
            this.hasGuest = !!msg.hasGuest;
          } else if (['room_left', 'resume_failed', 'room_kicked'].includes(msg.type)) {
            this.seat = null;
            try {
              sessionStorage.removeItem('pikachu_seat');
            } catch {}
            this.roomCode = null;
            this.myPlayerId = null;
            this.hasGuest = false;
          }
          this.listeners.forEach((fn) => fn(msg));
        });

        ws.addEventListener('close', () => {
          if (ws !== this.ws) return;
          this.connected = false;
          this.roomCode = null;
          this.myPlayerId = null;
          this.hasGuest = false;
          this.emitStatus('disconnected', 'Mất kết nối tới máy chủ.');
        });

        ws.addEventListener('error', () => {
          this.emitStatus('error', 'Không thể kết nối tới máy chủ WebSocket.');
          reject(new Error('WebSocket error'));
        });
      });

      return this._connectPromise;
    }

    async send(type, payload = {}) {
      await this.connect();
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.ws.send(JSON.stringify({ type, ...payload }));
      }
    }

    disconnect() {
      if (this.ws) {
        this.ws.close();
        this.ws = null;
      }
      this.connected = false;
      this.roomCode = null;
      this.myPlayerId = null;
      this.hasGuest = false;
    }
  }

  App.online = new OnlineClient();
})(window);
