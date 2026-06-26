/* ============================================
   Princess Bluey's Study Quest - App Logic
   Times Tables → Spelling → Board Game!
   Every 3 correct = roll dice & move on the board
   ============================================ */

/* ---------- GAME STATE ---------- */
const State = {
  playerName: 'Princess',
  gems: 0,
  totalCorrect: 0,
  totalAnswered: 0,
  streak: 0,
  bestStreak: 0,
  level: 1,
  correctThisRound: 0,        // resets after each dice roll
  correctNeededPerRound: 3,    // 3 correct = 1 dice roll
  currentQuestion: null,
  // Board game state
  boardPosition: 0,           // index into board path
  diceRolls: 0,               // total dice rolls made
  canRollDice: false,
  isMoving: false,
  achievements: [],           // list of achievement strings
  // Track which special cells were already used
  completedCells: new Set(),
};

/* ---------- DATA: TIMES TABLES ---------- */
const TimesTablesLevels = [
  { level: 1, label: '2, 5, 10 Times Tables', tables: [2, 5, 10] },
  { level: 2, label: '3, 4 Times Tables',     tables: [3, 4] },
  { level: 3, label: '6, 7 Times Tables',     tables: [6, 7] },
  { level: 4, label: '8, 9 Times Tables',     tables: [8, 9] },
  { level: 5, label: '11, 12 Times Tables',    tables: [11, 12] },
  { level: 6, label: 'Mixed Mastery!',         tables: [2,3,4,5,6,7,8,9,10,11,12] },
];

/* ---------- DATA: SPELLING WORDS ---------- */
const SpellingLevels = [
  { level: 'S1', label: 'Princess Words - Easy', words: ['crown', 'magic', 'dress', 'fairy', 'castle', 'happy', 'party', 'friend', 'dream', 'dance'] },
  { level: 'S2', label: 'Bluey & Friends Words', words: ['puppy', 'family', 'silly', 'jump', 'laugh', 'lucky', 'charm', 'shine', 'sparkle', 'glitter'] },
  { level: 'S3', label: 'Princess Words - Medium', words: ['kingdom', 'dragon', 'unicorn', 'treasure', 'beautiful', 'adventure', 'princess', 'wonderful', 'crystal', 'slipper'] },
  { level: 'S4', label: 'Tricky Spells!', words: ['because', 'thought', 'through', 'people', 'friend', 'again', 'where', 'would', 'could', 'should'] },
];

/* ---------- DATA: PRAISE MESSAGES ---------- */
const PraiseMessages = [
  "Amazing! 🌟", "You did it! 💖", "Fantastic! 👑", "Brilliant! ✨",
  "Superstar! ⭐", "Wonderful! 🌈", "Incredible! 🎉", "Magnificent! 💎",
  "Outstanding! 🦄", "Princess Power! 💪", "Sparkly work! ✨",
  "Bluey would be proud! 🐶", "You're a genius! 🧠", "Perfect! 💯",
  "So smart! 🎓", "Keep shining! 🌟", "Royal success! 👑",
  "Magical! 🔮", "Bravo! 👏", "Stupendous! 🌸",
];

const EncouragementMessages = [
  "Almost! Try again, princess! 💕",
  "Not quite, but you're so close! 💪",
  "Good try! Bluey believes in you! 🐶",
  "Don't give up! You've got this! ✨",
  "Oops! Let's try once more! 🌈",
];

const CelebrationMessages = [
  "You're on FIRE! 🔥🔥🔥",
  "Unstoppable princess! 🚀👑",
  "Five in a row! Brilliant! 🌟🌟🌟",
  "You're a maths magician! 🔮✨",
  "Super speller! Keep it up! 📖✨",
];

/* ============================================
   BOARD GAME DATA
   The board is a path (snaking through a 7x5 grid)
   Each cell has a type and optional activity
   ============================================ */

const BOARD_COLS = 7;
const BOARD_ROWS = 5;
const TOTAL_CELLS = BOARD_COLS * BOARD_ROWS; // 35 cells

// Build a snaking path through the grid (left-to-right, then right-to-left, etc.)
function buildBoardPath() {
  const path = [];
  for (let row = 0; row < BOARD_ROWS; row++) {
    if (row % 2 === 0) {
      // Left to right
      for (let col = 0; col < BOARD_COLS; col++) {
        path.push(row * BOARD_COLS + col);
      }
    } else {
      // Right to left
      for (let col = BOARD_COLS - 1; col >= 0; col--) {
        path.push(row * BOARD_COLS + col);
      }
    }
  }
  return path; // array of cell indices
}

const BoardPath = buildBoardPath();

// Define cell types and their activities
// Index 0 = start, last = finish
const CellTypes = {};
CellTypes[0] = { type: 'start', icon: '🏰', label: 'Start!', activity: null };
CellTypes[TOTAL_CELLS - 1] = { type: 'finish', icon: '👑', label: 'Royal Ball!', activity: 'finish' };

// Animals to rescue (scattered through the board)
const animalCells = [3, 8, 14, 21, 27, 32];
animalCells.forEach((idx, i) => {
  const animals = ['🐶', '🐰', '🐱', '🦊', '🐹', '🐼'];
  CellTypes[idx] = { type: 'animal', icon: animals[i], label: 'Rescue!', activity: 'animal', animal: animals[i] };
});

// Dress-up stations
const dressupCells = [5, 18, 24, 30];
dressupCells.forEach(idx => {
  CellTypes[idx] = { type: 'dressup', icon: '👗', label: 'Dress Up!', activity: 'dressup' };
});

// Nail salon
const nailCells = [7, 16, 23];
nailCells.forEach(idx => {
  CellTypes[idx] = { type: 'nails', icon: '💅', label: 'Nail Salon!', activity: 'nails' };
});

// Hair salon
const hairCells = [10, 20, 29];
hairCells.forEach(idx => {
  CellTypes[idx] = { type: 'hair', icon: '💇', label: 'Hair Salon!', activity: 'hair' };
});

// Tea party
const teaCells = [12, 25];
teaCells.forEach(idx => {
  CellTypes[idx] = { type: 'tea', icon: '🍰', label: 'Tea Party!', activity: 'tea' };
});

// Surprise (gems or extra roll)
const surpriseCells = [2, 9, 15, 22, 28];
surpriseCells.forEach(idx => {
  CellTypes[idx] = { type: 'surprise', icon: '🎁', label: 'Surprise!', activity: 'surprise' };
});

// Gem bonus cells
const gemCells = [4, 11, 17, 26, 31];
gemCells.forEach(idx => {
  CellTypes[idx] = { type: 'gems', icon: '💎', label: 'Gem Bonus!', activity: 'gems' };
});

// All other cells are "move" (just regular path)
function getCellInfo(cellIndex) {
  if (CellTypes[cellIndex]) return CellTypes[cellIndex];
  return { type: 'move', icon: '⭐', label: '', activity: null };
}

/* ============================================
   ACTIVITY DATA
   ============================================ */

const Activities = {
  animal: {
    title: '🐾 Rescue an Animal!',
    message: (ctx) => `You found a ${ctx.animal}! Do you want to rescue it and keep it as a friend?`,
    choices: [
      { emoji: '❤️', label: 'Rescue & Keep!' },
      { emoji: '👋', label: 'Say Hi & Leave' },
    ],
    results: [
      (ctx) => `You rescued a ${ctx.animal}! It will follow you on your adventure! 💕`,
      (ctx) => `The ${ctx.animal} waves goodbye! So sweet! 👋`,
    ],
  },
  dressup: {
    title: '👗 Dress-Up Time!',
    message: () => 'Pick a royal outfit for the princess!',
    choices: [
      { emoji: '👗', label: 'Pink Gown' },
      { emoji: '💃', label: 'Red Dress' },
      { emoji: '🩰', label: 'Ballet Tutu' },
      { emoji: '🧚', label: 'Fairy Dress' },
    ],
    results: [
      () => 'Beautiful! The pink gown sparkles in the sunlight! 💖✨',
      () => 'Stunning! The red dress is fit for a queen! 💃👑',
      () => 'Lovely! The ballet tutu is so twirly! 🩰🌟',
      () => 'Magical! The fairy dress shimmers with pixie dust! 🧚✨',
    ],
  },
  nails: {
    title: '💅 Nail Salon!',
    message: () => 'Choose a nail polish color for the princess!',
    choices: [
      { emoji: '💅', label: 'Pink Polish' },
      { emoji: '💙', label: 'Blue Polish' },
      { emoji: '💜', label: 'Purple Polish' },
      { emoji: '🌈', label: 'Rainbow Polish' },
    ],
    results: [
      () => 'Gorgeous! Your nails are sparkling pink! 💅💖',
      () => 'So pretty! Bluey-blue nails for a Bluey fan! 💙🐶',
      () => 'Royal purple nails! So elegant! 💜👑',
      () => 'Rainbow nails! The most magical nails ever! 🌈✨',
    ],
  },
  hair: {
    title: '💇 Hair Salon!',
    message: () => 'Choose a hairstyle for the princess!',
    choices: [
      { emoji: '👧', label: 'Long & Flowy' },
      { emoji: '💇', label: 'Curly Curls' },
      { emoji: '👩', label: 'Royal Bun' },
      { emoji: '🧸', label: 'Twin Braids' },
    ],
    results: [
      () => 'Beautiful! Long, flowing princess hair! 👧✨',
      () => 'Bouncy curls! So fun and curly! 💇💕',
      () => 'A royal bun! Fit for a ball! 👩👑',
      () => 'Twin braids! So adorable! 🧸💖',
    ],
  },
  tea: {
    title: '🍰 Tea Party Time!',
    message: () => 'Bluey invited you to a tea party! Pick a treat!',
    choices: [
      { emoji: '🍰', label: 'Cupcake' },
      { emoji: '🧁', label: 'Muffin' },
      { emoji: '🍪', label: 'Cookie' },
      { emoji: '🫖', label: 'Just Tea' },
    ],
    results: [
      () => 'Yum! That cupcake was delicious! Bluey loved it too! 🍰🐶',
      () => 'A tasty muffin! Perfect for a princess tea party! 🧁✨',
      () => 'A crunchy cookie! Nom nom nom! 🍪💖',
      () => 'A lovely cup of tea with Bluey! So relaxing! 🫖💕',
    ],
  },
  surprise: {
    title: '🎁 Surprise Box!',
    message: () => 'You found a surprise box! Open it!',
    choices: [
      { emoji: '🎁', label: 'Open It!' },
    ],
    results: [
      () => 'Wow! You found 3 extra gems inside! 💎💎💎',
    ],
    bonus: (ctx) => { State.gems += 3; },
  },
  gems: {
    title: '💎 Gem Treasure!',
    message: () => 'You found a treasure chest of gems!',
    choices: [
      { emoji: '💎', label: 'Collect Gems!' },
    ],
    results: [
      () => 'You collected 2 shiny gems! 💎💎',
    ],
    bonus: (ctx) => { State.gems += 2; },
  },
  finish: {
    title: '👑 Royal Ball!',
    message: () => 'You reached the Royal Ball! The whole kingdom celebrates!',
    choices: [
      { emoji: '🎉', label: 'Celebrate!' },
    ],
    results: [
      () => 'You made it to the Royal Ball! All the animals you rescued are here too! You are the best princess ever! 🎉👑🏰',
    ],
    bonus: (ctx) => { State.gems += 5; },
  },
};

/* ---------- DOM ELEMENTS ---------- */
const $ = (id) => document.getElementById(id);

const screens = {
  welcome: $('welcome-screen'),
  quiz:    $('quiz-screen'),
  play:    $('play-screen'),
};

/* ---------- INIT ---------- */
document.addEventListener('DOMContentLoaded', () => {
  // Welcome start button
  $('start-btn').addEventListener('click', startQuest);
  $('player-name').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') startQuest();
  });

  // Quiz submit
  $('submit-btn').addEventListener('click', handleSubmit);
  $('answer-input').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleSubmit();
  });

  // View board button
  $('view-board-btn').addEventListener('click', () => {
    switchScreen('play');
    renderBoard();
  });

  // Back to studying
  $('back-to-quiz').addEventListener('click', () => switchScreen('quiz'));

  // Dice button
  $('dice-btn').addEventListener('click', rollDice);

  // Overlay continue buttons
  $('levelup-continue').addEventListener('click', () => {
    $('levelup-overlay').classList.remove('show');
  });
  $('celebration-continue').addEventListener('click', () => {
    $('celebration-overlay').classList.remove('show');
    nextQuestion();
  });
  $('activity-continue').addEventListener('click', () => {
    $('activity-overlay').classList.remove('show');
    // After activity, go back to quiz
    switchScreen('quiz');
    nextQuestion();
  });

  // Build the board grid initially
  renderBoard();
  // Generate background sparkles
  generateBackgroundSparkles();

  // Register service worker for offline / PWA support
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
});

/* ---------- START ---------- */
function startQuest() {
  const nameInput = $('player-name').value.trim();
  State.playerName = nameInput || 'Princess';
  $('hud-name').textContent = `👑 ${State.playerName}`;
  $('hud-name-2').textContent = `👑 ${State.playerName}`;
  switchScreen('quiz');
  nextQuestion();
  launchConfetti(15);
}

/* ---------- SCREEN SWITCHING ---------- */
function switchScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove('active'));
  screens[name].classList.add('active');
}

/* ============================================
   QUESTION GENERATION
   ============================================ */

function nextQuestion() {
  // Hide choice grid by default
  $('choice-grid').classList.add('hidden');
  $('choice-grid').innerHTML = '';
  $('answer-input').style.display = '';
  $('submit-btn').style.display = '';
  $('answer-input').classList.remove('correct-flash', 'wrong-flash');
  $('answer-input').value = '';

  // Decide question type
  let qType;
  if (State.level <= 2) {
    qType = 'math';
  } else if (State.level <= 4) {
    qType = State.totalAnswered % 2 === 0 ? 'math' : 'spelling';
  } else {
    qType = Math.random() < 0.5 ? 'math' : 'spelling';
  }

  if (qType === 'math') {
    State.currentQuestion = generateMathQuestion();
  } else {
    State.currentQuestion = generateSpellingQuestion();
  }

  displayQuestion(State.currentQuestion);
}

function generateMathQuestion() {
  const levelData = getMathLevelData();
  const tables = levelData.tables;
  const table = tables[Math.floor(Math.random() * tables.length)];
  const multiplier = Math.floor(Math.random() * 12) + 1;
  const answer = table * multiplier;
  return {
    type: 'math',
    badge: `✖️ ${levelData.label}`,
    prompt: `${table} × ${multiplier} = ?`,
    answer: answer.toString(),
  };
}

function generateSpellingQuestion() {
  const levelData = getSpellingLevelData();
  const words = levelData.words;
  const word = words[Math.floor(Math.random() * words.length)];
  const choices = generateSpellingChoices(word);
  return {
    type: 'spelling',
    badge: `📝 ${levelData.label}`,
    prompt: 'Which one is spelled correctly?',
    answer: word,
    choices: choices,
  };
}

function generateSpellingChoices(correctWord) {
  const choices = [correctWord];
  while (choices.length < 4) {
    const misspelled = misspellWord(correctWord);
    if (!choices.includes(misspelled)) {
      choices.push(misspelled);
    }
  }
  return shuffle(choices);
}

function misspellWord(word) {
  const strategies = [
    () => { // Swap adjacent letters
      if (word.length < 3) return word + 'e';
      const i = Math.floor(Math.random() * (word.length - 1));
      const arr = word.split('');
      [arr[i], arr[i+1]] = [arr[i+1], arr[i]];
      return arr.join('');
    },
    () => { // Double a letter
      const i = Math.floor(Math.random() * word.length);
      return word.slice(0, i) + word[i] + word[i] + word.slice(i + 1);
    },
    () => { // Remove a letter
      if (word.length <= 2) return word + 'x';
      const i = Math.floor(Math.random() * word.length);
      return word.slice(0, i) + word.slice(i + 1);
    },
    () => { // Replace a vowel
      const vowels = 'aeiou';
      const arr = word.split('');
      for (let i = 0; i < arr.length; i++) {
        if (vowels.includes(arr[i])) {
          const otherVowels = vowels.replace(arr[i], '');
          arr[i] = otherVowels[Math.floor(Math.random() * otherVowels.length)];
          break;
        }
      }
      return arr.join('');
    },
  ];
  const strategy = strategies[Math.floor(Math.random() * strategies.length)];
  const result = strategy();
  return result === correctWord ? misspellWord(correctWord) : result;
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function getMathLevelData() {
  const idx = Math.min(State.level - 1, TimesTablesLevels.length - 1);
  return TimesTablesLevels[idx];
}

function getSpellingLevelData() {
  const idx = Math.min(Math.floor((State.level - 1) / 1.5), SpellingLevels.length - 1);
  return SpellingLevels[idx];
}

/* ---------- DISPLAY QUESTION ---------- */
function displayQuestion(q) {
  $('question-type-badge').textContent = q.badge;
  $('question-text').textContent = q.prompt;

  if (q.type === 'spelling' && q.choices) {
    $('choice-grid').classList.remove('hidden');
    $('answer-input').style.display = 'none';
    $('submit-btn').style.display = 'none';
    $('choice-grid').innerHTML = '';

    q.choices.forEach((choice) => {
      const btn = document.createElement('button');
      btn.className = 'choice-btn';
      btn.textContent = choice;
      btn.addEventListener('click', () => handleChoiceAnswer(choice, btn));
      $('choice-grid').appendChild(btn);
    });
  } else {
    $('choice-grid').classList.add('hidden');
    $('answer-input').style.display = '';
    $('submit-btn').style.display = '';
    $('answer-input').focus();
  }
}

/* ============================================
   ANSWER HANDLING
   ============================================ */

function handleSubmit() {
  const userInput = $('answer-input').value.trim();
  if (!userInput) return;
  checkAnswer(userInput);
}

function handleChoiceAnswer(selectedChoice, btn) {
  checkAnswer(selectedChoice, btn);
}

function checkAnswer(userAnswer, clickedBtn) {
  const q = State.currentQuestion;
  if (!q) return;

  const isCorrect = userAnswer.toLowerCase() === q.answer.toLowerCase();
  State.totalAnswered++;

  if (isCorrect) {
    handleCorrectAnswer();
  } else {
    handleWrongAnswer(q.answer);
  }

  if (clickedBtn) {
    if (isCorrect) {
      clickedBtn.classList.add('correct-choice');
    } else {
      clickedBtn.classList.add('wrong-choice');
      const allBtns = $('choice-grid').querySelectorAll('.choice-btn');
      allBtns.forEach(b => {
        if (b.textContent === q.answer) {
          setTimeout(() => b.classList.add('correct-choice'), 300);
        }
      });
    }
  }
}

function handleCorrectAnswer() {
  State.totalCorrect++;
  State.streak++;
  State.bestStreak = Math.max(State.bestStreak, State.streak);
  State.correctThisRound++;

  // Award gems
  let gemsEarned = 1;
  if (State.streak >= 3) gemsEarned = 2;
  if (State.streak >= 5) gemsEarned = 3;
  if (State.streak >= 7) gemsEarned = 4;
  State.gems += gemsEarned;

  // Visual feedback
  $('answer-input').classList.add('correct-flash');
  showPraise(PraiseMessages[Math.floor(Math.random() * PraiseMessages.length)] + ` +${gemsEarned} 💎`, 'correct');
  launchConfetti(gemsEarned * 5 + 5);
  launchSparkles(8);

  updateHUD();
  updateProgress();
  checkLevelUp();

  // Streak celebration every 5
  if (State.streak > 0 && State.streak % 5 === 0) {
    showCelebration(CelebrationMessages[Math.floor(Math.random() * CelebrationMessages.length)]);
    return;
  }

  // Check if 3 correct answers reached
  if (State.correctThisRound >= State.correctNeededPerRound) {
    State.correctThisRound = 0;
    State.canRollDice = true;
    // Auto-switch to board game after a short delay
    setTimeout(() => {
      switchScreen('play');
      renderBoard();
      // Enable dice and show message
      $('dice-btn').disabled = false;
      $('dice-btn').classList.add('glow');
      $('board-instruction').textContent = `🎉 You earned a dice roll! Tap the dice to move your princess! 🎲`;
      $('board-instruction').style.color = 'var(--hot-pink)';
      launchConfetti(20);
    }, 1400);
  } else {
    setTimeout(() => nextQuestion(), 1300);
  }
}

function handleWrongAnswer(correctAnswer) {
  State.streak = 0;
  State.correctThisRound = Math.max(0, State.correctThisRound); // don't lose progress, just don't advance
  $('answer-input').classList.add('wrong-flash');
  $('question-card').classList.add('shake');
  showPraise(EncouragementMessages[Math.floor(Math.random() * EncouragementMessages.length)] + ` (Answer: ${correctAnswer})`, 'wrong');
  updateHUD();

  setTimeout(() => {
    $('question-card').classList.remove('shake');
    $('answer-input').classList.remove('wrong-flash');
    $('answer-input').value = '';
    $('answer-input').focus();
    if (State.currentQuestion && State.currentQuestion.choices) {
      $('choice-grid').querySelectorAll('.choice-btn').forEach(b => {
        b.classList.remove('correct-choice', 'wrong-choice');
      });
    }
  }, 2000);
}

/* ---------- PRAISE / FEEDBACK ---------- */
function showPraise(message, type) {
  const bubble = $('praise-bubble');
  bubble.textContent = message;
  bubble.className = 'praise-bubble show ' + type;
  setTimeout(() => bubble.classList.remove('show'), 2000);
}

function showCelebration(message) {
  $('celebration-msg').textContent = message;
  $('celebration-overlay').classList.add('show');
  launchConfetti(40);
  launchSparkles(30);
}

/* ---------- LEVEL SYSTEM ---------- */
function checkLevelUp() {
  const correctNeeded = State.level * 5;
  if (State.totalCorrect >= correctNeeded && State.totalCorrect % correctNeeded === 0) {
    State.level++;
    $('levelup-title').textContent = `LEVEL ${State.level}!`;
    $('levelup-msg').textContent = `${State.playerName}, you're now Level ${State.level}! ${getMathLevelData().label}`;
    $('hud-level').textContent = `⭐ Level ${State.level}`;
    $('levelup-overlay').classList.add('show');
    launchConfetti(50);
    launchSparkles(30);
  }
}

/* ---------- HUD & PROGRESS ---------- */
function updateHUD() {
  $('hud-gems').textContent = `💎 ${State.gems}`;
  $('hud-gems-2').textContent = `💎 ${State.gems}`;
  $('hud-streak').textContent = `🔥 ${State.streak}`;
  $('hud-level').textContent = `⭐ Level ${State.level}`;
  $('hud-achievements').textContent = `🏆 ${State.achievements.length}`;
  $('hud-gems-2').classList.add('gem-pop');
  setTimeout(() => $('hud-gems-2').classList.remove('gem-pop'), 600);
}

function updateProgress() {
  const answered = State.correctThisRound;
  const needed = State.correctNeededPerRound;
  const pct = Math.min((answered / needed) * 100, 100);
  $('progress-fill').style.width = pct + '%';
  if (answered >= needed) {
    $('progress-label').textContent = '🎉 Dice roll earned!';
  } else {
    $('progress-label').textContent = `${needed - answered} more correct to roll the dice! 🎲`;
  }
}

/* ============================================
   BOARD GAME LOGIC
   ============================================ */

function renderBoard() {
  const grid = $('board-grid');
  grid.innerHTML = '';

  // Render cells in grid order (not path order)
  for (let i = 0; i < TOTAL_CELLS; i++) {
    const cell = document.createElement('div');
    const info = getCellInfo(i);
    cell.className = `board-cell type-${info.type}`;
    cell.dataset.cellIndex = i;

    // Mark completed
    if (State.completedCells.has(i)) {
      cell.classList.add('completed');
    }

    // Mark current position
    if (i === BoardPath[State.boardPosition]) {
      cell.classList.add('current');
    }

    // Cell content
    const icon = document.createElement('span');
    icon.className = 'cell-icon';
    icon.textContent = info.icon;
    cell.appendChild(icon);

    if (info.label) {
      const label = document.createElement('span');
      label.className = 'cell-label';
      label.textContent = info.label;
      cell.appendChild(label);
    }

    // Princess token on current position
    if (i === BoardPath[State.boardPosition]) {
      const token = document.createElement('div');
      token.className = 'princess-token';
      token.id = 'princess-token';
      token.textContent = '👸';
      cell.appendChild(token);
    }

    grid.appendChild(cell);
  }

  updateAchievementsBar();
}

function updateAchievementsBar() {
  const bar = $('achievement-items');
  if (State.achievements.length === 0) {
    bar.textContent = 'Start your adventure!';
  } else {
    bar.textContent = State.achievements.join(' ');
  }
}

/* ---------- DICE ROLL ---------- */
function rollDice() {
  if (!State.canRollDice || State.isMoving) return;

  State.canRollDice = false;
  State.isMoving = true;

  // Disable dice
  const diceBtn = $('dice-btn');
  diceBtn.disabled = true;
  diceBtn.classList.remove('glow');
  diceBtn.classList.add('rolling');

  // Animate dice rolling
  const diceFaces = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣'];
  let rollCount = 0;
  const rollInterval = setInterval(() => {
    $('dice-result').textContent = diceFaces[Math.floor(Math.random() * 6)];
    rollCount++;
    if (rollCount >= 10) {
      clearInterval(rollInterval);
      finishDiceRoll();
    }
  }, 80);
}

function finishDiceRoll() {
  const diceBtn = $('dice-btn');
  diceBtn.classList.remove('rolling');

  const result = Math.floor(Math.random() * 6) + 1;
  State.diceRolls++;
  const diceFaces = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣'];
  $('dice-result').textContent = `${diceFaces[result - 1]} You rolled a ${result}!`;
  $('board-instruction').textContent = `Moving ${result} spaces... ✨`;
  $('board-instruction').style.color = 'var(--deep-purple)';

  // Move the princess step by step
  movePrincessStep(result, 0);
}

function movePrincessStep(totalSteps, stepCount) {
  if (stepCount >= totalSteps) {
    // Done moving — trigger the cell activity
    State.isMoving = false;
    triggerCellActivity();
    return;
  }

  // Move one cell forward
  const oldPos = State.boardPosition;
  // Don't go past the finish
  if (State.boardPosition < BoardPath.length - 1) {
    State.boardPosition++;
  }

  // Mark old cell as completed
  const oldCellIndex = BoardPath[oldPos];
  State.completedCells.add(oldCellIndex);

  renderBoard();

  // Move the token smoothly
  setTimeout(() => movePrincessStep(totalSteps, stepCount + 1), 500);
}

function triggerCellActivity() {
  const currentCellIndex = BoardPath[State.boardPosition];
  const info = getCellInfo(currentCellIndex);

  renderBoard();
  updateHUD();

  // If no activity (move cell), just go back to quiz
  if (!info.activity) {
    $('board-instruction').textContent = `You landed on a star space! ⭐ Keep studying for another roll!`;
    setTimeout(() => {
      switchScreen('quiz');
      nextQuestion();
    }, 2000);
    return;
  }

  // Trigger the activity overlay
  showActivity(info.activity, info);
}

/* ============================================
   ACTIVITY OVERLAY
   ============================================ */

function showActivity(activityType, cellInfo) {
  const activity = Activities[activityType];
  if (!activity) return;

  const ctx = { animal: cellInfo.animal || '' };

  // Set up overlay content
  $('activity-emoji').textContent = cellInfo.icon || '✨';
  $('activity-title').textContent = activity.title;
  $('activity-msg').textContent = activity.message(ctx);

  // Show choices, hide result
  const choicesContainer = $('activity-choices');
  const resultContainer = $('activity-result');
  choicesContainer.classList.remove('hidden');
  resultContainer.classList.add('hidden');
  choicesContainer.innerHTML = '';

  activity.choices.forEach((choice, idx) => {
    const btn = document.createElement('button');
    btn.className = 'activity-choice-btn';
    btn.innerHTML = `<span class="choice-emoji">${choice.emoji}</span><span>${choice.label}</span>`;
    btn.addEventListener('click', () => handleActivityChoice(activity, idx, ctx, btn));
    choicesContainer.appendChild(btn);
  });

  $('activity-overlay').classList.add('show');
  launchConfetti(10);
}

function handleActivityChoice(activity, choiceIdx, ctx, clickedBtn) {
  // Mark selected button
  $('activity-choices').querySelectorAll('.activity-choice-btn').forEach(b => {
    b.classList.add('selected');
    b.disabled = true;
  });
  clickedBtn.classList.add('selected');

  // Apply bonus if any
  if (activity.bonus) {
    activity.bonus(ctx);
  }

  // Record achievement
  const choice = activity.choices[choiceIdx];
  const achievementEmoji = choice.emoji;
  if (!State.achievements.includes(achievementEmoji)) {
    State.achievements.push(achievementEmoji);
  }

  // Show result
  const resultText = activity.results[choiceIdx](ctx);
  $('activity-result-text').textContent = resultText;
  $('activity-result').classList.remove('hidden');

  updateHUD();
  renderBoard();
  launchConfetti(20);
  launchSparkles(15);
}

/* ============================================
   CONFETTI & SPARKLES
   ============================================ */

const ConfettiColors = ['#ff69b4', '#ffd700', '#0096c7', '#9b59b6', '#2ecc71', '#e74c3c', '#f39c12', '#1abc9c'];
const ConfettiEmojis = ['✨', '💎', '⭐', '🌟', '💖', '🎉', '👑', '🦄'];

function launchConfetti(count) {
  for (let i = 0; i < count; i++) {
    const piece = document.createElement('div');
    if (Math.random() < 0.5) {
      piece.className = 'confetti';
      piece.style.background = ConfettiColors[Math.floor(Math.random() * ConfettiColors.length)];
      piece.style.left = Math.random() * 100 + 'vw';
      piece.style.animationDuration = (2 + Math.random() * 2) + 's';
      piece.style.animationDelay = (Math.random() * 0.5) + 's';
      piece.style.borderRadius = Math.random() < 0.5 ? '50%' : '0';
    } else {
      piece.className = 'sparkle';
      piece.style.left = Math.random() * 100 + 'vw';
      piece.style.fontSize = (16 + Math.random() * 20) + 'px';
      piece.textContent = ConfettiEmojis[Math.floor(Math.random() * ConfettiEmojis.length)];
      piece.style.animationDuration = (2 + Math.random() * 2) + 's';
    }
    document.body.appendChild(piece);
    setTimeout(() => piece.remove(), 4500);
  }
}

function launchSparkles(count) {
  for (let i = 0; i < count; i++) {
    const sparkle = document.createElement('div');
    sparkle.className = 'sparkle';
    sparkle.textContent = '✨';
    sparkle.style.left = Math.random() * 100 + 'vw';
    sparkle.style.fontSize = (14 + Math.random() * 16) + 'px';
    sparkle.style.animationDuration = (1.5 + Math.random() * 1.5) + 's';
    document.getElementById('sparkle-layer').appendChild(sparkle);
    setTimeout(() => sparkle.remove(), 3500);
  }
}

function generateBackgroundSparkles() {
  setInterval(() => {
    if (Math.random() < 0.4) {
      launchSparkles(1);
    }
  }, 800);
}
