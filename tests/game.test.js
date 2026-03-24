import test from "node:test";
import assert from "node:assert/strict";

import {
  collidesWithSnake,
  createInitialState,
  isOutOfBounds,
  placeFood,
  setDirection,
  stepGame
} from "../src/game.js";

test("snake advances one tile in the current direction", () => {
  const state = createInitialState({ size: 8 }, () => 0);
  const nextState = stepGame({ ...state, status: "running" }, () => 0);

  assert.deepEqual(nextState.snake[0], { x: 5, y: 4 });
  assert.equal(nextState.snake.length, state.snake.length);
});

test("snake grows and score increments after eating food", () => {
  const state = {
    ...createInitialState({ size: 8 }, () => 0),
    status: "running",
    food: { x: 5, y: 4 }
  };

  const nextState = stepGame(state, () => 0);

  assert.equal(nextState.score, 1);
  assert.equal(nextState.snake.length, state.snake.length + 1);
  assert.deepEqual(nextState.snake[0], { x: 5, y: 4 });
});

test("reversing direction into the snake body is ignored", () => {
  const state = createInitialState({ size: 8 }, () => 0);
  const nextState = setDirection(state, "LEFT");

  assert.equal(nextState.queuedDirection, "RIGHT");
});

test("wall collisions end the game", () => {
  const state = {
    ...createInitialState({ size: 4 }, () => 0),
    snake: [{ x: 3, y: 1 }, { x: 2, y: 1 }, { x: 1, y: 1 }],
    direction: "RIGHT",
    queuedDirection: "RIGHT",
    status: "running"
  };

  const nextState = stepGame(state, () => 0);

  assert.equal(nextState.status, "gameover");
});

test("self collisions end the game", () => {
  const state = {
    ...createInitialState({ size: 6 }, () => 0),
    snake: [
      { x: 2, y: 2 },
      { x: 3, y: 2 },
      { x: 2, y: 3 },
      { x: 1, y: 3 },
      { x: 1, y: 2 },
      { x: 1, y: 1 }
    ],
    direction: "RIGHT",
    queuedDirection: "RIGHT",
    food: { x: 5, y: 5 },
    status: "running"
  };

  const nextState = stepGame(state, () => 0);

  assert.equal(nextState.status, "gameover");
});

test("food placement avoids occupied cells", () => {
  const snake = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 0, y: 1 }
  ];
  const food = placeFood(snake, 2, () => 0);

  assert.deepEqual(food, { x: 1, y: 1 });
});

test("helper collision checks behave as expected", () => {
  assert.equal(isOutOfBounds({ x: -1, y: 0 }, 4), true);
  assert.equal(collidesWithSnake({ x: 1, y: 1 }, [{ x: 1, y: 1 }]), true);
  assert.equal(collidesWithSnake({ x: 0, y: 1 }, [{ x: 1, y: 1 }]), false);
});
