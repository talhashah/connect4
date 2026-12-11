/**
 * Manages mode/difficulty controls, session scoreboard, Undo, and Reset Scores UI.
 */
export class ControlsView {
  constructor({
    modeSelectEl,
    difficultySelectEl,
    p2LabelEl,
    scoreP1El,
    scoreP2El,
    scoreDrawsEl,
    undoBtnEl,
    newRoundBtnEl,
    resetScoresBtnEl,
    onModeChange,
    onDifficultyChange,
    onUndo,
    onNewRound,
    onResetScores
  }) {
    this.modeSelectEl = modeSelectEl;
    this.difficultySelectEl = difficultySelectEl;
    this.p2LabelEl = p2LabelEl;
    this.scoreP1El = scoreP1El;
    this.scoreP2El = scoreP2El;
    this.scoreDrawsEl = scoreDrawsEl;
    this.undoBtnEl = undoBtnEl;
    this.newRoundBtnEl = newRoundBtnEl;
    this.resetScoresBtnEl = resetScoresBtnEl;

    this.modeSelectEl.addEventListener('change', () => {
      onModeChange(this.modeSelectEl.value);
    });

    this.difficultySelectEl.addEventListener('change', () => {
      onDifficultyChange(this.difficultySelectEl.value);
    });

    this.undoBtnEl.addEventListener('click', onUndo);
    this.newRoundBtnEl.addEventListener('click', onNewRound);
    this.resetScoresBtnEl.addEventListener('click', onResetScores);
  }

  render({ modeConfig, scores, undoEnabled, controlsLocked = false }) {
    const isAi = modeConfig.mode === 'vs_ai';
    this.modeSelectEl.value = modeConfig.mode;
    this.difficultySelectEl.value = modeConfig.difficulty;
    this.difficultySelectEl.hidden = !isAi;
    this.p2LabelEl.textContent = isAi ? 'Computer' : 'Player 2';

    this.scoreP1El.textContent = String(scores.player1);
    this.scoreP2El.textContent = String(scores.player2);
    this.scoreDrawsEl.textContent = String(scores.draws);

    this.undoBtnEl.disabled = !undoEnabled || controlsLocked;
  }
}
