import {
  PLAYER_1,
  PLAYER_2,
  createGameState,
  dropDisc,
  canUndo,
  undoMove
} from './engine/game.js';
import { chooseAiMove } from './engine/ai.js';
import { BoardView } from './ui/boardView.js';
import { ControlsView } from './ui/controlsView.js';

const AI_THINK_DELAY_MS = 350;
const DROP_LOCK_MS = 180;

const boardEl = document.getElementById('board');
const previewsEl = document.getElementById('column-previews');
const feedbackEl = document.getElementById('feedback-text');
const statusTextEl = document.getElementById('status-text');
const statusDiscEl = document.getElementById('status-disc');

let gameState = createGameState();
let modeConfig = { mode: 'local_2p', difficulty: 'medium' };
let scores = { player1: 0, player2: 0, draws: 0 };
let isInputLocked = false;
let aiTimerId = null;
let dropLockTimerId = null;

const boardView = new BoardView({
  boardEl,
  previewsEl,
  feedbackEl,
  onColumnSelect: handleColumnSelect
});

const controlsView = new ControlsView({
  modeSelectEl: document.getElementById('mode-select'),
  difficultySelectEl: document.getElementById('difficulty-select'),
  p2LabelEl: document.getElementById('p2-label'),
  scoreP1El: document.getElementById('score-p1'),
  scoreP2El: document.getElementById('score-p2'),
  scoreDrawsEl: document.getElementById('score-draws'),
  undoBtnEl: document.getElementById('undo-btn'),
  newRoundBtnEl: document.getElementById('new-round-btn'),
  resetScoresBtnEl: document.getElementById('reset-scores-btn'),
  onModeChange: handleModeChange,
  onDifficultyChange: handleDifficultyChange,
  onUndo: handleUndo,
  onNewRound: startNewRound,
  onResetScores: handleResetScores
});

function clearTimers() {
  if (aiTimerId !== null) {
    clearTimeout(aiTimerId);
    aiTimerId = null;
  }
  if (dropLockTimerId !== null) {
    clearTimeout(dropLockTimerId);
    dropLockTimerId = null;
  }
}

function getPlayerLabel(player) {
  if (player === PLAYER_1) {
    return modeConfig.mode === 'vs_ai' ? 'Your' : 'Player 1 (Red)';
  }
  return modeConfig.mode === 'vs_ai' ? 'Computer' : 'Player 2 (Yellow)';
}

function renderStatus() {
  if (gameState.status === 'won') {
    const winnerName =
      gameState.winner === PLAYER_1
        ? modeConfig.mode === 'vs_ai'
          ? 'You Win!'
          : 'Player 1 (Red) Wins!'
        : modeConfig.mode === 'vs_ai'
          ? 'Computer Wins!'
          : 'Player 2 (Yellow) Wins!';
    statusTextEl.textContent = winnerName;
    statusDiscEl.className = `status-disc ${gameState.winner === PLAYER_2 ? 'p2' : ''}`;
    return;
  }

  if (gameState.status === 'draw') {
    statusTextEl.textContent = "It's a Draw!";
    statusDiscEl.className = 'status-disc neutral';
    return;
  }

  if (modeConfig.mode === 'vs_ai' && gameState.currentPlayer === PLAYER_2) {
    statusTextEl.textContent = 'Computer is thinking...';
    statusDiscEl.className = 'status-disc p2';
    return;
  }

  if (modeConfig.mode === 'vs_ai') {
    statusTextEl.textContent = 'Your Turn (Red)';
    statusDiscEl.className = 'status-disc';
  } else {
    statusTextEl.textContent = `${getPlayerLabel(gameState.currentPlayer)}'s Turn`;
    statusDiscEl.className = `status-disc ${gameState.currentPlayer === PLAYER_2 ? 'p2' : ''}`;
  }
}

function recordOutcomeIfEnded() {
  if (gameState.status === 'won') {
    if (gameState.winner === PLAYER_1) scores.player1 += 1;
    else scores.player2 += 1;
  } else if (gameState.status === 'draw') {
    scores.draws += 1;
  }
}

function renderAll({ lastMove = null } = {}) {
  const aiTurn = modeConfig.mode === 'vs_ai' && gameState.currentPlayer === PLAYER_2;
  const interactive = gameState.status === 'in_progress' && !isInputLocked && !aiTurn;

  boardView.render(gameState, { lastMove, interactive });
  controlsView.render({
    modeConfig,
    scores,
    undoEnabled: canUndo(gameState, modeConfig.mode),
    controlsLocked: isInputLocked || aiTurn
  });
  renderStatus();
}

function scheduleAiTurn() {
  if (
    modeConfig.mode !== 'vs_ai' ||
    gameState.status !== 'in_progress' ||
    gameState.currentPlayer !== PLAYER_2
  ) {
    return;
  }

  isInputLocked = true;
  renderAll();

  aiTimerId = setTimeout(() => {
    aiTimerId = null;
    if (gameState.status !== 'in_progress' || modeConfig.mode !== 'vs_ai') {
      isInputLocked = false;
      renderAll();
      return;
    }

    const aiCol = chooseAiMove(gameState, modeConfig.difficulty);
    const aiResult = dropDisc(gameState, aiCol);
    isInputLocked = false;

    if (aiResult.ok) {
      gameState = aiResult.state;
      recordOutcomeIfEnded();
      renderAll({ lastMove: aiResult.move });
    } else {
      renderAll();
    }
  }, AI_THINK_DELAY_MS);
}

function handleColumnSelect(col) {
  if (isInputLocked || gameState.status !== 'in_progress') {
    return;
  }
  if (modeConfig.mode === 'vs_ai' && gameState.currentPlayer === PLAYER_2) {
    return;
  }

  const result = dropDisc(gameState, col);
  if (!result.ok) {
    if (result.reason === 'COLUMN_FULL') {
      boardView.showFeedback(`Column ${col + 1} is full — pick another column.`);
    }
    return;
  }

  boardView.showFeedback('');
  gameState = result.state;
  recordOutcomeIfEnded();

  if (modeConfig.mode === 'vs_ai' && gameState.status === 'in_progress') {
    renderAll({ lastMove: result.move });
    scheduleAiTurn();
    return;
  }

  // Brief input lock to guard against accidental rapid double-taps
  isInputLocked = true;
  renderAll({ lastMove: result.move });
  dropLockTimerId = setTimeout(() => {
    dropLockTimerId = null;
    isInputLocked = false;
    renderAll();
  }, DROP_LOCK_MS);
}

function handleUndo() {
  if (isInputLocked) return;
  const count = modeConfig.mode === 'vs_ai' ? 2 : 1;
  const result = undoMove(gameState, count);
  if (!result.ok) return;

  boardView.showFeedback('');
  gameState = result.state;
  renderAll();
}

function startNewRound() {
  clearTimers();
  isInputLocked = false;
  gameState = createGameState();
  boardView.showFeedback('');
  renderAll();
}

function handleModeChange(newMode) {
  clearTimers();
  isInputLocked = false;
  modeConfig = { ...modeConfig, mode: newMode };
  scores = { player1: 0, player2: 0, draws: 0 };
  gameState = createGameState();
  boardView.showFeedback('');
  renderAll();
}

function handleDifficultyChange(newDifficulty) {
  clearTimers();
  isInputLocked = false;
  modeConfig = { ...modeConfig, difficulty: newDifficulty };
  gameState = createGameState();
  boardView.showFeedback('');
  renderAll();
}

function handleResetScores() {
  scores = { player1: 0, player2: 0, draws: 0 };
  renderAll();
}

renderAll();
