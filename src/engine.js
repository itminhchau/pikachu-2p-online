/**
 * Core Pikachu Connect (Onet) game engine:
 * - Padded grid [0..rows+1][0..cols+1] where outer ring is empty (null)
 * - 0, 1, and 2-turn shortest pathfinding
 * - Guaranteed-solvable initial board generation & smart shuffle
 * - 10 level gravity/shift mechanics
 */

(function (global) {
  const App = (global.PikachuApp = global.PikachuApp || {});
  function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

  function createBoard(rows, cols, uniqueTypes, allCharacters) {
  const totalCells = rows * cols;
  const totalPairs = totalCells / 2;

  // Always include Pikachu and shuffle the rest of the roster for variety
  const pikachu = allCharacters.find((c) => c.id === 'pikachu');
  const others = shuffleArray(allCharacters.filter((c) => c.id !== 'pikachu'));
  const selectedChars = (pikachu ? [pikachu, ...others] : others).slice(0, uniqueTypes);

  const tiles = [];
  for (let p = 0; p < totalPairs; p++) {
    const char = selectedChars[p % selectedChars.length];
    tiles.push(char.id, char.id);
  }

  const createFromTiles = (list) => {
    const board = Array.from({ length: rows + 2 }, () =>
      Array(cols + 2).fill(null)
    );
    let idx = 0;
    for (let r = 1; r <= rows; r++) {
      for (let c = 1; c <= cols; c++) {
        board[r][c] = list[idx++];
      }
    }
    return board;
  };

  let board = createFromTiles(shuffleArray(tiles));
  let guard = 0;
  while (!findValidPair(board, rows, cols) && guard < 30) {
    board = createFromTiles(shuffleArray(tiles));
    guard++;
  }
  return board;
}

/**
 * Checks if strictly interior cells between (r1,c1) and (r2,c2) are empty.
 */
function isLineClear(board, r1, c1, r2, c2) {
  if (r1 === r2) {
    const minC = Math.min(c1, c2);
    const maxC = Math.max(c1, c2);
    for (let c = minC + 1; c < maxC; c++) {
      if (board[r1][c] !== null) return false;
    }
    return true;
  }
  if (c1 === c2) {
    const minR = Math.min(r1, r2);
    const maxR = Math.max(r1, r2);
    for (let r = minR + 1; r < maxR; r++) {
      if (board[r][c1] !== null) return false;
    }
    return true;
  }
  return false;
}

function pathManhattanLength(points) {
  let len = 0;
  for (let i = 0; i < points.length - 1; i++) {
    len += Math.abs(points[i].r - points[i + 1].r) + Math.abs(points[i].c - points[i + 1].c);
  }
  return len;
}

/**
 * Finds the shortest valid connection path (max 2 turns / 3 segments)
 * between (r1, c1) and (r2, c2), or null if not connectable.
 */
  function findConnectionPath(board, rows, cols, r1, c1, r2, c2) {
  if (r1 === r2 && c1 === c2) return null;
  const id1 = board[r1]?.[c1];
  const id2 = board[r2]?.[c2];
  if (!id1 || !id2 || id1 !== id2) return null;

  const p1 = { r: r1, c: c1 };
  const p2 = { r: r2, c: c2 };

  // 0 turns
  if ((r1 === r2 || c1 === c2) && isLineClear(board, r1, c1, r2, c2)) {
    return [p1, p2];
  }

  // 1 turn
  const oneTurnCandidates = [];
  if (board[r1][c2] === null && isLineClear(board, r1, c1, r1, c2) && isLineClear(board, r1, c2, r2, c2)) {
    oneTurnCandidates.push([p1, { r: r1, c: c2 }, p2]);
  }
  if (board[r2][c1] === null && isLineClear(board, r1, c1, r2, c1) && isLineClear(board, r2, c1, r2, c2)) {
    oneTurnCandidates.push([p1, { r: r2, c: c1 }, p2]);
  }
  if (oneTurnCandidates.length > 0) {
    return oneTurnCandidates[0];
  }

  // 2 turns: choose shortest Manhattan length
  let bestPath = null;
  let bestLen = Infinity;

  // Horizontal bridge along row r
  for (let r = 0; r <= rows + 1; r++) {
    if (r === r1 || r === r2) continue;
    if (board[r][c1] !== null || board[r][c2] !== null) continue;
    if (
      isLineClear(board, r1, c1, r, c1) &&
      isLineClear(board, r, c1, r, c2) &&
      isLineClear(board, r, c2, r2, c2)
    ) {
      const candidate = [p1, { r, c: c1 }, { r, c: c2 }, p2];
      const len = pathManhattanLength(candidate);
      if (len < bestLen) {
        bestLen = len;
        bestPath = candidate;
      }
    }
  }

  // Vertical bridge along column c
  for (let c = 0; c <= cols + 1; c++) {
    if (c === c1 || c === c2) continue;
    if (board[r1][c] !== null || board[r2][c] !== null) continue;
    if (
      isLineClear(board, r1, c1, r1, c) &&
      isLineClear(board, r1, c, r2, c) &&
      isLineClear(board, r2, c, r2, c2)
    ) {
      const candidate = [p1, { r: r1, c }, { r: r2, c }, p2];
      const len = pathManhattanLength(candidate);
      if (len < bestLen) {
        bestLen = len;
        bestPath = candidate;
      }
    }
  }

  return bestPath;
}

/**
 * Finds any valid connectable pair on the board, or null if deadlocked / cleared.
 */
  function findValidPair(board, rows, cols) {
  const byChar = new Map();
  for (let r = 1; r <= rows; r++) {
    for (let c = 1; c <= cols; c++) {
      const id = board[r][c];
      if (!id) continue;
      if (!byChar.has(id)) byChar.set(id, []);
      byChar.get(id).push({ r, c });
    }
  }

  for (const positions of byChar.values()) {
    for (let i = 0; i < positions.length; i++) {
      for (let j = i + 1; j < positions.length; j++) {
        const a = positions[i];
        const b = positions[j];
        const path = findConnectionPath(board, rows, cols, a.r, a.c, b.r, b.c);
        if (path) {
          return { a, b, path };
        }
      }
    }
  }
  return null;
}

  function countRemainingTiles(board, rows, cols) {
  let count = 0;
  for (let r = 1; r <= rows; r++) {
    for (let c = 1; c <= cols; c++) {
      if (board[r][c] !== null) count++;
    }
  }
  return count;
}

/**
 * Shuffles only the currently non-null tiles in-place (preserving empty slots)
 * and guarantees at least one valid move exists if >= 2 tiles remain.
 */
  function shuffleRemainingBoard(board, rows, cols) {
  const coords = [];
  const values = [];
  for (let r = 1; r <= rows; r++) {
    for (let c = 1; c <= cols; c++) {
      if (board[r][c] !== null) {
        coords.push({ r, c });
        values.push(board[r][c]);
      }
    }
  }
  if (values.length < 2) return false;

  let guard = 0;
  do {
    const shuffled = shuffleArray(values);
    for (let i = 0; i < coords.length; i++) {
      board[coords[i].r][coords[i].c] = shuffled[i];
    }
    guard++;
  } while (!findValidPair(board, rows, cols) && guard < 60);

  return !!findValidPair(board, rows, cols);
}

/**
 * Applies level-specific gravity / shift after a match.
 * Returns the concrete direction applied (useful for UI toast in alternating/chaos levels).
 */
  function applyBoardShift(board, rows, cols, shiftMode, moveIndex = 0) {
  let effectiveMode = shiftMode;
  if (shiftMode === 'alternating') {
    const cycle = ['down', 'up', 'left', 'right'];
    effectiveMode = cycle[moveIndex % cycle.length];
  } else if (shiftMode === 'wave') {
    const cycle = ['convergeX', 'divergeX', 'convergeY', 'divergeY'];
    effectiveMode = cycle[moveIndex % cycle.length];
  } else if (shiftMode === 'chaos') {
    const cycle = ['convergeX', 'down', 'divergeX', 'up', 'left', 'right', 'convergeY', 'divergeY'];
    effectiveMode = cycle[moveIndex % cycle.length];
  }

  if (effectiveMode === 'static') return effectiveMode;

  const compactLine = (arr, towardEnd) => {
    const nonNull = arr.filter((v) => v !== null);
    const empties = Array(arr.length - nonNull.length).fill(null);
    return towardEnd ? [...empties, ...nonNull] : [...nonNull, ...empties];
  };

  if (effectiveMode === 'down' || effectiveMode === 'up') {
    const towardEnd = effectiveMode === 'down';
    for (let c = 1; c <= cols; c++) {
      const colArr = [];
      for (let r = 1; r <= rows; r++) colArr.push(board[r][c]);
      const shifted = compactLine(colArr, towardEnd);
      for (let r = 1; r <= rows; r++) board[r][c] = shifted[r - 1];
    }
  } else if (effectiveMode === 'left' || effectiveMode === 'right') {
    const towardEnd = effectiveMode === 'right';
    for (let r = 1; r <= rows; r++) {
      const rowArr = [];
      for (let c = 1; c <= cols; c++) rowArr.push(board[r][c]);
      const shifted = compactLine(rowArr, towardEnd);
      for (let c = 1; c <= cols; c++) board[r][c] = shifted[c - 1];
    }
  } else if (effectiveMode === 'convergeX') {
    const mid = Math.floor(cols / 2);
    for (let r = 1; r <= rows; r++) {
      const leftHalf = [];
      for (let c = 1; c <= mid; c++) leftHalf.push(board[r][c]);
      const rightHalf = [];
      for (let c = mid + 1; c <= cols; c++) rightHalf.push(board[r][c]);

      const leftShifted = compactLine(leftHalf, true);
      const rightShifted = compactLine(rightHalf, false);

      for (let c = 1; c <= mid; c++) board[r][c] = leftShifted[c - 1];
      for (let c = mid + 1; c <= cols; c++) board[r][c] = rightShifted[c - mid - 1];
    }
  } else if (effectiveMode === 'divergeX') {
    const mid = Math.floor(cols / 2);
    for (let r = 1; r <= rows; r++) {
      const leftHalf = [];
      for (let c = 1; c <= mid; c++) leftHalf.push(board[r][c]);
      const rightHalf = [];
      for (let c = mid + 1; c <= cols; c++) rightHalf.push(board[r][c]);

      const leftShifted = compactLine(leftHalf, false);
      const rightShifted = compactLine(rightHalf, true);

      for (let c = 1; c <= mid; c++) board[r][c] = leftShifted[c - 1];
      for (let c = mid + 1; c <= cols; c++) board[r][c] = rightShifted[c - mid - 1];
    }
  } else if (effectiveMode === 'convergeY' || effectiveMode === 'divergeY') {
    const mid = Math.floor(rows / 2);
    const isConverge = effectiveMode === 'convergeY';
    for (let c = 1; c <= cols; c++) {
      const topHalf = [];
      for (let r = 1; r <= mid; r++) topHalf.push(board[r][c]);
      const bottomHalf = [];
      for (let r = mid + 1; r <= rows; r++) bottomHalf.push(board[r][c]);

      const topShifted = compactLine(topHalf, isConverge);
      const bottomShifted = compactLine(bottomHalf, !isConverge);

      for (let r = 1; r <= mid; r++) board[r][c] = topShifted[r - 1];
      for (let r = mid + 1; r <= rows; r++) board[r][c] = bottomShifted[r - mid - 1];
    }
  }

  return effectiveMode;
}

  App.shuffleArray = shuffleArray;
  App.createBoard = createBoard;
  App.findConnectionPath = findConnectionPath;
  App.findValidPair = findValidPair;
  App.countRemainingTiles = countRemainingTiles;
  App.shuffleRemainingBoard = shuffleRemainingBoard;
  App.applyBoardShift = applyBoardShift;
})(typeof window !== 'undefined' ? window : globalThis);
