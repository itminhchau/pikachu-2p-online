import './mobile.css';
import './characters.js';
import './levels.js';
import './engine.js';
import './audio.js';
import './net.js';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import { Pikachu2PGame } from './game.js';
import { View, Pokedex, views } from './views';

function Lobby() {
  return (
    <main id="lobby-screen" className="screen lobby-screen">
      <header className="hero-header">
        <div className="hero-badge">⚡ PHIÊN BẢN 2 NGƯỜI CHƠI • 100 NHÂN VẬT POKÉMON RIÊNG BIỆT</div>
        <h1 className="hero-title">
          <span className="title-pika">PIKACHU</span>
          <span className="title-sub">ĐỒNG ĐỘI VƯỢT ẢI</span>
        </h1>
        <p className="hero-desc">
          Cùng nhau nối cặp các Pokémon huyền thoại qua 20 ải đấu và 4 cấp độ khó!
        </p>
        <div className="hero-actions">
          <button id="open-pokedex-btn" type="button" className="btn btn-secondary">
            📖 Xem 100 Nhân Vật Pokémon
          </button>
          <div id="live-presence-pill" className="live-presence-pill hidden">
            🟢 Đang online: 1 người
          </div>
        </div>
      </header>

      <section className="lobby-panel">
        <h2 className="section-title">0. Hình Thức Chơi</h2>
        <div className="playtype-grid">
          <button type="button" className="mode-card active" data-playtype="local">
            <div className="mode-icon">🏠</div>
            <div>
              <div className="mode-name">Chơi Chung 1 Máy (Offline)</div>
              <div className="mode-desc">
                Hai người ngồi cạnh nhau cùng chơi trên 1 màn hình (WASD vs Phím Mũi Tên / Chuột).
              </div>
            </div>
          </button>
          <button type="button" className="mode-card" data-playtype="online">
            <div className="mode-icon">🌐</div>
            <div>
              <div className="mode-name">Chơi Online Xa Nhau (Qua Mạng)</div>
              <div className="mode-desc">
                Tạo phòng lấy mã / link gửi cho bạn ở xa để cùng nhau phá đảo theo thời gian thực!
              </div>
            </div>
          </button>
        </div>

        <div id="online-room-box" className="online-room-box hidden">
          <div id="online-status-banner" className="online-status-banner">
            Chọn "Tạo Phòng Mới" hoặc nhập mã phòng bạn bè gửi cho bạn.
          </div>

          <div id="online-join-controls" className="online-actions-row">
            <button id="create-room-btn" type="button" className="btn btn-primary">
              ✨ Tạo Phòng Mới
            </button>
            <div className="join-input-group">
              <input
                id="join-code-input"
                type="text"
                maxLength={6}
                placeholder="Nhập mã phòng (VD: PIKA88)"
                autoComplete="off"
              />
              <button id="join-room-btn" type="button" className="btn btn-secondary">
                🚪 Vào Phòng
              </button>
            </div>
          </div>

          <div id="online-active-room" className="online-active-room hidden">
            <div className="room-code-display">
              <span>MÃ PHÒNG:</span>
              <strong id="room-code-text">------</strong>
              <span id="room-role-badge" className="room-role-badge">
                Bạn là P1
              </span>
            </div>
            <div id="room-peer-status" className="room-peer-status">
              ⏳ Đang chờ người chơi 2 vào phòng...
            </div>
            <div className="room-btn-group">
              <button id="copy-code-btn" type="button" className="btn btn-primary btn-sm">
                📋 Copy Mã Phòng
              </button>
              <button id="copy-invite-btn" type="button" className="btn btn-secondary btn-sm">
                🔗 Copy Link Mời
              </button>
              <button id="leave-room-btn" type="button" className="btn btn-ghost btn-sm">
                🚪 Thoát Phòng
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="lobby-panel controls-guide">
        <div className="guide-box p1-box">
          <div className="guide-title">⚡ Người Chơi 1 (Đội Vàng - Satoshi)</div>
          <div className="keys-row">
            <kbd>W</kbd>
            <kbd>A</kbd>
            <kbd>S</kbd>
            <kbd>D</kbd> di chuyển •<kbd>Space</kbd> / <kbd>F</kbd> chọn ô
          </div>
        </div>
        <div className="guide-box p2-box">
          <div className="guide-title">💧 Người Chơi 2 (Đội Xanh - Đồng Đội)</div>
          <div className="keys-row">
            <kbd>↑</kbd>
            <kbd>↓</kbd>
            <kbd>←</kbd>
            <kbd>→</kbd> di chuyển •<kbd>Enter</kbd> / <kbd>/</kbd> chọn ô
          </div>
        </div>
        <div className="guide-tip">
          💡 Có thể vừa dùng <strong>2 bàn phím</strong> cùng lúc, vừa dùng <strong>Chuột / Chạm</strong>{' '}
          (chọn chuột cho P1, P2 hoặc Luân phiên trong trận).
        </div>
      </section>

      <section className="lobby-panel">
        <h2 className="section-title">1. Chọn Chế Độ 2 Người Chơi</h2>
        <div className="mode-grid">
          <button type="button" className="mode-card active" data-mode="coop">
            <div className="mode-icon">🤝</div>
            <div>
              <div className="mode-name">Co-op Vượt Ải</div>
              <div className="mode-desc">
                Hai người hợp sức dọn sạch bàn cờ trước khi hết giờ để mở khóa màn tiếp theo.
              </div>
            </div>
          </button>
          <button type="button" className="mode-card" data-mode="versus">
            <div className="mode-icon">⚔️</div>
            <div>
              <div className="mode-name">2P Đua Điểm Vượt Ải</div>
              <div className="mode-desc">
                Cùng vượt màn trên một bàn cờ nhưng tranh tài xem ai nhanh mắt ghi nhiều điểm hơn!
              </div>
            </div>
          </button>
        </div>
      </section>

      <section className="lobby-panel">
        <h2 className="section-title">2. Chọn Độ Khó</h2>
        <div id="difficulty-grid" className="difficulty-grid">
          <View name="difficulty" />
        </div>
      </section>

      <section className="lobby-panel">
        <div className="level-section-head">
          <h2 className="section-title">3. Chọn Màn Chơi (20 Ải Hành Trình Pokémon)</h2>
          <button id="unlock-all-btn" type="button" className="btn btn-mini">
            🔒 Chế độ vượt từng màn
          </button>
        </div>
        <div id="level-grid" className="level-grid">
          <View name="level" />
        </div>
      </section>

      <footer className="lobby-footer">
        <p className="retry-note">Mỗi ải có 2 lượt. Hết giờ lần thứ hai sẽ về ải 1.</p>
        <button id="start-game-btn" type="button" className="btn btn-primary btn-xl">
          ⚡ Bắt Đầu Chơi
        </button>
      </footer>
    </main>
  );
}
function GameScreen() {
  return (
    <section id="game-screen" className="screen game-screen hidden">
      <header className="game-topbar">
        <div className="topbar-left">
          <button id="back-lobby-btn" type="button" className="btn btn-ghost btn-sm">
            ← Trang Chủ
          </button>
          <strong id="mobile-level" />
          <span id="attempt" />
          <button
            id="focus-btn"
            type="button"
            aria-pressed="false"
            title="Tập trung"
            aria-label="Tập trung"
          >
            ◎
          </button>
          <button id="full-btn" type="button" title="Toàn màn hình" aria-label="Toàn màn hình">
            ⛶
          </button>
          <div className="level-info-pill">
            <strong id="hud-level-title">Ải 1/20</strong>
            <span id="hud-shift-badge" className="shift-pill">
              Luật: Đứng yên
            </span>
            <span id="hud-diff-badge" className="diff-pill">
              Trung Bình
            </span>
            <span id="hud-mode-badge" className="mode-pill">
              Co-op
            </span>
          </div>
        </div>

        <div className="topbar-center">
          <div className="timer-wrap">
            <div className="timer-meta">
              <span>
                ⏱️ Thời gian: <strong id="timer-text">02:15</strong>
              </span>
              <span id="remaining-pairs">40 cặp còn lại</span>
            </div>
            <div className="timer-track">
              <div id="timer-bar" className="timer-fill"></div>
            </div>
          </div>
        </div>

        <div className="topbar-right">
          <button id="hint-btn" type="button" className="btn btn-tool" title="Gợi ý (Phím H)">
            💡 Gợi ý (<span id="hint-count">3</span>)
          </button>
          <button id="shuffle-btn" type="button" className="btn btn-tool" title="Đảo bài (Phím R)">
            🔀 Đảo (<span id="shuffle-count">3</span>)
          </button>
          <div id="hud-room-badge" className="room-pill hidden">
            🌐 Phòng: ------
          </div>
          <button id="sfx-btn" type="button" className="btn btn-ghost btn-sm">
            🔊 Âm hiệu: Bật
          </button>
          <button id="bgm-btn" type="button" className="btn btn-ghost btn-sm">
            🎵 Nhạc nền: Tắt
          </button>
          <button id="pause-btn" type="button" className="btn btn-ghost btn-sm">
            ⏸ Tạm dừng
          </button>
        </div>
      </header>

      <div className="players-hud">
        <div className="player-card p1-card">
          <div className="player-avatar">⚡</div>
          <div className="player-details">
            <div className="player-head">
              <span className="player-label">P1 • Satoshi (WASD + Space)</span>
              <span id="p1-combo" className="combo-badge">
                Sẵn sàng
              </span>
            </div>
            <div className="player-stats">
              <strong id="p1-score" className="score-num">
                0
              </strong>
              <span id="p1-pairs">0 cặp</span>
              <span className="sel-pill">
                Chọn: <em id="p1-selected-label">Chưa chọn</em>
              </span>
            </div>
          </div>
        </div>

        <div className="team-center-card">
          <div className="team-label">TỔNG ĐIỂM ĐỘI</div>
          <div id="team-score" className="team-score-num">
            0
          </div>
          <div id="versus-standing" className="versus-standing hidden">
            Tỉ số: P1 (0) - (0) P2
          </div>
          <div id="mouse-switch-bar" className="mouse-switch">
            <span>🖱️ Chuột cho:</span>
            <button type="button" className="mouse-pill active" data-mouse-target="p1">
              P1
            </button>
            <button type="button" className="mouse-pill" data-mouse-target="p2">
              P2
            </button>
            <button type="button" className="mouse-pill" data-mouse-target="alternate">
              Luân phiên
            </button>
          </div>
          <div id="online-emote-bar" className="online-emote-bar hidden">
            <button type="button" className="emote-pill" data-emote="⚡ Tuyệt vời!">
              ⚡ Tuyệt!
            </button>
            <button type="button" className="emote-pill" data-emote="🔥 Combo đỉnh!">
              🔥 Đỉnh!
            </button>
            <button type="button" className="emote-pill" data-emote="👀 Đợi chút nhé!">
              👀 Chờ chút
            </button>
            <button type="button" className="emote-pill" data-emote="😂 Hú hồn!">
              😂 Hú hồn!
            </button>
          </div>
        </div>

        <div className="player-card p2-card">
          <div className="player-avatar">💧</div>
          <div className="player-details">
            <div className="player-head">
              <span className="player-label">P2 • Đồng Đội (↑↓←→ + Enter)</span>
              <span id="p2-combo" className="combo-badge">
                Sẵn sàng
              </span>
            </div>
            <div className="player-stats">
              <strong id="p2-score" className="score-num">
                0
              </strong>
              <span id="p2-pairs">0 cặp</span>
              <span className="sel-pill">
                Chọn: <em id="p2-selected-label">Chưa chọn</em>
              </span>
            </div>
          </div>
        </div>
      </div>

      <div id="board-stage" className="board-stage">
        <div id="toast-banner" className="toast-banner"></div>
        <div id="board-grid" className="board-grid" role="grid" aria-label="Bảng Pikachu 2 người chơi">
          <View name="board" />
        </div>
        <canvas id="lightning-canvas" className="lightning-canvas"></canvas>
        <div id="floating-layer" className="floating-layer"></div>
      </div>
    </section>
  );
}
function App() {
  return (
    <>
      <div className="bg-orb orb-1"></div>
      <div className="bg-orb orb-2"></div>
      <div className="bg-orb orb-3"></div>

      <Lobby />
      <GameScreen />

      <div id="pokedex-modal" className="modal hidden" role="dialog" aria-modal="true">
        <div className="modal-card modal-wide">
          <div className="modal-header">
            <h2>📖 Bộ Sưu Tập 100 Nhân Vật Pokémon (Gen 1 – Gen 9)</h2>
            <button id="close-pokedex-btn" type="button" className="btn btn-ghost btn-sm">
              ✕ Đóng
            </button>
          </div>
          <div id="pokedex-grid" className="pokedex-grid">
            <Pokedex />
          </div>
        </div>
      </div>

      <div id="pause-modal" className="modal hidden" role="dialog" aria-modal="true">
        <div className="modal-card modal-narrow">
          <h2>⏸ Trò Chơi Đang Tạm Dừng</h2>
          <p className="modal-sub" id="pause-info" />
          <div className="modal-actions-col">
            <button id="resume-btn" type="button" className="btn btn-primary">
              ▶ Tiếp Tục
            </button>
            <button id="restart-pause-btn" type="button" className="btn btn-secondary">
              🔄 Chơi Lại Màn Này
            </button>
            <button id="quit-pause-btn" type="button" className="btn btn-ghost">
              🏠 Về Trang Chủ
            </button>
          </div>
        </div>
      </div>

      <div id="result-modal" className="modal hidden" role="dialog" aria-modal="true">
        <div className="modal-card modal-narrow result-card">
          <h2 id="result-title">🎉 Vượt Ải Thành Công!</h2>
          <p id="result-subtitle" className="modal-sub"></p>
          <div id="result-stars" className="result-stars"></div>
          <div id="result-stats" className="result-stats"></div>
          <div className="modal-actions-row">
            <button id="result-next-btn" type="button" className="btn btn-primary">
              ➡ Ải Tiếp Theo
            </button>
            <button id="result-retry-btn" type="button" className="btn btn-secondary">
              🔄 Chơi Lại
            </button>
            <button id="result-lobby-btn" type="button" className="btn btn-ghost">
              🏠 Trang Chủ
            </button>
          </div>
        </div>
      </div>

      <div id="peer-wait" className="modal hidden" role="status">
        <div className="modal-card modal-narrow">
          <h2>Đang chờ bạn chơi kết nối lại</h2>
          <p className="modal-sub">Đồng hồ tạm dừng. Giữ chỗ tối đa 60 giây.</p>
          <button id="stop-wait" className="btn btn-secondary">
            Rời phòng
          </button>
        </div>
      </div>
      <div id="lock-overlay" className="modal lock-overlay" role="dialog" aria-modal="true">
        <div className="modal-card modal-narrow">
          <div style={{ fontSize: '3rem', marginBottom: 8 }}>🔒</div>
          <h2>Đang kết nối máy chủ</h2>
          <p id="lock-overlay-msg" className="modal-sub">
            Đang kiểm tra trạng thái trò chơi…
          </p>
        </div>
      </div>
    </>
  );
}

const root = createRoot(document.getElementById('root')!);
flushSync(() => root.render(<App />));
// The controller binds keyboard, canvas and socket events after mount.
new Pikachu2PGame(views);
