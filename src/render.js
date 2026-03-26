function directionBetween(from, to) {
  if (to.x > from.x) {
    return "RIGHT";
  }

  if (to.x < from.x) {
    return "LEFT";
  }

  if (to.y > from.y) {
    return "DOWN";
  }

  return "UP";
}

function rotationForDirection(direction) {
  const rotations = {
    RIGHT: 0,
    DOWN: 90,
    LEFT: 180,
    UP: 270
  };

  return rotations[direction];
}

function turnRotation(first, second) {
  const key = [first, second].sort().join("-");
  const rotations = {
    "RIGHT-UP": 0,
    "DOWN-RIGHT": 90,
    "DOWN-LEFT": 180,
    "LEFT-UP": 270
  };

  return rotations[key];
}

export function describeSnakeSegment(snake, index) {
  const current = snake[index];

  if (!current) {
    return null;
  }

  if (snake.length === 1) {
    return {
      sprite: "head",
      rotation: 0
    };
  }

  if (index === 0) {
    const neck = snake[1];
    return {
      sprite: "head",
      rotation: rotationForDirection(directionBetween(neck, current))
    };
  }

  if (index === snake.length - 1) {
    const previous = snake[index - 1];
    return {
      sprite: "tail",
      rotation: rotationForDirection(directionBetween(previous, current))
    };
  }

  const previous = snake[index - 1];
  const next = snake[index + 1];
  const toPrevious = directionBetween(current, previous);
  const toNext = directionBetween(current, next);

  if (previous.x === next.x) {
    return {
      sprite: "body-straight",
      rotation: 90
    };
  }

  if (previous.y === next.y) {
    return {
      sprite: "body-straight",
      rotation: 0
    };
  }

  return {
    sprite: "body-turn",
    rotation: turnRotation(toPrevious, toNext)
  };
}
