import test from "node:test";
import assert from "node:assert/strict";
import {
  DIRECTIONS,
  createGameState,
  setDirection,
  stepGame,
  startGame,
} from "../game-logic.js";

function makeState() {
  return createGameState({ seed: 42, gridSize: 5 });
}

test("step moves snake forward", () => {
  const game = makeState();
  startGame(game);
  const before = { ...game.snake[0] };
  stepGame(game);
  assert.equal(game.snake[0].x, before.x + 1);
  assert.equal(game.snake[0].y, before.y);
});

test("snake grows when eating food", () => {
  const game = makeState();
  startGame(game);
  const head = game.snake[0];
  game.food = { x: head.x + 1, y: head.y };
  const lengthBefore = game.snake.length;
  stepGame(game);
  assert.equal(game.snake.length, lengthBefore + 1);
  assert.equal(game.score, 1);
});

test("collision with wall triggers gameover", () => {
  const game = makeState();
  startGame(game);
  game.snake = [{ x: 4, y: 2 }];
  stepGame(game);
  assert.equal(game.mode, "gameover");
});

test("self collision triggers gameover", () => {
  const game = makeState();
  startGame(game);
  game.snake = [
    { x: 2, y: 2 },
    { x: 2, y: 3 },
    { x: 1, y: 3 },
    { x: 1, y: 2 },
    { x: 1, y: 1 },
  ];
  game.direction = { ...DIRECTIONS.left };
  game.pendingDirection = { ...DIRECTIONS.left };
  stepGame(game);
  assert.equal(game.mode, "gameover");
});

test("cannot reverse direction directly", () => {
  const game = makeState();
  startGame(game);
  setDirection(game, DIRECTIONS.left);
  stepGame(game);
  assert.equal(game.direction.x, 1);
  assert.equal(game.direction.y, 0);
});
