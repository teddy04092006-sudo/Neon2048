import './style.css';
import { createInitialState, move, undoMove } from './engine/board';
import type { Direction, GameState } from './engine/types';

const STORAGE_KEY = 'neon-2048-best';

const boardEl = document.getElementById('board')!;
const scoreEl = document.getElementById('score')!;
const bestEl = document.getElementById('best')!;
const movesEl = document.getElementById('moves')!;
const undoBtn = document.getElementById('undo-btn') as HTMLButtonElement;
const newBtn = document.getElementById('new-btn') as HTMLButtonElement;
const overlay = document.getElementById('overlay')!;
const overlayTitle = document.getElementById('overlay-title')!;
const overlayDesc = document.getElementById('overlay-desc')!;
const retryBtn = document.getElementById('retry-btn') as HTMLButtonElement;

let state: GameState = createInitialState(4, Number(localStorage.getItem(STORAGE_KEY) || '0'));

function render(): void {
  scoreEl.textContent = String(state.score);
  bestEl.textContent = String(state.bestScore);
  movesEl.textContent = String(state.moves);
  undoBtn.disabled = state.history.length === 0;
  localStorage.setItem(STORAGE_KEY, String(state.bestScore));

  boardEl.innerHTML = '';
  for (const row of state.grid) {
    for (const val of row) {
      const cell = document.createElement('div');
      cell.className = 'tile';
      if (val > 0) {
        cell.dataset.val = String(val);
        cell.textContent = String(val);
      }
      boardEl.appendChild(cell);
    }
  }

  if (state.over) {
    overlayTitle.textContent = state.won ? '2048 REACHED!' : 'GAME OVER';
    overlayDesc.textContent = `Final Score: ${state.score} in ${state.moves} moves.`;
    overlay.classList.remove('hidden');
  } else {
    overlay.classList.add('hidden');
  }
}

function handleMove(dir: Direction): void {
  if (move(state, dir)) {
    render();
  }
}

function resetGame(): void {
  state = createInitialState(4, state.bestScore);
  render();
}

undoBtn.addEventListener('click', () => {
  if (undoMove(state)) render();
});
newBtn.addEventListener('click', resetGame);
retryBtn.addEventListener('click', resetGame);

const KEY_MAP: Record<string, Direction> = {
  ArrowUp: 'up',
  KeyW: 'up',
  ArrowDown: 'down',
  KeyS: 'down',
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
};

window.addEventListener('keydown', (e) => {
  const dir = KEY_MAP[e.code];
  if (dir) {
    e.preventDefault();
    handleMove(dir);
  } else if (e.code === 'KeyZ') {
    if (undoMove(state)) render();
  } else if (e.code === 'KeyR') {
    resetGame();
  }
});

let touchStartX = 0;
let touchStartY = 0;
boardEl.addEventListener('touchstart', (e) => {
  touchStartX = e.touches[0].clientX;
  touchStartY = e.touches[0].clientY;
});
boardEl.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - touchStartX;
  const dy = e.changedTouches[0].clientY - touchStartY;
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 24) return;
  if (Math.abs(dx) > Math.abs(dy)) {
    handleMove(dx > 0 ? 'right' : 'left');
  } else {
    handleMove(dy > 0 ? 'down' : 'up');
  }
});

render();
