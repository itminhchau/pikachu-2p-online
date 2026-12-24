import { useEffect, useState, useRef } from 'react';
import { createRoot } from 'react-dom/client';

type Room = { code: string; players: number; level: number; difficulty: string; status: string };
type Dashboard = {
  persistent: boolean;
  pendingVisits: number;
  gameLocked: boolean;
  onlineCount: number;
  totalVisits: number;
  rooms: Room[];
  lockMessage: string;
};
const storage = 'pikachu_admin_key';
async function api<T>(key: string, path: string, body?: object): Promise<T> {
  const res = await fetch('/api/admin/' + path, {
    method: body ? 'POST' : 'GET',
    headers: { 'Content-Type': 'application/json', 'x-admin-key': key },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!res.ok) throw Error(data.error || 'Lỗi máy chủ');
  return data;
}

function Admin() {
  const [key, setKey] = useState(
    new URLSearchParams(location.search).get('key') || sessionStorage.getItem(storage) || '',
  );
  const [state, setState] = useState<Dashboard | null>(null);
  const [error, setError] = useState('');
  const [result, setResult] = useState('');
  const message = useRef<HTMLInputElement>(null);
  const [revision, refresh] = useState(0);
  function logout() {
    sessionStorage.removeItem(storage);
    setKey('');
    setState(null);
    setResult('');
  }
  useEffect(() => {
    if (!key) return;
    let active = true;
    let timer: number;
    async function poll() {
      try {
        const data = await api<Dashboard>(key, 'state');
        if (!active) return;
        sessionStorage.setItem(storage, key);
        setState(data);
        if (message.current && document.activeElement !== message.current)
          message.current.value = data.lockMessage || '';
        timer = window.setTimeout(poll, 3000);
      } catch (e) {
        if (active) {
          logout();
          setError((e as Error).message);
        }
      }
    }
    poll();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [key, revision]);
  async function action(path: string, body: object) {
    setError('');
    try {
      await api(key, path, body);
      refresh((v) => v + 1);
    } catch (e) {
      setError((e as Error).message);
    }
  }
  async function test() {
    setResult('Đang gửi thử...');
    try {
      type Channel = { channel: string; ok: boolean; status: number };
      const data = await api<{ channels: Channel[] }>(key, 'test-ntfy', {});
      const results = data.channels.map(({channel, ok, status}) =>
        `${ok ? '✅' : '⚠️'} ${channel}: ${status ? 'HTTP ' + status : 'Lỗi kết nối'}`
      );
      if (!data.channels.some(c => c.channel === 'discord')) results.unshift('Discord chưa cấu hình');
      setResult(results.join(' · '));
    } catch (e) {
      setResult('❌ ' + (e as Error).message);
    }
  }
  const locked = state?.gameLocked;
  const lockOnly = location.hash === '#lock';
  return (
    <div className="wrap">
      <div className="top-links">
        <a href="/">← Quay lại Game Pikachu</a>
        {state && (
          <button
            id="logout-btn"
            className="btn btn-sm"
            style={{ background: '#334155', color: '#fff' }}
            onClick={logout}
          >
            Đăng xuất
          </button>
        )}
      </div>
      {error && (
        <div id="login-error" className="error-msg">
          {error}
        </div>
      )}
      {!state ? (
        <form
          id="login-panel"
          className="panel"
          onSubmit={(e) => {
            e.preventDefault();
            setError('');
            setKey(String(new FormData(e.currentTarget).get('key')).trim());
            refresh((v) => v + 1);
          }}
        >
          <h1>🔐 Đăng Nhập Quản Trị</h1>
          <p>Nhập mật khẩu quản trị để theo dõi người truy cập và khóa/mở khóa trò chơi.</p>
          <label htmlFor="admin-key-input">Mật khẩu quản trị</label>
          <input
            id="admin-key-input"
            name="key"
            type="password"
            placeholder="Nhập ADMIN_KEY..."
            required
          />
          <button id="login-btn" className="btn btn-primary">
            🔓 Đăng Nhập
          </button>
        </form>
      ) : (
        <section id="dashboard-panel" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="panel">
            <h1>
              🛡️ Bảng Điều Khiển Game{' '}
              <span
                id="game-status-pill"
                className={'status-pill ' + (locked ? 'status-locked' : 'status-open')}
              >
                {locked ? '🔴 ĐANG KHÓA' : '🟢 ĐANG MỞ'}
              </span>
            </h1>
            <div className="stats-grid">
              {Object.entries({
                online: [state.onlineCount, 'Đang online'],
                rooms: [state.rooms.length, 'Phòng đang mở'],
                visits: [state.totalVisits, 'Tổng lượt vào'],
              }).map(([id, [value, label]]) => (
                <div key={id} className="stat-box">
                  <div id={'stat-' + id} className="stat-val">
                    {value}
                  </div>
                  <div className="stat-lbl">{label}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="panel">
            <label htmlFor="lock-msg-input">Lời nhắn hiển thị cho người chơi khi khóa game</label>
            <p>{state.persistent ? 'Lưu trạng thái trên PostgreSQL' : 'Chỉ lưu tạm trong bộ nhớ máy chủ'}</p>
            {state.pendingVisits > 0 && <p>Đang đồng bộ {state.pendingVisits} lượt truy cập</p>}
            <input
              ref={message}
              id="lock-msg-input"
              type="text"
              maxLength={200}
              defaultValue={state.lockMessage}
            />
            {lockOnly && locked ? (
              <p role="status">🔒 Game đã khóa. <a href="/admin">Về trang quản trị</a></p>
            ) : <button
              id="toggle-lock-btn"
              className={'btn ' + (locked ? 'btn-unlock' : 'btn-lock')}
              onClick={() => action('lock', { locked: lockOnly || !locked, message: message.current?.value })}
            >
              {locked ? '🔓 MỞ KHÓA GAME LẠI' : '🔒 KHÓA GAME NGAY'}
            </button>}
            <button
              id="test-ntfy-btn"
              className="btn btn-primary"
              style={{ marginTop: 10 }}
              onClick={test}
            >
              🔔 Gửi Thử Thông Báo
            </button>
            <div id="ntfy-test-result">{result}</div>
          </div>
          <div className="panel">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <strong>🏠 Danh sách phòng đang chơi</strong>
              <button
                id="refresh-btn"
                className="btn btn-sm"
                style={{ background: '#334155', color: '#fff' }}
                onClick={() => refresh((v) => v + 1)}
              >
                🔄 Làm mới
              </button>
            </div>
            <div id="rooms-list" style={{ marginTop: 10 }}>
              {state.rooms.length === 0
                ? 'Chưa có phòng nào đang mở.'
                : state.rooms.map((r) => (
                    <div className="room-item" key={r.code}>
                      <div>
                        <strong>Phòng {r.code}</strong> ({r.players}/2 người)
                        <div className="room-meta">
                          Ải {r.level} • {r.difficulty} • {r.status}
                        </div>
                      </div>
                      <button
                        className="btn btn-sm btn-lock"
                        onClick={() => action('close-room', { code: r.code })}
                      >
                        ✖ Đóng phòng
                      </button>
                    </div>
                  ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
createRoot(document.getElementById('root')!).render(<Admin />);
