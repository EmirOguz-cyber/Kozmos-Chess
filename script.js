const game = new Chess();

const board = document.getElementById("board");

let selected = null;
let legalMoves = [];
let flipped = false;
let lastMove = null;
let mode = "two";

const pieceNames = {
  w: {
    k: "wK",
    q: "wQ",
    r: "wR",
    b: "wB",
    n: "wN",
    p: "wP"
  },
  b: {
    k: "bK",
    q: "bQ",
    r: "bR",
    b: "bB",
    n: "bN",
    p: "bP"
  }
};

function pieceImage(piece) {
  const name = pieceNames[piece.color][piece.type];

  return "https://lichess1.org/assets/piece/cburnett/" +
    name + ".svg";
}

function renderBoard() {
  board.innerHTML = "";

  const rows = [];

  for (let r = 0; r < 8; r++) {
    rows.push(flipped ? 7 - r : r);
  }

  const cols = [];

  for (let c = 0; c < 8; c++) {
    cols.push(flipped ? 7 - c : c);
  }

  const position = game.board();

  rows.forEach((r) => {
    cols.forEach((c) => {
      const squareName =
        "abcdefgh"[c] + (8 - r);

      const piece = position[r][c];

      const square = document.createElement("div");

      square.className =
        "square " +
        ((r + c) % 2 === 0 ? "light" : "dark");

      if (selected === squareName) {
        square.classList.add("selected");
      }

      if (
        lastMove &&
        (lastMove.from === squareName ||
         lastMove.to === squareName)
      ) {
        square.classList.add("last-move");
      }

      const possible = legalMoves.find(
        m => m.to === squareName
      );

      if (possible) {
        square.classList.add("possible");

        if (possible.captured) {
          square.classList.add("capture");
        }
      }

      if (piece) {
        const img = document.createElement("img");

        img.src = pieceImage(piece);
        img.alt = piece.color === "w"
          ? "Beyaz taş"
          : "Siyah taş";

        img.draggable = false;

        img.onerror = () => {
          img.style.display = "none";
          square.textContent =
            piece.color === "w"
              ? ({k:"♔",q:"♕",r:"♖",b:"♗",n:"♘",p:"♙"})[piece.type]
              : ({k:"♚",q:"♛",r:"♜",b:"♝",n:"♞",p:"♟"})[piece.type];
        };

        square.appendChild(img);
      }

      if (c === (flipped ? 7 : 0)) {
        const coordinate = document.createElement("span");
        coordinate.className = "coordinates";
        coordinate.textContent = 8 - r;
        square.appendChild(coordinate);
      }

      square.addEventListener("click", () => {
        clickSquare(squareName);
      });

      board.appendChild(square);
    });
  });

  updateStatus();
  updateHistory();
}

function clickSquare(square) {
  if (game.game_over()) return;

  const piece = game.get(square);

  if (selected) {
    const moveOptions = legalMoves.filter(
      m => m.to === square
    );

    if (moveOptions.length > 0) {
      let promotion;

      if (moveOptions.some(m => m.flags.includes("p"))) {
        promotion = prompt(
          "Piyon hangi taşa terfi etsin? (q, r, b, n)",
          "q"
        );

        promotion = (promotion || "q").toLowerCase();

        if (!["q", "r", "b", "n"].includes(promotion)) {
          promotion = "q";
        }
      }

      const move = game.move({
        from: selected,
        to: square,
        promotion: promotion || "q"
      });

      if (move) {
        lastMove = {
          from: move.from,
          to: move.to
        };

        selected = null;
        legalMoves = [];
        renderBoard();
        return;
      }
    }
  }

  if (piece && piece.color === game.turn()) {
    selected = square;

    legalMoves = game.moves({
      square: square,
      verbose: true
    });
  } else {
    selected = null;
    legalMoves = [];
  }

  renderBoard();
}

function updateStatus() {
  const status = document.getElementById("status");

  const white = document.getElementById("whitePlayer");
  const black = document.getElementById("blackPlayer");

  const whiteTurn = document.getElementById("whiteTurn");
  const blackTurn = document.getElementById("blackTurn");

  white.classList.remove("active");
  black.classList.remove("active");

  whiteTurn.textContent = "";
  blackTurn.textContent = "";

  if (game.in_checkmate()) {
    status.innerHTML =
      "♛ ŞAH MAT!<br>Kazanan: " +
      (game.turn() === "w" ? "Siyah" : "Beyaz");

  } else if (game.in_draw()) {
    status.textContent = "Oyun berabere bitti.";

  } else {
    const isWhite = game.turn() === "w";

    const currentPlayer = isWhite ? white : black;
    const currentTurn = isWhite ? whiteTurn : blackTurn;

    currentPlayer.classList.add("active");
    currentTurn.textContent = "SIRA SENDE";

    status.textContent =
      (isWhite ? "⚪ Beyaz" : "⚫ Siyah") +
      " oyuncunun sırası." +
      (game.in_check() ? " ŞAH!" : "");
  }
}

function updateHistory() {
  const history = game.history();

  const container = document.getElementById("history");

  if (!history.length) {
    container.textContent = "Henüz hamle yapılmadı.";
    return;
  }

  container.innerHTML = "";

  for (let i = 0; i < history.length; i += 2) {
    const row = document.createElement("div");
    row.className = "history-row";

    const number = document.createElement("span");
    number.className = "history-number";
    number.textContent = (Math.floor(i / 2) + 1) + ".";

    const white = document.createElement("span");
    white.textContent = history[i];

    const black = document.createElement("span");
    black.textContent = history[i + 1] || "";

    row.append(number, white, black);
    container.appendChild(row);
  }

  container.scrollTop = container.scrollHeight;
}

function newGame() {
  game.reset();

  selected = null;
  legalMoves = [];
  lastMove = null;

  renderBoard();
}

function undoMove() {
  const result = game.undo();

  if (result) {
    selected = null;
    legalMoves = [];
    lastMove = null;

    const history = game.history({ verbose: true });

    if (history.length) {
      const last = history[history.length - 1];

      lastMove = {
        from: last.from,
        to: last.to
      };
    }

    renderBoard();
  }
}

function flipBoard() {
  flipped = !flipped;
  renderBoard();
}

function showMoves() {
  const history = game.history();

  alert(
    history.length
      ? history.join("  ")
      : "Henüz hamle yapılmadı."
  );
}

function setMode(value) {
  mode = value;
  newGame();
}

renderBoard();
