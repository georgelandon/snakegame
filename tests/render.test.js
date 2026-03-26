import test from "node:test";
import assert from "node:assert/strict";

import { describeSnakeSegment } from "../src/render.js";

test("head and tail rotate to match the snake direction", () => {
  const snake = [
    { x: 4, y: 4 },
    { x: 3, y: 4 },
    { x: 2, y: 4 }
  ];

  assert.deepEqual(describeSnakeSegment(snake, 0), { sprite: "head", rotation: 0 });
  assert.deepEqual(describeSnakeSegment(snake, 2), { sprite: "tail", rotation: 180 });
});

test("middle body segments use straight or turn sprites as needed", () => {
  const straightSnake = [
    { x: 4, y: 4 },
    { x: 3, y: 4 },
    { x: 2, y: 4 }
  ];
  const turningSnake = [
    { x: 4, y: 3 },
    { x: 3, y: 3 },
    { x: 3, y: 4 },
    { x: 3, y: 5 }
  ];

  assert.deepEqual(describeSnakeSegment(straightSnake, 1), {
    sprite: "body-straight",
    rotation: 0
  });
  assert.deepEqual(describeSnakeSegment(turningSnake, 1), {
    sprite: "body-turn",
    rotation: 90
  });
  assert.deepEqual(describeSnakeSegment(turningSnake, 2), {
    sprite: "body-straight",
    rotation: 90
  });
});
