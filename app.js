(() => {
  const maxMistakes = 6;
  const wordsByCategory = window.HANGMAN_WORDS;
  const categorySelect = document.querySelector("#category-select");
  const difficultySelect = document.querySelector("#difficulty-select");
  const modeSelect = document.querySelector("#mode-select");
  const modePrompt = document.querySelector("#mode-prompt");
  const gameBoard = document.querySelector("#game-board");
  const customWordControl = document.querySelector("#custom-word-control");
  const customWordInput = document.querySelector("#custom-word");
  const categoryControl = categorySelect.closest(".control");
  const difficultyControl = difficultySelect.closest(".control");
  const categoryLabel = document.querySelector("#category-label");
  const soloScoreElement = document.querySelector("#solo-score");
  const twoPlayerScoreElement = document.querySelector("#two-player-score");
  const wordElement = document.querySelector("#word");
  const lettersElement = document.querySelector("#letters");
  const mistakesElement = document.querySelector("#mistakes");
  const statusElement = document.querySelector("#status");
  const goButton = document.querySelector("#go-button");
  const roundActions = document.querySelector("#round-actions");
  const newRoundButton = document.querySelector("#new-round-button");
  const drawingParts = [...document.querySelectorAll(".part")];
  const alphabet = "abcdefghijklmnopqrstuvwxyz";

  let answer = "";
  let guessed = new Set();
  let mistakes = 0;
  let finished = false;
  let active = false;
  let scores = loadScores();

  function loadScores() {
    try {
      const savedScores = JSON.parse(localStorage.getItem("hangman-scores"));
      return {
        solo: Number.isSafeInteger(savedScores?.solo) && savedScores.solo >= 0 ? savedScores.solo : 0,
        twoPlayer: Number.isSafeInteger(savedScores?.twoPlayer) && savedScores.twoPlayer >= 0 ? savedScores.twoPlayer : 0
      };
    } catch {
      return { solo: 0, twoPlayer: 0 };
    }
  }

  function saveScores() {
    try {
      localStorage.setItem("hangman-scores", JSON.stringify(scores));
    } catch {
      // Keep the current scores for this page even if browser storage is unavailable.
    }
  }

  function renderScores() {
    soloScoreElement.textContent = String(scores.solo);
    twoPlayerScoreElement.textContent = String(scores.twoPlayer);
  }

  const categoryNames = Object.keys(wordsByCategory);
  categorySelect.innerHTML = ["<option value=\"Random\">Random</option>", ...categoryNames.map(name => `<option value="${name}">${name}</option>`)].join("");

  function chooseWord() {
    const selected = categorySelect.value;
    const categories = selected === "Random" ? categoryNames : [selected];
    const difficulty = difficultySelect.value;
    const pool = categories.flatMap(category => wordsByCategory[category][difficulty] || []);
    if (!pool.length) throw new Error(`No words available for ${selected} / ${difficulty}`);
    return { word: pool[Math.floor(Math.random() * pool.length)].toLowerCase(), category: selected };
  }

  function startRound() {
    let chosen;
    if (modeSelect.value === "two-player") {
      const customWord = customWordInput.value.trim().toLowerCase();
      if (!/^[a-z]{2,24}$/.test(customWord)) {
        statusElement.textContent = "Enter a word with 2–24 letters and no spaces.";
        customWordInput.focus();
        return;
      }
      chosen = { word: customWord, category: "Player 1's word" };
    } else {
      chosen = chooseWord();
    }
    answer = chosen.word;
    guessed = new Set();
    mistakes = 0;
    finished = false;
    active = true;
    statusElement.textContent = "Choose a letter.";
    categoryLabel.textContent = `Category: ${chosen.category === "Random" ? "Random" : chosen.category}`;
    customWordControl.hidden = true;
    roundActions.hidden = true;
    render();
  }

  function prepareRound() {
    answer = "";
    guessed = new Set();
    mistakes = 0;
    finished = true;
    active = false;
    statusElement.textContent = "Choose your settings, then press Go.";
    categoryLabel.textContent = "";
    customWordControl.hidden = modeSelect.value !== "two-player";
    categoryControl.hidden = modeSelect.value === "two-player";
    difficultyControl.hidden = modeSelect.value === "two-player";
    roundActions.hidden = true;
    render();
  }

  function render() {
    wordElement.replaceChildren(...[...answer].map(letter => {
      const slot = document.createElement("span");
      slot.className = "word-letter";
      slot.textContent = guessed.has(letter) ? letter : "";
      slot.setAttribute("aria-hidden", "true");
      return slot;
    }));
    wordElement.setAttribute("aria-label", answer ? `Word: ${[...answer].map(letter => guessed.has(letter) ? letter : "blank").join(" ")}` : "No round started");

    lettersElement.replaceChildren(...[...alphabet].map(letter => {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = letter.toUpperCase();
      button.setAttribute("aria-label", `Guess ${letter}`);
      button.disabled = !active || guessed.has(letter) || finished;
      button.addEventListener("click", () => guess(letter));
      return button;
    }));

    mistakesElement.textContent = String(mistakes);
    drawingParts.forEach(part => part.classList.toggle("visible", Number(part.dataset.part) <= mistakes));
  }

  function guess(letter) {
    if (!active || finished || guessed.has(letter)) return;
    guessed.add(letter);
    if (!answer.includes(letter)) {
      mistakes += 1;
      if (mistakes === maxMistakes) {
        finished = true;
        statusElement.textContent = "No guesses left. Round over.";
      } else {
        statusElement.textContent = "Not in the word. Try another letter.";
      }
    } else {
      statusElement.textContent = "Good guess!";
    }
    if ([...answer].every(character => guessed.has(character))) {
      finished = true;
      const scoreKey = modeSelect.value === "two-player" ? "twoPlayer" : "solo";
      scores[scoreKey] += 1;
      saveScores();
      renderScores();
      statusElement.textContent = "You got it!";
      roundActions.hidden = false;
    } else if (mistakes === maxMistakes) {
      finished = true;
      statusElement.textContent = `Out of guesses. The word was ${answer.toUpperCase()}.`;
      roundActions.hidden = false;
    }
    render();
  }

  document.addEventListener("keydown", event => {
    if (event.target === customWordInput) return;
    if (event.altKey || event.ctrlKey || event.metaKey || event.key.length !== 1) return;
    const letter = event.key.toLowerCase();
    if (alphabet.includes(letter)) guess(letter);
  });

  goButton.addEventListener("click", startRound);
  newRoundButton.addEventListener("click", () => {
    if (modeSelect.value === "two-player") {
      customWordInput.value = "";
      prepareRound();
    } else {
      startRound();
    }
  });
  modeSelect.addEventListener("change", () => {
    customWordInput.value = "";
    prepareRound();
  });
  document.querySelectorAll(".mode-choice").forEach(button => {
    button.addEventListener("click", () => {
      modeSelect.value = button.dataset.mode;
      modePrompt.hidden = true;
      gameBoard.hidden = false;
      customWordInput.value = "";
      prepareRound();
      if (modeSelect.value === "two-player") customWordInput.focus();
    });
  });
  renderScores();
  prepareRound();
})();
