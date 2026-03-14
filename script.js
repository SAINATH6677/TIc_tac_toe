const cells = document.querySelectorAll(".cell");
const statusText = document.getElementById("status");
const modeSelect = document.getElementById("mode");

let board = ["", "", "", "", "", "", "", "", ""];
let gameActive = true;
let currentPlayer = "X";
let isAITurn = false;

const winningConditions = [
    [0,1,2],[3,4,5],[6,7,8],
    [0,3,6],[1,4,7],[2,5,8],
    [0,4,8],[2,4,6]
];

cells.forEach(cell => cell.addEventListener("click", handleClick));

function handleClick(e) {
    const index = e.target.dataset.index;

    if (!gameActive || board[index] !== "" || isAITurn) return;

    // ✅ PLAYER VS PLAYER MODE
    if (modeSelect.value === "pvp") {
        makeMove(index, currentPlayer);
        if (!checkResult()) {
            currentPlayer = currentPlayer === "X" ? "O" : "X";
            statusText.textContent = `Player ${currentPlayer}'s turn`;
        }
        return;
    }

    // ✅ PLAYER VS AI MODE
    if (modeSelect.value === "ai") {
        makeMove(index, "X");
        if (checkResult()) return;

        isAITurn = true;
        statusText.textContent = "AI is thinking...";
        setTimeout(aiMove, 400);
    }
}

function aiMove() {
    let bestMove = minimax(board, "O").index;
    makeMove(bestMove, "O");
    isAITurn = false;

    if (!checkResult()) {
        statusText.textContent = "Player X's turn";
    }
}

function makeMove(index, player) {
    board[index] = player;
    cells[index].textContent = player;
}

function checkResult() {
    for (let [a,b,c] of winningConditions) {
        if (board[a] && board[a] === board[b] && board[b] === board[c]) {
            statusText.textContent = `${board[a]} wins!`;
            gameActive = false;
            return true;
        }
    }

    if (!board.includes("")) {
        statusText.textContent = "Game Draw!";
        gameActive = false;
        return true;
    }
    return false;
}

function resetGame() {
    board = ["", "", "", "", "", "", "", "", ""];
    gameActive = true;
    isAITurn = false;
    currentPlayer = "X";
    statusText.textContent = "Player X's turn";
    cells.forEach(cell => cell.textContent = "");
}

/* ===== MINIMAX AI ===== */

function minimax(newBoard, player) {
    const emptyCells = newBoard
        .map((v,i) => v === "" ? i : null)
        .filter(v => v !== null);

    if (checkWinner(newBoard, "X")) return { score: -10 };
    if (checkWinner(newBoard, "O")) return { score: 10 };
    if (emptyCells.length === 0) return { score: 0 };

    let moves = [];

    for (let i = 0; i < emptyCells.length; i++) {
        let move = {};
        move.index = emptyCells[i];
        newBoard[emptyCells[i]] = player;

        let result;
        if (player === "O") {
            result = minimax(newBoard, "X");
            move.score = result.score;
        } else {
            result = minimax(newBoard, "O");
            move.score = result.score;
        }

        newBoard[emptyCells[i]] = "";
        moves.push(move);
    }

    let bestMove;
    if (player === "O") {
        let bestScore = -Infinity;
        for (let i = 0; i < moves.length; i++) {
            if (moves[i].score > bestScore) {
                bestScore = moves[i].score;
                bestMove = i;
            }
        }
    } else {
        let bestScore = Infinity;
        for (let i = 0; i < moves.length; i++) {
            if (moves[i].score < bestScore) {
                bestScore = moves[i].score;
                bestMove = i;
            }
        }
    }

    return moves[bestMove];
}

function checkWinner(board, player) {
    return winningConditions.some(
        ([a,b,c]) => board[a] === player && board[b] === player && board[c] === player
    );
}
