// Canvas owns the pixels. The transparent grid keeps stable hit targets, labels
// and keyboard selection without remounting artwork when a row moves.
const { CHARACTERS, buildFallbackSvg, artworkUrl } = window.PikachuApp;
const catalog = new Map(CHARACTERS.map((char) => [char.id, char]));

export class CanvasBoard {
  images = new Map();
  sprites = new Map();
  cells = [];
  previous = [];
  marked = new Map();

  constructor(grid, canvas, select) {
    this.grid = grid;
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    grid.addEventListener('click', (event) => {
      const el = event.target.closest('.tile-btn');
      if (el) select(Number(el.dataset.r), Number(el.dataset.c));
    });
  }

  makeTargets() {
    const fragment = document.createDocumentFragment();
    this.cells = [];
    this.marked.clear();
    for (let r = 0; r <= this.rows + 1; r++) {
      for (let c = 0; c <= this.cols + 1; c++) {
        const el = document.createElement('div');
        el.dataset.r = r;
        el.dataset.c = c;
        if (!r || !c || r > this.rows || c > this.cols) {
          el.className = 'board-cell border-cell';
          el.setAttribute('aria-hidden', 'true');
        } else {
          el.setAttribute('role', 'gridcell');
        }
        fragment.append(el);
        this.cells.push(el);
      }
    }
    this.grid.replaceChildren(fragment);
  }

  resize(rows, cols, size, gap, rim, transposed) {
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    const signature = [rows, cols, size, gap, rim, transposed, scale].join('/');
    if (this.signature === signature) return;
    this.signature = signature;
    const rebuild = rows !== this.rows || cols !== this.cols;
    Object.assign(this, { rows, cols, size, gap, rim, transposed, scale });
    if (rebuild) this.makeTargets();
    const span = (count) => 2 * rim + count * size + (count + 1) * gap;
    this.width = span(transposed ? rows : cols);
    this.height = span(transposed ? cols : rows);
    this.canvas.width = Math.round(this.width * scale);
    this.canvas.height = Math.round(this.height * scale);
    this.sprites.clear();
    this.previous = [];
    this.draw();
  }

  center(r, c) {
    const axis = (n, count) => {
      if (n === 0) return this.rim / 2;
      if (n === count + 1) return this.rim * 1.5 + count * (this.size + this.gap) + this.gap;
      return this.rim + n * (this.size + this.gap) - this.size / 2;
    };
    const x = axis(c, this.cols),
      y = axis(r, this.rows);
    return this.transposed ? { x: y, y: x } : { x, y };
  }

  // Decode each unique image once. Coalesce loads into one paint per frame.
  async load(char) {
    const image = new Image();
    image.decoding = 'async';
    image.src = artworkUrl(char);
    try {
      await image.decode();
    } catch {
      const svg = buildFallbackSvg(char).replace(
        '<svg ',
        '<svg xmlns="http://www.w3.org/2000/svg" width="144" height="144" ',
      );
      image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      try {
        await image.decode();
      } catch {
        return;
      }
    }
    // Keep only the largest display resolution (72 CSS pixels at 2x) between rounds.
    const thumbnail = document.createElement('canvas');
    thumbnail.width = thumbnail.height = 144;
    const ctx = thumbnail.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(image, 0, 0, 144, 144);
    this.images.set(char.id, thumbnail);
    this.sprites.delete(char.id);
    if (!this.paintFrame) {
      this.paintFrame = requestAnimationFrame(() => {
        this.paintFrame = null;
        this.draw();
      });
    }
  }

  sprite(id) {
    if (this.sprites.has(id)) return this.sprites.get(id);
    const char = catalog.get(id);
    if (!this.images.has(id)) {
      this.images.set(id, null);
      void this.load(char);
    }
    const sprite = document.createElement('canvas');
    const side = Math.round(this.size * this.scale);
    sprite.width = sprite.height = side;
    const ctx = sprite.getContext('2d');
    ctx.beginPath();
    ctx.roundRect(0, 0, side, side, Math.min(side / 5, 7 * this.scale));
    ctx.fillStyle = '#bfc3c9';
    ctx.fill();
    ctx.strokeStyle = '#969da8';
    ctx.lineWidth = 2 * this.scale;
    ctx.stroke();
    const image = this.images.get(id);
    if (image) {
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(image, side * 0.05, side * 0.05, side * 0.9, side * 0.9);
    } else {
      ctx.fillStyle = '#172033';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = 'bold ' + side * 0.3 + 'px sans-serif';
      ctx.fillText('#' + char.pokeId, side / 2, side / 2, side * 0.9);
    }
    this.sprites.set(id, sprite);
    return sprite;
  }

  draw() {
    if (!this.board || this.board.length !== this.rows + 2 || this.board[0].length !== this.cols + 2)
      return;
    const { size, scale, ctx } = this;
    for (let r = 1; r <= this.rows; r++) {
      for (let c = 1; c <= this.cols; c++) {
        const i = r * (this.cols + 2) + c;
        const id = this.board[r][c];
        const sprite = id ? this.sprite(id) : null;
        if (this.previous[i] === sprite) continue;
        this.previous[i] = sprite;
        const el = this.cells[i];
        const char = catalog.get(id);
        if (el.dataset.id !== (id || '')) {
          el.dataset.id = id || '';
          el.classList.add('board-cell');
          el.classList.toggle('tile-btn', !!id);
          el.classList.toggle('empty-cell', !id);
          el.classList.remove('mismatch-shake');
          el.title = char ? char.name + ' (' + char.movie + ')' : '';
          el.setAttribute('aria-label', char?.name || 'Ô trống');
        }
        const { x, y } = this.center(r, c);
        const left = Math.round((x - size / 2) * scale),
          top = Math.round((y - size / 2) * scale);
        ctx.clearRect(left, top, Math.round(size * scale), Math.round(size * scale));
        if (sprite) ctx.drawImage(sprite, left, top);
      }
    }
  }

  clearPreview() {
    clearTimeout(this.previewTimer);
    this.pending?.classList.remove('pending-selection');
    this.pending = null;
  }

  preview(r, c, playerId) {
    this.clearPreview();
    this.pending = this.cells[r * (this.cols + 2) + c];
    this.pending.style.setProperty('--pending-color', playerId === 1 ? '#facc15' : '#38bdf8');
    this.pending.classList.add('pending-selection');
    this.previewTimer = setTimeout(() => this.clearPreview(), 400);
  }

  highlight(players, hint) {
    const next = new Map();
    const mark = (point, name) => {
      if (!point || point.visible === false) return;
      const el = this.cells[point.r * (this.cols + 2) + point.c];
      if (!el) return;
      if (!next.has(el)) next.set(el, []);
      next.get(el).push(name);
    };
    for (const [n, player] of Object.entries(players)) {
      mark(player.cursor, 'p' + n + '-cursor');
      mark(player.selected, 'p' + n + '-selected');
    }
    mark(hint?.a, 'hint-glow');
    mark(hint?.b, 'hint-glow');
    for (const [el, names] of this.marked) {
      for (const name of names) if (!next.get(el)?.includes(name)) el.classList.remove(name);
    }
    for (const [el, names] of next) {
      for (const name of names) if (!this.marked.get(el)?.includes(name)) el.classList.add(name);
    }
    this.marked = next;
  }
}
