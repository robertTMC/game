import {
  DIRECTIONS,
  createGameState,
  setDirection,
  startGame,
  resetGame,
  stepGame,
} from "./game-logic.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const statusEl = document.getElementById("status");
const touchControls = document.getElementById("touch-controls");

const GRID_SIZE = 20;
const CELL_SIZE = canvas.width / GRID_SIZE;
const TICK_MS = 120;

let state = createGameState({ seed: Date.now(), gridSize: GRID_SIZE });
let accumulator = 0;
let lastTimestamp = null;

function updateHud() {
  scoreEl.textContent = String(state.score);
  if (state.mode === "ready") {
    statusEl.textContent = "Press Space to start";
  } else if (state.mode === "playing") {
    statusEl.textContent = "";
  } else {
    statusEl.textContent = "Game over. Press Space to restart";
  }
}

function drawCell(x, y, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x * CELL_SIZE, y * CELL_SIZE, CELL_SIZE, CELL_SIZE);
}

function renderGrid() {
  ctx.strokeStyle = "#e6e0d8";
  ctx.lineWidth = 1;
  for (let i = 0; i <= GRID_SIZE; i += 1) {
    const pos = i * CELL_SIZE;
    ctx.beginPath();
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, canvas.height);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, pos);
    ctx.lineTo(canvas.width, pos);
    ctx.stroke();
  }
}

function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  renderGrid();

  if (state.food) {
    drawCell(state.food.x, state.food.y, "#d24b35");
  }

  state.snake.forEach((segment, index) => {
    drawCell(segment.x, segment.y, index === 0 ? "#1e5f41" : "#2f6f4e");
  });

  if (state.mode === "ready" || state.mode === "gameover") {
    ctx.fillStyle = "rgba(31, 30, 28, 0.85)";
    ctx.font = "20px Georgia";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const message = state.mode === "ready" ? "Press Space" : "Game Over";
    ctx.fillText(message, canvas.width / 2, canvas.height / 2);
  }
}

function tick() {
  stepGame(state);
  updateHud();
}

function gameLoop(timestamp) {
  if (lastTimestamp === null) lastTimestamp = timestamp;
  const delta = timestamp - lastTimestamp;
  lastTimestamp = timestamp;

  if (state.mode === "playing") {
    accumulator += delta;
    while (accumulator >= TICK_MS) {
      tick();
      accumulator -= TICK_MS;
    }
  }

  render();
  requestAnimationFrame(gameLoop);
}

function handleKey(event) {
  const key = event.key.toLowerCase();
  if (key === "arrowup" || key === "w") setDirection(state, DIRECTIONS.up);
  if (key === "arrowdown" || key === "s") setDirection(state, DIRECTIONS.down);
  if (key === "arrowleft" || key === "a") setDirection(state, DIRECTIONS.left);
  if (key === "arrowright" || key === "d") setDirection(state, DIRECTIONS.right);
  if (key === " ") {
    if (state.mode === "playing") return;
    resetGame(state, { seed: Date.now() });
    startGame(state);
    updateHud();
  }
  if (key === "r") {
    resetGame(state, { seed: Date.now() });
    startGame(state);
    updateHud();
  }
  if (key === "f") toggleFullscreen();
}

function toggleFullscreen() {
  if (!document.fullscreenElement) {
    canvas.requestFullscreen?.();
  } else {
    document.exitFullscreen?.();
  }
}

document.addEventListener("keydown", handleKey);

document.addEventListener("fullscreenchange", () => {
  render();
});

const touchSupported = window.matchMedia("(pointer: coarse)").matches;
if (touchSupported) {
  touchControls.classList.add("is-visible");
  touchControls.setAttribute("aria-hidden", "false");
  touchControls.querySelectorAll("button").forEach((button) => {
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      const dir = button.getAttribute("data-dir");
      if (dir && DIRECTIONS[dir]) setDirection(state, DIRECTIONS[dir]);
    });
  });
}

window.render_game_to_text = () => {
  const payload = {
    mode: state.mode,
    origin: "grid origin at top-left (0,0), x increases right, y increases down",
    grid: { cols: GRID_SIZE, rows: GRID_SIZE },
    snake: state.snake.map((segment) => ({ x: segment.x, y: segment.y })),
    direction: { ...state.direction },
    food: state.food ? { ...state.food } : null,
    score: state.score,
  };
  return JSON.stringify(payload);
};

window.advanceTime = (ms) => {
  const steps = Math.max(1, Math.round(ms / TICK_MS));
  for (let i = 0; i < steps; i += 1) tick();
  render();
};

updateHud();
render();
requestAnimationFrame(gameLoop);
