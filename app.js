const boardDiv = document.getElementById("board");
const startBtn = document.getElementById("startBtn");
const timerEl = document.getElementById("timer");

let board = [];
let size = 8;
let minesCount = 10;
let timer = 0;
let interval;

startBtn.addEventListener("click", () => {
  size = parseInt(document.getElementById("size").value);
  minesCount = parseInt(document.getElementById("mines").value);
  startGame();
});

function startGame() {
  clearInterval(interval);
  timer = 0;
  timerEl.textContent = "Tiempo: 0s";
  boardDiv.innerHTML = "";
  boardDiv.style.gridTemplateColumns = `repeat(${size}, 30px)`;

  board = Array.from({ length: size }, () =>
    Array.from({ length: size }, () => ({
      mine: false,
      revealed: false,
      flagged: false,
      adjacent: 0,
    }))
  );
  placeMines();
  calculateAdjacents();
  renderBoard();

  interval = setInterval(() => {
    timer++;
    timerEl.textContent = `Tiempo: ${timer}s`;
  }, 1000);
}

function placeMines() {
  let placed = 0;
  while (placed < minesCount) {
    let r = Math.floor(Math.random() * size);
    let c = Math.floor(Math.random() * size);
    if (!board[r][c].mine) {
      board[r][c] = { ...board[r][c], mine: true };
      placed++;
    }
  }
}

function calculateAdjacents() {
  const dirs = [-1, 0, 1];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (board[r][c].mine) continue;
      let count = 0;
      dirs.forEach((dr) => {
        dirs.forEach((dc) => {
          if (dr === 0 && dc === 0) return;
          let nr = r + dr;
          let nc = c + dc;
          if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
            if (board[nr][nc].mine) count++;
          }
        });
      });
      board[r][c] = { ...board[r][c], adjacent: count };
    }
  }
}

function renderBoard() {
  boardDiv.innerHTML = "";
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const cellDiv = document.createElement("div");
      cellDiv.classList.add("cell");
      cellDiv.dataset.row = r;
      cellDiv.dataset.col = c;

      cellDiv.addEventListener("click", () => revealCell(r, c));
      cellDiv.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        toggleFlag(r, c);
      });
      boardDiv.appendChild(cellDiv);
    }
  }
}

function revealCell(r, c) {
  if (board[r][c].revealed || board[r][c].flagged) return;

  board[r][c].revealed = true;
  const cellDiv = boardDiv.querySelector(`[data-row='${r}'][data-col='${c}']`);

  cellDiv.classList.add("revealed");

  if (board[r][c].mine) {
    cellDiv.textContent = "💣";
    gameOver();
    return;
  }
  if (board[r][c].adjacent > 0) {
    cellDiv.textContent = board[r][c].adjacent;
  } else {
    const dirs = [-1, 0, 1];
    dirs.forEach((dr) => {
      dirs.forEach((dc) => {
        let nr = r + dr;
        let nc = c + dc;
        if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
          revealCell(nr, nc);
        }
      });
    });
  }
  checkWin();
}

function toggleFlag(r, c) {
  if (board[r][c].revealed) return;
  board[r][c].flagged = !board[r][c].flagged;
  const cellDiv = boardDiv.querySelector(`[data-row='${r}'][data-col='${c}']`);
  cellDiv.textContent = board[r][c].flagged ? "🚩" : "";
}

function gameOver() {
  clearInterval(interval);
  alert("💥 ¡Game Over!");
  setTimeout(() => startGame(), 1000);
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (board[r][c].mine) {
        const cellDiv = boardDiv.querySelector(
          `[data-row='${r}'][data-col='${c}']`
        );
        cellDiv.classList.add("mine");
        cellDiv.textContent = "💣";
      }
    }
  }
}

function checkWin() {
  let revealedCount = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (board[r][c].revealed) revealedCount++;
    }
  }

  if (revealedCount === size * size - minesCount) {
    clearInterval(interval);
    alert(`🎉 ¡Ganaste en ${timer}s!`);
    setTimeout(() => startGame(), 1000);
  }
}
