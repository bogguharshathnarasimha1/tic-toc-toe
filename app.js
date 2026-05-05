const board = document.getElementById('board');
const status = document.getElementById('status');
const modeSelect = document.getElementById('mode-select');
const gameArea = document.getElementById('game-area');
const botModeBtn = document.getElementById('bot-mode');
const twoPlayerModeBtn = document.getElementById('two-player-mode');

let botSymbolSelectDiv = null;
let botSymbol = 'O'; // Default bot symbol

let playAgainBtn = null;
let cells = [];
let currentPlayer = 'X';
let gameActive = true;
let playWithBot = false;
let lastWinPattern = null;

function createBoard() {
    board.innerHTML = '';
    cells = [];
    lastWinPattern = null;
    for (let i = 0; i < 9; i++) {
        const cell = document.createElement('div');
        cell.className = 'cell';
        cell.dataset.index = i;
        cell.addEventListener('click', handleCellClick);
        board.appendChild(cell);
        cells.push(cell);
    }
    resetBoardBackground();
}

function showPlayAgainButton() {
    if (!playAgainBtn) {
        playAgainBtn = document.createElement('button');
        playAgainBtn.id = 'play-again';
        playAgainBtn.textContent = 'Play Again';
        playAgainBtn.addEventListener('click', () => {
            gameArea.style.display = 'none';
            modeSelect.style.display = 'flex';
            if (playAgainBtn) {
                playAgainBtn.remove();
                playAgainBtn = null;
            }
            resetBoardBackground();
        });
    }
    if (!gameArea.contains(playAgainBtn)) {
        gameArea.appendChild(playAgainBtn);
    }
}

function removePlayAgainButton() {
    if (playAgainBtn && gameArea.contains(playAgainBtn)) {
        playAgainBtn.remove();
        playAgainBtn = null;
    }
}

function endGameAndReturnToMenu() {
    showPlayAgainButton();
}

function handleCellClick(e) {
    const cell = e.target;
    if (cell.textContent || !gameActive) return;
    cell.textContent = currentPlayer;
    if (checkWin()) {
        status.textContent = `Player ${currentPlayer} wins!`;
        highlightWin();
        gameActive = false;
        if (playWithBot) {
            if (currentPlayer !== botSymbol) {
                board.style.background = "linear-gradient(135deg, #b9f6ca 0%, #00e676 100%)";
            } else {
                board.style.background = "linear-gradient(135deg, #ff8a80 0%, #ff5252 100%)";
            }
        } else {
            // Two player: winner gets beautiful green/blue
            board.style.background = "linear-gradient(135deg, #64b5f6 0%, #00e676 100%)";
        }
        endGameAndReturnToMenu();
    } else if (isDraw()) {
        status.textContent = "It's a draw!";
        gameActive = false;
        board.classList.add('draw-glitter');
        endGameAndReturnToMenu();
    } else {
        currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
        status.textContent = `Player ${currentPlayer}'s turn`;
        if (playWithBot && currentPlayer === botSymbol && gameActive) {
            setTimeout(botMove, 500);
        }
    }
}

function botMove() {
    let emptyCells = cells.filter(cell => !cell.textContent);
    if (emptyCells.length === 0) return;
    let cell = emptyCells[Math.floor(Math.random() * emptyCells.length)];
    cell.textContent = botSymbol;
    if (checkWin()) {
        status.textContent = `Player ${botSymbol} wins!`;
        highlightWin();
        gameActive = false;
        board.style.background = "linear-gradient(135deg, #ff8a80 0%, #ff5252 100%)";
        endGameAndReturnToMenu();
    } else if (isDraw()) {
        status.textContent = "It's a draw!";
        gameActive = false;
        board.classList.add('draw-glitter');
        endGameAndReturnToMenu();
    } else {
        currentPlayer = botSymbol === 'X' ? 'O' : 'X';
        status.textContent = `Player ${currentPlayer}'s turn`;
    }
}

function checkWin() {
    const winPatterns = [
        [0,1,2],[3,4,5],[6,7,8],
        [0,3,6],[1,4,7],[2,5,8],
        [0,4,8],[2,4,6]
    ];
    for (let pattern of winPatterns) {
        const [a, b, c] = pattern;
        if (
            cells[a].textContent &&
            cells[a].textContent === cells[b].textContent &&
            cells[a].textContent === cells[c].textContent
        ) {
            lastWinPattern = pattern;
            return true;
        }
    }
    lastWinPattern = null;
    return false;
}

function highlightWin() {
    if (!lastWinPattern) return;
    if (playWithBot) {
        if (currentPlayer === botSymbol) {
            lastWinPattern.forEach(idx => {
                cells[idx].classList.add('bot-win');
            });
        } else {
            lastWinPattern.forEach(idx => {
                cells[idx].classList.add('player-win');
            });
        }
    } else {
        // Two player mode: both players get the beautiful player-win effect
        lastWinPattern.forEach(idx => {
            cells[idx].classList.add('player-win');
        });
    }
}

function isDraw() {
    return cells.every(cell => cell.textContent);
}

function showBotSymbolSelect() {
    modeSelect.style.display = 'none';
    removePlayAgainButton();

    if (!botSymbolSelectDiv) {
        botSymbolSelectDiv = document.createElement('div');
        botSymbolSelectDiv.id = 'bot-symbol-select';
        botSymbolSelectDiv.style.margin = '40px auto';
        botSymbolSelectDiv.style.display = 'flex';
        botSymbolSelectDiv.style.flexDirection = 'column';
        botSymbolSelectDiv.style.alignItems = 'center';
        botSymbolSelectDiv.style.background = '#fffbe6';
        botSymbolSelectDiv.style.borderRadius = '12px';
        botSymbolSelectDiv.style.boxShadow = '0 4px 16px #f7e7b6';
        botSymbolSelectDiv.style.padding = '30px 40px 20px 40px';
        botSymbolSelectDiv.innerHTML = `
            <span style="font-size:1.3rem;color:#7c5e00;font-weight:bold;margin-bottom:20px;">Choose your symbol</span>
            <div>
                <button id="choose-x" style="margin:0 15px;padding:12px 32px;font-size:1.2rem;border-radius:8px;border:none;background:#ffe066;color:#7c5e00;font-weight:bold;cursor:pointer;">X</button>
                <button id="choose-o" style="margin:0 15px;padding:12px 32px;font-size:1.2rem;border-radius:8px;border:none;background:#ffe066;color:#7c5e00;font-weight:bold;cursor:pointer;">O</button>
            </div>
        `;
        document.body.appendChild(botSymbolSelectDiv);

        document.getElementById('choose-x').onclick = () => {
            botSymbol = 'O';
            startBotGame('X');
            botSymbolSelectDiv.remove();
            botSymbolSelectDiv = null;
        };
        document.getElementById('choose-o').onclick = () => {
            botSymbol = 'X';
            startBotGame('O');
            botSymbolSelectDiv.remove();
            botSymbolSelectDiv = null;
        };
    }
}

function startBotGame(playerSymbol) {
    playWithBot = true;
    modeSelect.style.display = 'none';
    gameArea.style.display = 'flex';
    removePlayAgainButton();
    currentPlayer = playerSymbol;
    gameActive = true;
    status.textContent = `Player ${currentPlayer}'s turn`;
    createBoard();
    resetBoardBackground();
    if (playWithBot && currentPlayer === botSymbol) {
        setTimeout(botMove, 500);
    }
}

// Always remove glitter and reset board background on new game
function resetBoardBackground(reset = true) {
    board.classList.remove('draw-glitter');
    if (reset) {
        board.style.background = "linear-gradient(135deg, #ffe066 0%, #fff9db 100%)";
    }
}

botModeBtn.addEventListener('click', () => {
    showBotSymbolSelect();
});

twoPlayerModeBtn.addEventListener('click', () => {
    playWithBot = false;
    modeSelect.style.display = 'none';
    gameArea.style.display = 'flex';
    removePlayAgainButton();
    status.textContent = "Player X's turn";
    currentPlayer = 'X';
    gameActive = true;
    createBoard();
    resetBoardBackground();
});

// Initialize: show mode select, hide game area
modeSelect.style.display = 'flex';
gameArea.style.display = 'none';