(function (global) {
  const App = (global.PikachuApp = global.PikachuApp || {});

  class OnlineClient {
    constructor() {
      this.ws = null;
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

    getWsUrl() {
      const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
      return `${proto}//${location.host}`;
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
          'Bạn đang mở file trực tiếp (file://). Để chơi Online xa nhau, hãy mở qua link server (https://... hoặc http://localhost:3000).'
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
          this.emitStatus('connected', 'Đã kết nối máy chủ!');
          resolve();
        });

        ws.addEventListener('message', (event) => {
          let msg;
          try {
            msg = JSON.parse(event.data);
          } catch {
            return;
          }
          if (msg.type === 'room_joined' || msg.type === 'host_promoted') {
            this.roomCode = msg.code;
            this.myPlayerId = msg.playerId;
            this.hasGuest = !!msg.hasGuest;
          } else if (msg.type === 'room_updated' || msg.type === 'peer_left') {
            this.hasGuest = !!msg.hasGuest;
          } else if (msg.type === 'room_left') {
            this.roomCode = null;
            this.myPlayerId = null;
            this.hasGuest = false;
          }
          this.listeners.forEach((fn) => fn(msg));
        });

        ws.addEventListener('close', () => {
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
