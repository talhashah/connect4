import { ROWS, COLS, PLAYER_1, PLAYER_2 } from '../engine/game.js';

/**
 * Renders the 7x6 Connect 4 board, column previews, and handles pointer + keyboard input.
 */
export class BoardView {
  constructor({ boardEl, previewsEl, feedbackEl, onColumnSelect }) {
    this.boardEl = boardEl;
    this.previewsEl = previewsEl;
    this.feedbackEl = feedbackEl;
    this.onColumnSelect = onColumnSelect;
    this.focusedCol = 3;
    this.cells = [];
    this.previewSlots = [];
    this.feedbackTimer = null;

    this._buildGrid();
    this._bindEvents();
  }

  _buildGrid() {
    this.previewsEl.innerHTML = '';
    for (let col = 0; col < COLS; col++) {
      const slot = document.createElement('div');
      slot.className = 'preview-slot';
      const disc = document.createElement('span');
      disc.className = 'preview-disc disc-p1';
      slot.appendChild(disc);
      this.previewsEl.appendChild(slot);
      this.previewSlots.push(slot);
    }

    this.boardEl.innerHTML = '';
    for (let row = 0; row < ROWS; row++) {
      const rowCells = [];
      for (let col = 0; col < COLS; col++) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cell-btn';
        btn.dataset.row = String(row);
        btn.dataset.col = String(col);
        btn.setAttribute('role', 'gridcell');
        btn.setAttribute('aria-label', `Column ${col + 1}, Row ${row + 1}, empty`);
        btn.tabIndex = -1;
        this.boardEl.appendChild(btn);
        rowCells.push(btn);
      }
      this.cells.push(rowCells);
    }
  }

  _bindEvents() {
    this.boardEl.addEventListener('click', (event) => {
      const btn = event.target.closest('.cell-btn');
      if (!btn) return;
      const col = Number(btn.dataset.col);
      this.focusedCol = col;
      this.onColumnSelect(col);
    });

    this.boardEl.addEventListener('pointermove', (event) => {
      const btn = event.target.closest('.cell-btn');
      if (!btn) return;
      const col = Number(btn.dataset.col);
      if (col !== this.focusedCol) {
        this.focusedCol = col;
        this._updateColumnHighlight();
      }
    });

    this.boardEl.addEventListener('pointerleave', () => {
      this._clearPreviews();
    });

    this.boardEl.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        this.focusedCol = (this.focusedCol + COLS - 1) % COLS;
        this._updateColumnHighlight();
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        this.focusedCol = (this.focusedCol + 1) % COLS;
        this._updateColumnHighlight();
      } else if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        this.onColumnSelect(this.focusedCol);
      } else if (event.key >= '1' && event.key <= '7') {
        event.preventDefault();
        const col = Number(event.key) - 1;
        this.focusedCol = col;
        this._updateColumnHighlight();
        this.onColumnSelect(col);
      }
    });
  }

  _clearPreviews() {
    for (const slot of this.previewSlots) {
      slot.classList.remove('active');
    }
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        this.cells[r][c].classList.remove('col-focused');
      }
    }
  }

  _updateColumnHighlight(currentPlayer = this._lastPlayer || PLAYER_1, interactive = this._lastInteractive ?? true) {
    this._clearPreviews();
    if (!interactive) return;

    const slot = this.previewSlots[this.focusedCol];
    if (slot) {
      const disc = slot.querySelector('.preview-disc');
      disc.className = `preview-disc ${currentPlayer === PLAYER_2 ? 'disc-p2' : 'disc-p1'}`;
      slot.classList.add('active');
    }

    for (let r = 0; r < ROWS; r++) {
      this.cells[r][this.focusedCol].classList.add('col-focused');
    }
  }

  showFeedback(message) {
    if (this.feedbackTimer) {
      clearTimeout(this.feedbackTimer);
    }
    this.feedbackEl.textContent = message;
    if (message) {
      this.feedbackTimer = setTimeout(() => {
        this.feedbackEl.textContent = '';
      }, 1800);
    }
  }

  render(state, { lastMove = null, interactive = true } = {}) {
    this._lastPlayer = state.currentPlayer;
    this._lastInteractive = interactive;

    const winningKeys = new Set(state.winningCells.map((c) => `${c.row},${c.col}`));

    for (let row = 0; row < ROWS; row++) {
      for (let col = 0; col < COLS; col++) {
        const val = state.grid[row][col];
        const btn = this.cells[row][col];
        const isWinning = winningKeys.has(`${row},${col}`);
        btn.classList.toggle('winning', isWinning);
        btn.disabled = !interactive;

        const ownerLabel = val === PLAYER_1 ? 'Red' : val === PLAYER_2 ? 'Yellow' : 'empty';
        btn.setAttribute('aria-label', `Column ${col + 1}, Row ${row + 1}, ${ownerLabel}`);

        const existingDisc = btn.firstElementChild;
        if (val === 0) {
          if (existingDisc) btn.innerHTML = '';
        } else {
          const discClass = val === PLAYER_1 ? 'disc-p1' : 'disc-p2';
          const isNewDrop = lastMove && lastMove.row === row && lastMove.col === col;

          if (!existingDisc || !existingDisc.classList.contains(discClass) || isNewDrop) {
            btn.innerHTML = '';
            const disc = document.createElement('span');
            disc.className = `disc ${discClass}${isNewDrop ? ' drop-in' : ''}`;
            if (isNewDrop) {
              disc.style.setProperty('--drop-rows', String(row + 1));
            }
            btn.appendChild(disc);
          }
        }
      }
    }

    this._updateColumnHighlight(state.currentPlayer, interactive);
  }
}
