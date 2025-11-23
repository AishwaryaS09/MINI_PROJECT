// ====== CONFIG ======
let rows = 4, columns = 4;  // dynamic grid size
let board, score = 0, bscore = 0;
let playerName = '';
let selectedGrid = '4x4';

// ====== PAGE ELEMENTS ======
const loginPage = document.getElementById('loginPage');
const homePage = document.getElementById('homePage');
const gamePage = document.getElementById('gamePage');
const endPage = document.getElementById('endPage');
const loadingPage = document.getElementById('loadingPage');
const boardDiv = document.getElementById('board');
const scoreEl = document.getElementById('score');
const bestEl = document.getElementById('bscore');
const finalScoreEl = document.getElementById('finalScore');
const top3El = document.getElementById('leaderboardTop3');
const fullEl = document.getElementById('leaderboardFull');

// ====== NAVIGATION ======
function showPage(p) {
  [loginPage, homePage, gamePage, endPage].forEach(x => x.style.display = 'none');
  p.style.display = 'flex';
}

// ====== LOGIN ======
document.getElementById('loginBtn').onclick = () => {
  const name = document.getElementById('playerName').value.trim();
  if (!name) return alert('Please enter your name');
  playerName = name;

  // Set welcome text dynamically
  const welcomeText = document.getElementById('welcomeText');
  welcomeText.innerText = `Welcome, ${playerName} 😇!`;

  // Show loading page
  showPage(loadingPage);
  loadingPage.classList.add('active');

  setTimeout(() => {
    loadingPage.classList.remove('active');
    loadingPage.style.display = 'none';
    showPage(homePage);
  }, 3200);
};

// ====== NAVIGATION BUTTONS ======
document.getElementById('startBtn').onclick = () => {
  showPage(gamePage);
  setGame();
};

document.getElementById('homeBtn').onclick = () => {
  showPage(homePage);
};

document.getElementById('exitBtn').onclick = () => endGame();

document.getElementById('playAgainBtn').onclick = () => {
  showPage(gamePage);
  setGame();
};

document.getElementById('reset').onclick = () => setGame();

// ====== GRID SELECTION ======
window.addEventListener('DOMContentLoaded', () => {
  const gridButtons = document.querySelectorAll('.grids div');

  gridButtons.forEach(btn => {
    btn.style.cursor = 'pointer';

    btn.addEventListener('click', () => {
      gridButtons.forEach(b => {
        b.style.background = '';
        b.style.color = '';
        b.style.transform = '';
      });

      if (btn.id === 'four') { rows = 4; columns = 4; selectedGrid = '4x4'; }
      if (btn.id === 'five') { rows = 5; columns = 5; selectedGrid = '5x5'; }
      if (btn.id === 'six')  { rows = 6; columns = 6; selectedGrid = '6x6'; }

      adjustBoardSize();

      const note = document.createElement('div');
      note.setAttribute("class","note");
      note.innerText = `Grid set to ${selectedGrid.toUpperCase()}!`;
      document.body.appendChild(note);
      setTimeout(() => note.remove(), 1800);
    });
  });
});

// ====== BOARD SIZE ADJUSTMENT ======
function adjustBoardSize() {
  let tileSize;
  if (rows === 4) tileSize = 90;
  else if (rows === 5) tileSize = 75;
  else tileSize = 65;

  const gap = 10;
  const totalWidth = columns * tileSize + (columns - 1) * gap;
  const totalHeight = rows * tileSize + (rows - 1) * gap;

  boardDiv.style.gridTemplateColumns = `repeat(${columns}, ${tileSize}px)`;
  boardDiv.style.gridTemplateRows = `repeat(${rows}, ${tileSize}px)`;
  boardDiv.style.gridGap = `${gap}px`;
  boardDiv.style.width = `${totalWidth}px`;
  boardDiv.style.height = `${totalHeight}px`;

  boardDiv.dataset.tileSize = tileSize;
}

// ====== RENDER BOARD ======
function renderBoard() {
  const tileSize = parseInt(boardDiv.dataset.tileSize) || 80;
  boardDiv.innerHTML = '';

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < columns; c++) {
      const t = document.createElement('div');
      t.id = `${r}-${c}`;
      t.className = 'tile';

      const num = board[r][c];
      if (num > 0) {
        t.innerText = num;
        t.classList.add('x' + num);
      }

      t.style.width = `${tileSize}px`;
      t.style.height = `${tileSize}px`;
      t.style.fontSize = `${tileSize / 2.5}px`;
      t.style.borderRadius = '10px';

      boardDiv.append(t);
    }
  }
}

// ====== GAME LOGIC ======
function setGame() {
  score = 0;
  scoreEl.innerText = score;
  bscore = parseInt(localStorage.getItem('bestScore')) || 0;
  bestEl.innerText = bscore;

  board = Array.from({ length: rows }, () => Array(columns).fill(0));

  adjustBoardSize();
  setTwo();
  setTwo();
  renderBoard();
}

function hasEmpty() {
  return board.some(row => row.includes(0));
}

function setTwo() {
  if (!hasEmpty()) return;
  let found = false;

  while (!found) {
    let r = Math.floor(Math.random() * rows);
    let c = Math.floor(Math.random() * columns);
    if (board[r][c] === 0) {
      board[r][c] = 2;
      found = true;
    }
  }
  renderBoard();
}

function slide(row) {
  row = row.filter(x => x);

  for (let i = 0; i < row.length - 1; i++) {
    if (row[i] === row[i + 1]) {
      row[i] *= 2;
      row[i + 1] = 0;
      score += row[i];
    }
  }

  row = row.filter(x => x);
  while (row.length < columns) row.push(0);
  return row;
}

function moveLeft() {
  for (let r = 0; r < rows; r++) board[r] = slide(board[r]);
  setTwo(); renderBoard(); updateScore();
}

function moveRight() {
  for (let r = 0; r < rows; r++) {
    board[r].reverse();
    board[r] = slide(board[r]);
    board[r].reverse();
  }
  setTwo(); renderBoard(); updateScore();
}

function moveUp() {
  for (let c = 0; c < columns; c++) {
    let col = [];
    for (let r = 0; r < rows; r++) col.push(board[r][c]);
    col = slide(col);
    for (let r = 0; r < rows; r++) board[r][c] = col[r];
  }
  setTwo(); renderBoard(); updateScore();
}

function moveDown() {
  for (let c = 0; c < columns; c++) {
    let col = [];
    for (let r = 0; r < rows; r++) col.push(board[r][c]);
    col.reverse();
    col = slide(col);
    col.reverse();
    for (let r = 0; r < rows; r++) board[r][c] = col[r];
  }
  setTwo(); renderBoard(); updateScore();
}

document.addEventListener('keydown', e => {
  if (gamePage.style.display !== 'flex') return;

  if (e.key === 'ArrowLeft') moveLeft();
  if (e.key === 'ArrowRight') moveRight();
  if (e.key === 'ArrowUp') moveUp();
  if (e.key === 'ArrowDown') moveDown();
});

function updateScore() {
  scoreEl.innerText = score;

  if (score > bscore) {
    bscore = score;
    localStorage.setItem('bestScore', bscore);
    bestEl.innerText = bscore;
  }

  if (!canMove()) endGame();
}

function canMove() {
  if (hasEmpty()) return true;

  for (let r = 0; r < rows; r++)
    for (let c = 0; c < columns - 1; c++)
      if (board[r][c] === board[r][c + 1]) return true;

  for (let c = 0; c < columns; c++)
    for (let r = 0; r < rows - 1; r++)
      if (board[r][c] === board[r + 1][c]) return true;

  return false;
}

// ====== LEADERBOARD (SERVER BACKED) ======

async function getFullLeaderboard() {
  try {
    const res = await fetch('/api/leaderboard');
    if (!res.ok) throw new Error('Failed to fetch leaderboard');
    return await res.json();
  } catch (err) {
    console.error(err);
    return [];
  }
}

async function postScoreToServer(name, score) {
  try {
    const res = await fetch('/api/leaderboard', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, score })
    });
    return await res.json();
  } catch (err) {
    console.error(err);
    return null;
  }
}

async function updateFull() {
  if (!fullEl) return;
  const data = await getFullLeaderboard();

  fullEl.innerHTML = data.length
    ? data
        .map((p, i) => `<div>${i + 1}. ${p.name} — ⭐️ ${p.score}</div>`)
        .join('')
    : '<div>No scores yet</div>';
}

// ====== END GAME ======
async function endGame() {
  finalScoreEl.innerText = score;

  if (playerName) await postScoreToServer(playerName, score);

  await updateFull();
  showPage(endPage);
}
