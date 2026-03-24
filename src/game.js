export const DEFAULT_BOARD_SIZE = 16;
export const INITIAL_DIRECTION = "RIGHT";
export const DIRECTION_VECTORS = {
  UP: { x: 0, y: -1 },
  DOWN: { x: 0, y: 1 },
  LEFT: { x: -1, y: 0 },
  RIGHT: { x: 1, y: 0 }
};

const OPPOSITES = {
  UP: "DOWN",
  DOWN: "UP",
  LEFT: "RIGHT",
  RIGHT: "LEFT"
};

export function createInitialSnake(size) {
  const middle = Math.floor(size / 2);
  return [
    { x: middle, y: middle },
    { x: middle - 1, y: middle },
    { x: middle - 2, y: middle }
  ];
}

export function createInitialState(options = {}, random = Math.random) {
  const size = options.size ?? DEFAULT_BOARD_SIZE;
  const snake = createInitialSnake(size);

  return {
    size,
    snake,
    direction: INITIAL_DIRECTION,
    queuedDirection: INITIAL_DIRECTION,
    food: placeFood(snake, size, random),
    score: 0,
    status: "ready"
  };
}

export function setDirection(state, nextDirection) {
  if (!DIRECTION_VECTORS[nextDirection]) {
    return state;
  }

  if (state.status === "gameover") {
    return state;
  }

  const activeDirection = state.queuedDirection || state.direction;
  if (OPPOSITES[activeDirection] === nextDirection) {
    return state;
  }

  return {
    ...state,
    queuedDirection: nextDirection
  };
}

export function togglePause(state) {
  if (state.status === "gameover") {
    return state;
  }

  if (state.status === "paused") {
    return { ...state, status: "running" };
  }

  return { ...state, status: "paused" };
}

export function stepGame(state, random = Math.random) {
  if (state.status === "gameover" || state.status === "paused") {
    return state;
  }

  const direction = state.queuedDirection || state.direction;
  const movement = DIRECTION_VECTORS[direction];
  const nextHead = {
    x: state.snake[0].x + movement.x,
    y: state.snake[0].y + movement.y
  };

  const ateFood = nextHead.x === state.food.x && nextHead.y === state.food.y;
  const bodyToCheck = ateFood ? state.snake : state.snake.slice(0, -1);

  if (isOutOfBounds(nextHead, state.size) || collidesWithSnake(nextHead, bodyToCheck)) {
    return {
      ...state,
      direction,
      queuedDirection: direction,
      status: "gameover"
    };
  }

  const nextSnake = [nextHead, ...state.snake];
  if (!ateFood) {
    nextSnake.pop();
  }

  return {
    ...state,
    snake: nextSnake,
    direction,
    queuedDirection: direction,
    food: ateFood ? placeFood(nextSnake, state.size, random) : state.food,
    score: ateFood ? state.score + 1 : state.score,
    status: "running"
  };
}

export function placeFood(snake, size, random = Math.random) {
  const occupied = new Set(snake.map((segment) => `${segment.x},${segment.y}`));
  const available = [];

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const key = `${x},${y}`;
      if (!occupied.has(key)) {
        available.push({ x, y });
      }
    }
  }

  if (available.length === 0) {
    return null;
  }

  const index = Math.floor(random() * available.length);
  return available[index];
}

export function isOutOfBounds(position, size) {
  return position.x < 0 || position.y < 0 || position.x >= size || position.y >= size;
}

export function collidesWithSnake(position, snake) {
  return snake.some((segment) => segment.x === position.x && segment.y === position.y);
}
