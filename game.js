(() => {
  "use strict";

  const SYMBOLS = [
    "🍎", "🍋", "🍇", "🍉", "🍒", "🥝", "🍍", "🥥", "🍑",
    "🌵", "🌻", "🍄", "🐙", "🦊", "🐢", "🚀", "🎈", "⚽"
  ];

  const els = {
    board: document.getElementById("board"),
    size: document.getElementById("size"),
    restart: document.getElementById("restart"),
    moves: document.getElementById("moves"),
    time: document.getElementById("time"),
    pairs: document.getElementById("pairs"),
    best: document.getElementById("best"),
    win: document.getElementById("win"),
    winText: document.getElementById("win-text"),
    again: document.getElementById("again"),
  };

  const state = {
    size: 4,
    first: null,
    second: null,
    locked: false,
    moves: 0,
    matched: 0,
    totalPairs: 8,
    seconds: 0,
    timer: null,
    started: false,
  };

  // Fisher-Yates shuffle, returns a new array.
  function shuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function formatTime(total) {
    const m = Math.floor(total / 60);
    const s = String(total % 60).padStart(2, "0");
    return `${m}:${s}`;
  }

  // Storage can be unavailable (private mode, sandboxed frames): fail quietly.
  function bestKey() { return `memory-match-best-${state.size}`; }

  function loadBest() {
    try {
      const raw = localStorage.getItem(bestKey());
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function saveBest(record) {
    try { localStorage.setItem(bestKey(), JSON.stringify(record)); } catch (e) { /* ignore */ }
  }

  function isBetter(a, b) {
    if (!b) return true;
    return a.moves < b.moves || (a.moves === b.moves && a.seconds < b.seconds);
  }

  function renderBest() {
    const best = loadBest();
    els.best.textContent = best ? `${best.moves} · ${formatTime(best.seconds)}` : "–";
  }

  function updateStats() {
    els.moves.textContent = state.moves;
    els.time.textContent = formatTime(state.seconds);
    els.pairs.textContent = `${state.matched}/${state.totalPairs}`;
  }

  function startTimer() {
    if (state.started) return;
    state.started = true;
    state.timer = setInterval(() => {
      state.seconds += 1;
      els.time.textContent = formatTime(state.seconds);
    }, 1000);
  }

  function stopTimer() {
    clearInterval(state.timer);
    state.timer = null;
  }

  function createCard(symbol, index) {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "card";
    card.dataset.symbol = symbol;
    card.setAttribute("aria-label", `Card ${index + 1}, face down`);
    card.innerHTML = `<span class="back"></span><span class="face" aria-hidden="true">${symbol}</span>`;
    card.addEventListener("click", () => flip(card));
    return card;
  }

  function newGame() {
    stopTimer();
    state.size = Number(els.size.value);
    state.totalPairs = (state.size * state.size) / 2;
    Object.assign(state, {
      first: null, second: null, locked: false,
      moves: 0, matched: 0, seconds: 0, started: false,
    });

    const symbols = shuffle(SYMBOLS).slice(0, state.totalPairs);
    const deck = shuffle(symbols.concat(symbols));

    els.board.innerHTML = "";
    els.board.className = `board size-${state.size}`;
    els.board.style.gridTemplateColumns = `repeat(${state.size}, 1fr)`;
    deck.forEach((symbol, i) => els.board.appendChild(createCard(symbol, i)));

    els.win.classList.add("hidden");
    updateStats();
    renderBest();
  }

  function flip(card) {
    if (state.locked || card === state.first || card.classList.contains("matched")) return;

    startTimer();
    card.classList.add("flipped");
    card.setAttribute("aria-label", `Card showing ${card.dataset.symbol}`);

    if (!state.first) {
      state.first = card;
      return;
    }

    state.second = card;
    state.moves += 1;
    updateStats();
    checkPair();
  }

  function checkPair() {
    const { first, second } = state;
    if (first.dataset.symbol === second.dataset.symbol) {
      [first, second].forEach((c) => {
        c.classList.add("matched");
        c.setAttribute("aria-label", `Matched ${c.dataset.symbol}`);
      });
      state.matched += 1;
      resetTurn();
      updateStats();
      if (state.matched === state.totalPairs) finish();
      return;
    }

    state.locked = true;
    setTimeout(() => {
      [first, second].forEach((c) => {
        c.classList.remove("flipped");
        c.setAttribute("aria-label", "Card, face down");
      });
      resetTurn();
    }, 800);
  }

  function resetTurn() {
    state.first = null;
    state.second = null;
    state.locked = false;
  }

  function finish() {
    stopTimer();
    const record = { moves: state.moves, seconds: state.seconds };
    const previous = loadBest();
    const newBest = isBetter(record, previous);
    if (newBest) saveBest(record);
    renderBest();

    els.winText.textContent =
      `${state.moves} moves in ${formatTime(state.seconds)}.` +
      (newBest ? " That's a new best!" : ` Best is ${previous.moves} moves.`);
    setTimeout(() => {
      els.win.classList.remove("hidden");
      els.again.focus();
    }, 450);
  }

  els.restart.addEventListener("click", newGame);
  els.again.addEventListener("click", newGame);
  els.size.addEventListener("change", newGame);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !els.win.classList.contains("hidden")) newGame();
  });

  newGame();
})();
