import {
  createInitialState,
  setDirection,
  stepGame,
  togglePause
} from "./src/game.js";
import { describeSnakeSegment } from "./src/render.js";

const TICK_MS = 140;

const boardElement = document.querySelector("#board");
const scoreElement = document.querySelector("#score");
const statusElement = document.querySelector("#status");
const overlayElement = document.querySelector("#overlay");
const overlayTextElement = document.querySelector("#overlay-text");
const pauseButton = document.querySelector("#pause-button");
const restartButton = document.querySelector("#restart-button");
const controlButtons = document.querySelectorAll("[data-direction]");

let state = createInitialState();
let tickHandle = null;

function buildBoard() {
  boardElement.innerHTML = "";
  const totalCells = state.size * state.size;

  for (let index = 0; index < totalCells; index += 1) {
    const cell = document.createElement("div");
    cell.className = "cell";
    boardElement.appendChild(cell);
  }
}

function cellIndex({ x, y }) {
  return y * state.size + x;
}

function render() {
  const cells = boardElement.children;

  for (const cell of cells) {
    cell.className = "cell";
    cell.style.removeProperty("--rotation");
  }

  state.snake.forEach((segment, index) => {
    const cell = cells[cellIndex(segment)];
    const description = describeSnakeSegment(state.snake, index);

    if (!cell || !description) {
      return;
    }

    cell.classList.add("occupied", description.sprite);
    cell.style.setProperty("--rotation", `${description.rotation}deg`);
  });

  if (state.food) {
    const foodCell = cells[cellIndex(state.food)];
    foodCell?.classList.add("occupied", "apple");
  }

  scoreElement.textContent = String(state.score);
  statusElement.textContent = formatStatus(state.status);
  pauseButton.textContent = state.status === "paused" ? "Resume" : "Pause";

  if (state.status === "ready") {
    showOverlay("Press any arrow key or WASD to start");
  } else if (state.status === "paused") {
    showOverlay("Paused");
  } else if (state.status === "gameover") {
    showOverlay(`Game over. Final score: ${state.score}. Press Restart to play again.`);
  } else {
    hideOverlay();
  }
}

function formatStatus(status) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function showOverlay(message) {
  overlayTextElement.textContent = message;
  overlayElement.classList.remove("hidden");
}

function hideOverlay() {
  overlayElement.classList.add("hidden");
}

function startLoop() {
  stopLoop();
  tickHandle = window.setInterval(() => {
    state = stepGame(state);
    render();

    if (state.status === "gameover") {
      stopLoop();
    }
  }, TICK_MS);
}

function stopLoop() {
  if (tickHandle !== null) {
    window.clearInterval(tickHandle);
    tickHandle = null;
  }
}

function beginIfNeeded() {
  if (state.status === "ready") {
    state = { ...state, status: "running" };
    startLoop();
  }
}

function handleDirection(direction) {
  state = setDirection(state, direction);
  beginIfNeeded();
  render();
}

function restart() {
  state = createInitialState();
  buildBoard();
  stopLoop();
  render();
}

document.addEventListener("keydown", (event) => {
  const keyMap = {
    ArrowUp: "UP",
    ArrowDown: "DOWN",
    ArrowLeft: "LEFT",
    ArrowRight: "RIGHT",
    w: "UP",
    W: "UP",
    s: "DOWN",
    S: "DOWN",
    a: "LEFT",
    A: "LEFT",
    d: "RIGHT",
    D: "RIGHT"
  };

  if (event.code === "Space") {
    event.preventDefault();

    if (state.status === "ready") {
      state = { ...state, status: "running" };
      startLoop();
    } else {
      state = togglePause(state);

      if (state.status === "paused") {
        stopLoop();
      } else if (state.status === "running") {
        startLoop();
      }
    }

    render();
    return;
  }

  const direction = keyMap[event.key];
  if (!direction) {
    return;
  }

  event.preventDefault();
  handleDirection(direction);
});

pauseButton.addEventListener("click", () => {
  if (state.status === "ready") {
    state = { ...state, status: "running" };
    startLoop();
  } else {
    state = togglePause(state);

    if (state.status === "paused") {
      stopLoop();
    } else if (state.status === "running") {
      startLoop();
    }
  }

  render();
});

restartButton.addEventListener("click", restart);

for (const button of controlButtons) {
  button.addEventListener("click", () => {
    handleDirection(button.dataset.direction);
  });
}

buildBoard();
render();
