const cells = document.querySelectorAll('.cell');
const statusText = document.getElementById('status-text');
const btnRestart = document.getElementById('btn-restart');
const btnPvP = document.getElementById('btn-pvp');
const btnAI = document.getElementById('btn-ai');
const scoreXElement = document.getElementById('score-x');
const scoreOElement = document.getElementById('score-o');
const winLine = document.getElementById('win-line');

const winConditions = [
    [0, 1, 2], // Row 1
    [3, 4, 5], // Row 2
    [6, 7, 8], // Row 3
    [0, 3, 6], // Col 1
    [1, 4, 7], // Col 2
    [2, 5, 8], // Col 3
    [0, 4, 8], // Diagonal 1
    [2, 4, 6]  // Diagonal 2
];

let options = ["", "", "", "", "", "", "", "", ""];
let currentPlayer = "X";
let running = false;
let isAI = false;
let scores = { X: 0, O: 0 };

initializeGame();

function initializeGame() {
    cells.forEach(cell => cell.addEventListener('click', cellClicked));
    btnRestart.addEventListener('click', restartGame);
    btnPvP.addEventListener('click', () => setMode(false));
    btnAI.addEventListener('click', () => setMode(true));
    running = true;
    updateStatusText();
}

function setMode(aiEnabled) {
    if (aiEnabled === isAI) return;
    
    isAI = aiEnabled;
    if (isAI) {
        btnAI.classList.add('active');
        btnPvP.classList.remove('active');
    } else {
        btnPvP.classList.add('active');
        btnAI.classList.remove('active');
    }
    
    scores = { X: 0, O: 0 };
    updateScores();
    restartGame();
}

function cellClicked() {
    const cellIndex = this.getAttribute('data-index');

    if (options[cellIndex] !== "" || !running) {
        return;
    }

    updateCell(this, cellIndex);
    checkWinner();

    if (running && isAI && currentPlayer === "O") {
        // Simple delay for AI to make it feel natural
        setTimeout(makeAIMove, 500);
    }
}

function updateCell(cell, index) {
    options[index] = currentPlayer;
    cell.textContent = currentPlayer;
    cell.classList.add(currentPlayer.toLowerCase());
}

function changePlayer() {
    currentPlayer = (currentPlayer === "X") ? "O" : "X";
    updateStatusText();
}

function updateStatusText() {
    statusText.textContent = `Player ${currentPlayer}'s Turn`;
    statusText.className = '';
    statusText.classList.add(`turn-${currentPlayer.toLowerCase()}`);
}

function checkWinner() {
    let roundWon = false;
    let winPatternIndex = -1;

    for (let i = 0; i < winConditions.length; i++) {
        const condition = winConditions[i];
        const cellA = options[condition[0]];
        const cellB = options[condition[1]];
        const cellC = options[condition[2]];

        if (cellA === "" || cellB === "" || cellC === "") {
            continue;
        }
        if (cellA === cellB && cellB === cellC) {
            roundWon = true;
            winPatternIndex = i;
            break;
        }
    }

    if (roundWon) {
        statusText.textContent = `Player ${currentPlayer} Wins!`;
        statusText.className = 'status-win';
        updateScore(currentPlayer);
        running = false;
        drawWinLine(winPatternIndex);
    } else if (!options.includes("")) {
        statusText.textContent = `It's a Draw!`;
        statusText.className = '';
        running = false;
    } else {
        changePlayer();
    }
}

function drawWinLine(index) {
    winLine.classList.remove('hidden');
    // Using percentages based on a 3x3 grid assuming square.
    // Index map matches winConditions array above.
    
    winLine.style.height = '6px';
    winLine.style.width = '100%';
    winLine.style.left = '0';
    winLine.style.top = '0';
    winLine.style.transform = 'none';

    // 10px is the gap. 
    // Row Y centers: ~16.6%, 50%, 83.3%
    // Col X centers: ~16.6%, 50%, 83.3%
    
    switch(index) {
        case 0: // Row 1
            winLine.style.top = '16.6%';
            winLine.style.transform = 'translateY(-50%)';
            break;
        case 1: // Row 2
            winLine.style.top = '50%';
            winLine.style.transform = 'translateY(-50%)';
            break;
        case 2: // Row 3
            winLine.style.top = '83.3%';
            winLine.style.transform = 'translateY(-50%)';
            break;
        case 3: // Col 1
            winLine.style.width = '6px';
            winLine.style.height = '100%';
            winLine.style.left = '16.6%';
            winLine.style.transform = 'translateX(-50%)';
            break;
        case 4: // Col 2
            winLine.style.width = '6px';
            winLine.style.height = '100%';
            winLine.style.left = '50%';
            winLine.style.transform = 'translateX(-50%)';
            break;
        case 5: // Col 3
            winLine.style.width = '6px';
            winLine.style.height = '100%';
            winLine.style.left = '83.3%';
            winLine.style.transform = 'translateX(-50%)';
            break;
        case 6: // Diag 1
            winLine.style.width = '141%'; // Math.sqrt(2) * 100
            winLine.style.top = '0';
            winLine.style.left = '0';
            winLine.style.transformOrigin = 'top left';
            winLine.style.transform = 'rotate(45deg)';
            break;
        case 7: // Diag 2
            winLine.style.width = '141%';
            winLine.style.top = '0';
            winLine.style.left = '100%';
            winLine.style.transformOrigin = 'top left';
            winLine.style.transform = 'rotate(135deg)';
            break;
    }
}

function updateScore(winner) {
    if (winner === "X") {
        scores.X++;
        scoreXElement.textContent = scores.X;
    } else {
        scores.O++;
        scoreOElement.textContent = scores.O;
    }
}

function updateScores() {
    scoreXElement.textContent = scores.X;
    scoreOElement.textContent = scores.O;
}

function restartGame() {
    options = ["", "", "", "", "", "", "", "", ""];
    currentPlayer = "X";
    cells.forEach(cell => {
        cell.textContent = "";
        cell.classList.remove('x', 'o');
    });
    
    winLine.classList.add('hidden');
    // Reset styles
    setTimeout(() => {
        winLine.style = '';
    }, 500); // Wait for transition

    updateStatusText();
    running = true;

    // If AI mode and AI is supposed to start (e.g. if we want loser starts, but let's just stick to X always starts)
}

function makeAIMove() {
    if (!running) return;

    let moveFound = false;

    // 1. Try to win
    for (let i = 0; i < winConditions.length; i++) {
        const [a, b, c] = winConditions[i];
        if (options[a] === "O" && options[b] === "O" && options[c] === "") { makeMove(c); moveFound = true; break; }
        if (options[a] === "O" && options[c] === "O" && options[b] === "") { makeMove(b); moveFound = true; break; }
        if (options[b] === "O" && options[c] === "O" && options[a] === "") { makeMove(a); moveFound = true; break; }
    }

    // 2. Try to block
    if (!moveFound) {
        for (let i = 0; i < winConditions.length; i++) {
            const [a, b, c] = winConditions[i];
            if (options[a] === "X" && options[b] === "X" && options[c] === "") { makeMove(c); moveFound = true; break; }
            if (options[a] === "X" && options[c] === "X" && options[b] === "") { makeMove(b); moveFound = true; break; }
            if (options[b] === "X" && options[c] === "X" && options[a] === "") { makeMove(a); moveFound = true; break; }
        }
    }

    // 3. Take center
    if (!moveFound && options[4] === "") {
        makeMove(4);
        moveFound = true;
    }

    // 4. Take random available edge or corner
    if (!moveFound) {
        let available = [];
        options.forEach((val, index) => {
            if (val === "") available.push(index);
        });

        if (available.length > 0) {
            const randomIndex = Math.floor(Math.random() * available.length);
            makeMove(available[randomIndex]);
        }
    }
}

function makeMove(index) {
    const cell = document.querySelector(`.cell[data-index="${index}"]`);
    updateCell(cell, index);
    checkWinner();
}
