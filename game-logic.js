const DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

function makeRng(seed) {
  let value = seed % 2147483647;
  if (value <= 0) value += 2147483646;
  return () => (value = (value * 16807) % 2147483647) / 2147483647;
}

function createGameState({ seed = Date.now(), gridSize = 20 } = {}) {
  const rng = makeRng(seed);
  const mid = Math.floor(gridSize / 2);
  const snake = [
    { x: mid + 1, y: mid },
    { x: mid, y: mid },
    { x: mid - 1, y: mid },
  ];

  const state = {
    gridSize,
    rng,
    mode: "ready",
    score: 0,
    direction: { ...DIRECTIONS.right },
    pendingDirection: { ...DIRECTIONS.right },
    snake,
    food: null,
  };

  state.food = spawnFood(state);
  return state;
}

function spawnFood(game) {
  const empty = [];
  for (let y = 0; y < game.gridSize; y += 1) {
    for (let x = 0; x < game.gridSize; x += 1) {
      if (!game.snake.some((segment) => segment.x === x && segment.y === y)) {
        empty.push({ x, y });
      }
    }
  }
  if (empty.length === 0) return null;
  const index = Math.floor(game.rng() * empty.length);
  return empty[index];
}

function isOpposite(a, b) {
  return a.x === -b.x && a.y === -b.y;
}

function setDirection(game, nextDir) {
  if (game.mode !== "playing") return;
  if (!isOpposite(nextDir, game.direction)) {
    game.pendingDirection = { ...nextDir };
  }
}

function applyPendingDirection(game) {
  if (!isOpposite(game.pendingDirection, game.direction)) {
    game.direction = { ...game.pendingDirection };
  }
}

function stepGame(game) {
  if (game.mode !== "playing") return game;

  applyPendingDirection(game);

  const head = game.snake[0];
  const next = {
    x: head.x + game.direction.x,
    y: head.y + game.direction.y,
  };

  if (next.x < 0 || next.x >= game.gridSize || next.y < 0 || next.y >= game.gridSize) {
    game.mode = "gameover";
    return game;
  }

  if (game.snake.some((segment) => segment.x === next.x && segment.y === next.y)) {
    game.mode = "gameover";
    return game;
  }

  game.snake.unshift(next);

  if (game.food && next.x === game.food.x && next.y === game.food.y) {
    game.score += 1;
    game.food = spawnFood(game);
  } else {
    game.snake.pop();
  }

  return game;
}

function startGame(game) {
  if (game.mode === "playing") return game;
  game.mode = "playing";
  return game;
}

function resetGame(game, { seed = Date.now() } = {}) {
  const fresh = createGameState({ seed, gridSize: game.gridSize });
  Object.assign(game, fresh);
  return game;
}

export {
  DIRECTIONS,
  createGameState,
  spawnFood,
  setDirection,
  stepGame,
  startGame,
  resetGame,
  isOpposite,
};
