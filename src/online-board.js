const { findConnectionPath, applyBoardShift } = window.PikachuApp;

// Only the board and local selection are predicted. Scores, time, shuffles and
// results always come from the room. WebSocket delivers replies in input order.
export class OnlineBoard {
  pending = [];
  sequence = 0;

  constructor(snapshot, playerId, shift) {
    this.roundId = snapshot.roundId;
    this.playerId = playerId;
    this.shift = shift;
    this.rows = snapshot.rows;
    this.cols = snapshot.cols;
    this.base = snapshot.board;
    this.moves = snapshot.moveCount;
    this.selected = snapshot.players[playerId].selected;
  }

  enqueue(board, selected, target, keyboard) {
    const input = {
      roundId: this.roundId,
      inputId: ++this.sequence,
      ...target,
      keyboard,
      tile: target && board[target.r][target.c],
      from: selected && { ...selected, tile: board[selected.r][selected.c] },
    };
    this.pending.push(input);
    return input;
  }

  confirm(msg) {
    const own = msg.playerId === this.playerId;
    let acknowledged;
    if (own && msg.inputId != null) {
      const index = this.pending.findIndex(i => i.inputId === msg.inputId);
      if (index >= 0) acknowledged = this.pending.splice(0, index + 1).pop();
    }
    if (msg.board) this.base = msg.board;
    if (msg.type === 'match_ok') this.moves++;
    if (msg.type === 'input_sync') this.moves = msg.moveCount;
    if (msg.players) this.selected = msg.players[this.playerId].selected;
    if (own && msg.type === 'selection_update') this.selected = msg.selected;
    if (msg.type === 'board_shuffled') this.selected = null;
    return acknowledged;
  }

  project() {
    let board = this.base;
    let selected = this.selected;
    let moves = this.moves;
    let path;
    for (const input of this.pending) {
      const {r, c, tile, from} = input;
      path = null;
      if (!tile || board[r][c] !== tile) {
        selected = null;
        continue;
      }
      if (!from) {
        selected = {r, c};
        continue;
      }
      const valid = selected?.r === from.r && selected.c === from.c &&
        board[from.r][from.c] === from.tile;
      selected = null;
      if (!valid) continue;
      path = findConnectionPath(board, this.rows, this.cols, from.r, from.c, r, c);
      if (!path) continue;
      if (board === this.base) board = board.map(row => row.slice());
      board[r][c] = board[from.r][from.c] = null;
      applyBoardShift(board, this.rows, this.cols, this.shift, moves++);
    }
    return { board, selected, path };
  }
}
