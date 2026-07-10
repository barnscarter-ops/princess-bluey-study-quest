/* ============================================
   Princess Bluey's Study Quest - App Logic v2
   MORE questions! MORE games! MORE fun! 🌟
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
  correctThisRound: 0,
  correctNeededPerRound: 3,
  currentQuestion: null,
  boardPosition: 0,
  diceRolls: 0,
  canRollDice: false,
  isMoving: false,
  achievements: [],
  completedCells: new Set(),
  // Rotating indices so activities don't repeat in the same order
  riddleIndex: 0,
  factIndex: 0,
  storyIndex: 0,
  cookingIndex: 0,
  magicIndex: 0,
  animalGuessIndex: 0,
  dressupIndex: 0,
  danceIndex: 0,
};

/* ---------- MATH LEVELS ---------- */
const TimesTablesLevels = [
  { level: 1, label: '2, 5, 10 Tables', tables: [2, 5, 10] },
  { level: 2, label: '3, 4 Tables',     tables: [3, 4] },
  { level: 3, label: '6, 7 Tables',     tables: [6, 7] },
  { level: 4, label: '8, 9 Tables',     tables: [8, 9] },
  { level: 5, label: '11, 12 Tables',   tables: [11, 12] },
  { level: 6, label: 'Mixed Mastery!',  tables: [2,3,4,5,6,7,8,9,10,11,12] },
];

// Which operations to use at each level
function getAvailableOps(level) {
  if (level === 1) return ['add', 'add', 'add', 'subtract'];
  if (level === 2) return ['add', 'subtract', 'subtract', 'multiply'];
  if (level === 3) return ['add', 'subtract', 'multiply', 'multiply'];
  if (level === 4) return ['multiply', 'multiply', 'divide', 'missing'];
  return ['multiply', 'divide', 'missing', 'add', 'subtract'];
}

/* ---------- SPELLING LEVELS ---------- */
const SpellingLevels = [
  {
    level: 'S1', label: 'Princess Words - Easy',
    words: ['crown','magic','dress','fairy','castle','happy','party','friend','dream','dance',
            'pink','star','wish','love','gold','blue','rose','moon','sky','bird',
            'smile','play','cute','sweet','cozy','light','soft','warm','glad','neat'],
  },
  {
    level: 'S2', label: 'Bluey & Friends Words',
    words: ['puppy','family','silly','jump','laugh','lucky','charm','shine','sparkle','glitter',
            'bunny','fluffy','cuddle','sunny','merry','jolly','brave','clever','cheerful','bouncy',
            'twirl','giggle','skip','wag','fetch','howl','pounce','snuggle','zippy','frisky'],
  },
  {
    level: 'S3', label: 'Princess Words - Medium',
    words: ['kingdom','dragon','unicorn','treasure','beautiful','adventure','princess','wonderful','crystal','slipper',
            'enchanted','magical','blossom','rainbow','butterfly','favorite','imagine','laughter','grateful','graceful',
            'dazzle','glimmer','shimmer','majestic','radiant','elegant','charming','precious','splendid','delightful'],
  },
  {
    level: 'S4', label: 'Tricky Spells!',
    words: ['because','thought','through','people','friend','again','where','would','could','should',
            'special','different','beautiful','necessary','surprise','February','library','Wednesday','environment','believe',
            'separate','definitely','occasionally','immediately','unfortunately','embarrass','recommend','accommodate','lieutenant','particularly'],
  },
  {
    level: 'S5', label: 'Royal Vocabulary!',
    words: ['magnificent','extraordinary','courageous','confident','determined','mysterious','spectacular','triumphant',
            'glorious','enchantment','celebration','imagination','perseverance','compassionate','thoughtfulness',
            'courageous','phenomenal','breathtaking','accomplished','championship'],
  },
];

/* ---------- PRAISE MESSAGES ---------- */
const PraiseMessages = [
  "Amazing! 🌟", "You did it! 💖", "Fantastic! 👑", "Brilliant! ✨",
  "Superstar! ⭐", "Wonderful! 🌈", "Incredible! 🎉", "Magnificent! 💎",
  "Outstanding! 🦄", "Princess Power! 💪", "Sparkly work! ✨",
  "Bluey would be proud! 🐶", "You're a genius! 🧠", "Perfect! 💯",
  "So smart! 🎓", "Keep shining! 🌟", "Royal success! 👑",
  "Magical! 🔮", "Bravo! 👏", "Stupendous! 🌸",
  "On fire! 🔥", "Legendary! 🏆", "Epic! ⚡",
  "Gold star! 🥇", "Wowza! 🤩", "Pure genius! 💡",
  "Unstoppable! 🚀", "Champion! 🏅", "Nailed it! 🎯",
];

const EncouragementMessages = [
  "Almost! Try again, princess! 💕",
  "Not quite, but you're so close! 💪",
  "Good try! Bluey believes in you! 🐶",
  "Don't give up! You've got this! ✨",
  "Oops! Let's try once more! 🌈",
  "Nearly there! One more shot! 🎯",
  "Think think think! You can do it! 🤔💭",
  "So close! Try again! 🌟",
  "Keep going! You're almost there! 🌸",
];

const CelebrationMessages = [
  "You're on FIRE! 🔥🔥🔥",
  "Unstoppable princess! 🚀👑",
  "Five in a row! Brilliant! 🌟🌟🌟",
  "You're a maths magician! 🔮✨",
  "Super speller! Keep it up! 📖✨",
  "Nothing can stop you! 🦁💪",
  "Genius level UNLOCKED! 🧠✨",
  "10 in a row! LEGENDARY! 💥👑",
  "You're absolutely incredible! 🌈🎉",
];

/* ============================================
   BOARD GAME DATA
   ============================================ */

const BOARD_COLS = 7;
const BOARD_ROWS = 5;
const TOTAL_CELLS = BOARD_COLS * BOARD_ROWS; // 35 cells

function buildBoardPath() {
  const path = [];
  for (let row = 0; row < BOARD_ROWS; row++) {
    if (row % 2 === 0) {
      for (let col = 0; col < BOARD_COLS; col++) path.push(row * BOARD_COLS + col);
    } else {
      for (let col = BOARD_COLS - 1; col >= 0; col--) path.push(row * BOARD_COLS + col);
    }
  }
  return path;
}

const BoardPath = buildBoardPath();
const CellTypes = {};

// Start & Finish
CellTypes[0]  = { type: 'start',  icon: '🏰', label: 'Start!',     activity: null };
CellTypes[34] = { type: 'finish', icon: '👑', label: 'Royal Ball!', activity: 'finish' };

// Animal rescue
[[3,'🐶'], [8,'🐰'], [21,'🦊'], [32,'🐼']].forEach(([idx, animal]) => {
  CellTypes[idx] = { type: 'animal', icon: animal, label: 'Rescue!', activity: 'animal', animal };
});

// Dress-up
[5, 18, 30].forEach(idx => {
  CellTypes[idx] = { type: 'dressup', icon: '👗', label: 'Dress Up!', activity: 'dressup' };
});

// Nail salon
[16].forEach(idx => {
  CellTypes[idx] = { type: 'nails', icon: '💅', label: 'Nail Salon!', activity: 'nails' };
});

// Hair salon
[20].forEach(idx => {
  CellTypes[idx] = { type: 'hair', icon: '💇', label: 'Hair Salon!', activity: 'hair' };
});

// Tea party
[25].forEach(idx => {
  CellTypes[idx] = { type: 'tea', icon: '🍰', label: 'Tea Party!', activity: 'tea' };
});

// Gems (kept a couple)
[11, 31].forEach(idx => {
  CellTypes[idx] = { type: 'gems', icon: '💎', label: 'Gem Bonus!', activity: 'gems' };
});

// Surprise
[14, 33].forEach(idx => {
  CellTypes[idx] = { type: 'surprise', icon: '🎉', label: 'Surprise!', activity: 'surprise' };
});

// ---- NEW CELL TYPES ----

// Treasure hunt
[2, 9, 22, 28].forEach(idx => {
  CellTypes[idx] = { type: 'treasure', icon: '🎁', label: 'Treasure!', activity: 'treasure' };
});

// Riddle
[7, 23].forEach(idx => {
  CellTypes[idx] = { type: 'riddle', icon: '🤔', label: 'Riddle!', activity: 'riddle' };
});

// True or False
[10, 29].forEach(idx => {
  CellTypes[idx] = { type: 'trueFalse', icon: '🤓', label: 'True or False?', activity: 'trueFalse' };
});

// Story Adventure
[12, 27].forEach(idx => {
  CellTypes[idx] = { type: 'story', icon: '📖', label: 'Story Time!', activity: 'story' };
});

// Cooking / Potion
[4, 24].forEach(idx => {
  CellTypes[idx] = { type: 'cooking', icon: '🧪', label: 'Magic Brew!', activity: 'cooking' };
});

// Magic Show
[15, 26].forEach(idx => {
  CellTypes[idx] = { type: 'magic', icon: '🪄', label: 'Magic Show!', activity: 'magicShow' };
});

// Animal Guessing Game
[1, 17].forEach(idx => {
  CellTypes[idx] = { type: 'animalGuess', icon: '🐾', label: 'Guess It!', activity: 'animalGuess' };
});

// Dance Party
[6, 19].forEach(idx => {
  CellTypes[idx] = { type: 'dance', icon: '🕺', label: 'Dance Time!', activity: 'dance' };
});

function getCellInfo(cellIndex) {
  return CellTypes[cellIndex] || { type: 'move', icon: '⭐', label: '', activity: null };
}

/* ============================================
   ACTIVITY DATA
   ============================================ */

// ---- RIDDLES (12 total) ----
const Riddles = [
  {
    q: "I have wings but cannot fly, and I have a tail but cannot wag. What am I?",
    choices: [{ e: "✈️", l: "Airplane" }, { e: "🎀", l: "Kite" }, { e: "🦅", l: "Eagle" }, { e: "🐟", l: "Fish" }],
    answer: 0,
  },
  {
    q: "The more you take, the more you leave behind. What am I?",
    choices: [{ e: "🍕", l: "Pizza" }, { e: "👣", l: "Footsteps" }, { e: "💰", l: "Money" }, { e: "⏰", l: "Time" }],
    answer: 1,
  },
  {
    q: "I have cities but no houses, mountains but no trees. What am I?",
    choices: [{ e: "🌍", l: "A Planet" }, { e: "🗺️", l: "A Map" }, { e: "🖼️", l: "A Painting" }, { e: "💭", l: "A Dream" }],
    answer: 1,
  },
  {
    q: "What gets wetter the more it dries?",
    choices: [{ e: "🌧️", l: "Rain Cloud" }, { e: "🧊", l: "Ice Cube" }, { e: "🧺", l: "A Towel" }, { e: "🌊", l: "Ocean" }],
    answer: 2,
  },
  {
    q: "I have hands but cannot clap. What am I?",
    choices: [{ e: "🤖", l: "A Robot" }, { e: "⏰", l: "A Clock" }, { e: "👻", l: "A Ghost" }, { e: "🌵", l: "A Cactus" }],
    answer: 1,
  },
  {
    q: "What goes up but never comes down?",
    choices: [{ e: "🎈", l: "A Balloon" }, { e: "🚀", l: "A Rocket" }, { e: "🎂", l: "Your Age" }, { e: "🌞", l: "The Sun" }],
    answer: 2,
  },
  {
    q: "I have a neck but no head. What am I?",
    choices: [{ e: "🧣", l: "A Scarf" }, { e: "🍼", l: "A Bottle" }, { e: "🎸", l: "A Guitar" }, { e: "🦒", l: "A Giraffe" }],
    answer: 2,
  },
  {
    q: "I can travel the whole world without moving from my spot. What am I?",
    choices: [{ e: "🦅", l: "An Eagle" }, { e: "📬", l: "A Stamp" }, { e: "🌈", l: "A Rainbow" }, { e: "🎠", l: "A Carousel" }],
    answer: 1,
  },
  {
    q: "I'm light as a feather, but the strongest person can't hold me long. What am I?",
    choices: [{ e: "💨", l: "Your Breath" }, { e: "🕊️", l: "A Feather" }, { e: "💭", l: "A Thought" }, { e: "☁️", l: "A Cloud" }],
    answer: 0,
  },
  {
    q: "What has many teeth but can't bite?",
    choices: [{ e: "🦈", l: "A Shark" }, { e: "🐊", l: "Crocodile" }, { e: "🪥", l: "A Comb" }, { e: "⚙️", l: "A Gear" }],
    answer: 2,
  },
  {
    q: "I'm always in front of you but can never be seen. What am I?",
    choices: [{ e: "👁️", l: "Your Eye" }, { e: "⏳", l: "The Future" }, { e: "🕳️", l: "A Hole" }, { e: "🌬️", l: "The Wind" }],
    answer: 1,
  },
  {
    q: "What has a head and a tail but no body?",
    choices: [{ e: "🐍", l: "A Snake" }, { e: "🪙", l: "A Coin" }, { e: "🏹", l: "An Arrow" }, { e: "☄️", l: "A Comet" }],
    answer: 1,
  },
];

// ---- TRUE / FALSE FACTS (16 total) ----
const TrueFalseFacts = [
  { fact: "A group of flamingos is called a 'flamboyance'! 🦩", isTrue: true,  fun: "Yes! And they get their pink color from the food they eat!" },
  { fact: "Butterflies taste with their feet! 🦋",               isTrue: true,  fun: "Yes! They have taste sensors on their feet to find food!" },
  { fact: "Elephants are the only animals that can't jump! 🐘",  isTrue: true,  fun: "Yes! Their legs are too heavy — but they're great swimmers!" },
  { fact: "Honey never ever expires! 🍯",                        isTrue: true,  fun: "Archaeologists found 3000-year-old honey in Egypt — still good!" },
  { fact: "Octopuses have 3 hearts! 🐙",                        isTrue: true,  fun: "Two pump blood to the gills, one pumps it to the body!" },
  { fact: "Polar bears have white fur AND white skin! 🐻‍❄️",    isTrue: false, fun: "Actually polar bears have BLACK skin under their white fur!" },
  { fact: "Snails can sleep for 3 years! 🐌",                   isTrue: true,  fun: "Snails hibernate when it's too dry and can sleep up to 3 years!" },
  { fact: "Tigers have striped skin, not just striped fur! 🐯",  isTrue: true,  fun: "If you shaved a tiger, the stripes on its skin are still there!" },
  { fact: "Dogs can see in full color just like humans! 🐕",     isTrue: false, fun: "Dogs can only see blues and yellows — not red or green!" },
  { fact: "A cloud can weigh over a million pounds! ☁️",         isTrue: true,  fun: "All those tiny water droplets add up to enormous weight!" },
  { fact: "Starfish have a brain just like us! ⭐",              isTrue: false, fun: "Starfish have NO brain or blood — they use seawater instead!" },
  { fact: "Penguins propose with a pebble! 🐧",                  isTrue: true,  fun: "Male penguins find the best pebble they can and give it as a gift!" },
  { fact: "Cows have best friends and get sad when separated! 🐄", isTrue: true, fun: "Cows form close friendships and show stress when apart from their BFF!" },
  { fact: "Rainbows are actually full circles, not arches! 🌈",  isTrue: true,  fun: "From an airplane you can see the full circle — the ground hides the bottom!" },
  { fact: "Sea otters hold hands while sleeping! 🦦",            isTrue: true,  fun: "They float in 'rafts' and hold paws so they don't drift apart — so cute! 💕" },
  { fact: "All cats are scared of cucumbers! 🐱",                isTrue: false, fun: "Some cats are startled by surprise cucumbers — but not all of them!" },
];

// ---- STORY ADVENTURES (6 total) ----
const StoryAdventures = [
  {
    setup: "You're exploring a magical forest and find two secret paths! ✨ Which do you take?",
    choices: [{ e: "🌸", l: "The Flower Path" }, { e: "⚡", l: "The Lightning Path" }],
    results: [
      "The flower path leads to a meadow full of magical unicorns! 🦄🌸 They invite you to dance! +2 💎",
      "The lightning path reveals a rainbow waterfall and a hidden gem cave! 🌈💧 +3 💎",
    ],
    gems: [2, 3],
  },
  {
    setup: "A friendly dragon wants to give you a gift! 🐉 What do you ask for?",
    choices: [{ e: "✨", l: "Magic Powers" }, { e: "🗺️", l: "A Treasure Map" }],
    results: [
      "The dragon gives you sparkle powers! Everything you touch glows! ✨👑 So magical! +2 💎",
      "The dragon gives you a map to Princess Island! 🗺️🏝️ Adventure awaits! +3 💎",
    ],
    gems: [2, 3],
  },
  {
    setup: "You find a magic lamp! The genie grants you ONE wish. What do you wish for?",
    choices: [{ e: "🌈", l: "A Rainbow Castle" }, { e: "🐉", l: "A Pet Dragon" }],
    results: [
      "POOF! Your very own rainbow castle appears with 7 colored towers! 🏰🌈 You're royalty! +2 💎",
      "POOF! A tiny sparkly dragon appears! 🐉✨ It breathes glitter instead of fire! +3 💎",
    ],
    gems: [2, 3],
  },
  {
    setup: "A mermaid offers you a magic shell with a special power! Which do you choose?",
    choices: [{ e: "🌊", l: "Breathe Underwater" }, { e: "🐾", l: "Talk to Animals" }],
    results: [
      "You dive in and discover a whole underwater kingdom! 🧜‍♀️🏰 The mermaid queen calls you her friend! +2 💎",
      "You can now understand every animal! Even the birds sing your name! 🐦🦋🐿️ +3 💎",
    ],
    gems: [2, 3],
  },
  {
    setup: "You stumble upon a magical bakery in the clouds! ☁️ What do you order?",
    choices: [{ e: "🌟", l: "Star Cake" }, { e: "🌈", l: "Rainbow Cookies" }],
    results: [
      "The star cake makes you float 3 feet off the ground with joy! ⭐🎂 +2 💎",
      "Each rainbow cookie gives you a new magical power for one hour! 🌈🍪 +3 💎",
    ],
    gems: [2, 3],
  },
  {
    setup: "A fairy godmother appears! ✨ She can grant you magic for one day. What kind?",
    choices: [{ e: "🔮", l: "See the Future" }, { e: "🌺", l: "Make Plants Grow" }],
    results: [
      "You can see one minute into the future! You ace every test and win every game! 🔮✨ +2 💎",
      "Every flower you touch blooms instantly! Your garden becomes the most beautiful in the kingdom! 🌺🌸🌼 +3 💎",
    ],
    gems: [2, 3],
  },
];

// ---- COOKING / POTION (3 recipes) ----
const CookingActivities = [
  {
    title: "🧪 Brew a Magic Potion!",
    setup: "Pick your secret ingredient for the magic potion!",
    choices: [
      { e: "🌟", l: "Stardust" },
      { e: "🌈", l: "Rainbow Drops" },
      { e: "🍓", l: "Magic Berry" },
      { e: "🌙", l: "Moonlight" },
    ],
    results: [
      "You added stardust! ✨ The potion turns gold and makes you glow like a star all day! 🌟 +3 💎",
      "You added rainbow drops! 🌈 The potion turns every color at once — you can change your hair color at will! +2 💎",
      "You added a magic berry! 🍓 The potion smells incredible and gives you super speed! +3 💎",
      "You added moonlight! 🌙 The potion shimmers silver and lets you see in the dark like a cat! +2 💎",
    ],
    gems: [3, 2, 3, 2],
  },
  {
    title: "🎂 Bake a Magic Cake!",
    setup: "Pick a magical topping for the enchanted cake!",
    choices: [
      { e: "🌸", l: "Flower Petals" },
      { e: "✨", l: "Fairy Dust" },
      { e: "🍯", l: "Magic Honey" },
      { e: "💎", l: "Crystal Sprinkles" },
    ],
    results: [
      "You chose flower petals! 🌸 The cake blooms and real flowers grow from it! Everyone wants a piece! +2 💎",
      "You chose fairy dust! ✨ The cake glows and everyone who eats it can fly for 10 minutes! +3 💎",
      "You chose magic honey! 🍯 The sweetest cake EVER — it makes everyone laugh with joy! +2 💎",
      "You chose crystal sprinkles! 💎 The cake sparkles like diamonds — the fanciest in the kingdom! +3 💎",
    ],
    gems: [2, 3, 2, 3],
  },
  {
    title: "🌺 Mix a Garden Spell!",
    setup: "Which flower will go in your magical garden spell?",
    choices: [
      { e: "🌻", l: "Sunflower" },
      { e: "🌹", l: "Rose" },
      { e: "🌷", l: "Tulip" },
      { e: "💐", l: "Wildflowers" },
    ],
    results: [
      "You picked sunflowers! 🌻 They grow 10 feet tall and attract butterflies everywhere you go! +2 💎",
      "You picked roses! 🌹 Magic roses glow pink at night and smell like pure happiness! +3 💎",
      "You picked tulips! 🌷 Rainbow-colored tulips now grow whenever you skip! +2 💎",
      "You picked wildflowers! 💐 A whole magical meadow appears around your house! +3 💎",
    ],
    gems: [2, 3, 2, 3],
  },
];

// ---- MAGIC SHOWS (3 shows) ----
const MagicShows = [
  {
    setup: "It's magic show time! 🪄 Pick your amazing trick!",
    choices: [
      { e: "🎩", l: "Rabbit from Hat" },
      { e: "🃏", l: "Mind Reading" },
      { e: "🌟", l: "Stardust Spell" },
    ],
    results: [
      "POOF! A fluffy bunny hops right out of your hat! 🐰🎩 The crowd goes absolutely WILD! +2 💎",
      "You guess everyone's secret word perfectly! 🃏✨ They can't believe it — you're amazing! +2 💎",
      "You cast stardust into the sky and real shooting stars appear! 🌟💫 Everyone gasps! +3 💎",
    ],
    gems: [2, 2, 3],
  },
  {
    setup: "The Royal Magic Show begins! ✨ Which grand illusion will you perform?",
    choices: [
      { e: "🔮", l: "Crystal Ball" },
      { e: "🦋", l: "Butterfly Release" },
      { e: "🌊", l: "Ocean in a Bowl" },
    ],
    results: [
      "Your crystal ball glows! You predict three things that come true instantly! 🔮💖 Amazing! +2 💎",
      "A thousand butterflies fly out of your cape! 🦋🦋🦋 It's the most beautiful thing ever! +3 💎",
      "You summon a miniature ocean in a bowl complete with tiny waves and fish! 🌊🐠 Whoa! +3 💎",
    ],
    gems: [2, 3, 3],
  },
  {
    setup: "Pick a magic trick to dazzle the royal court! 🏰",
    choices: [
      { e: "🎈", l: "Balloon Animals" },
      { e: "🌈", l: "Rainbow Maker" },
      { e: "⭐", l: "Stars from Nothing" },
    ],
    results: [
      "One balloon becomes an entire zoo of animals! 🎈🐘🦒🦁 Incredible! +2 💎",
      "You wave your hands and a real rainbow appears indoors! 🌈✨ Everyone cheers! +3 💎",
      "You reach into thin air and pull out actual glowing stars! ⭐⭐⭐ Pure magic! +3 💎",
    ],
    gems: [2, 3, 3],
  },
];

// ---- ANIMAL GUESSING GAME (12 animals) ----
const AnimalGuesses = [
  {
    clues: "I'm black and white 🖤🤍, I eat bamboo 🎋, and I'm from China. What am I?",
    choices: [{ e: "🦓", l: "Zebra" }, { e: "🐼", l: "Panda" }, { e: "🐧", l: "Penguin" }, { e: "🐄", l: "Cow" }],
    answer: 1,
  },
  {
    clues: "I have the longest neck of any animal 🦒 and I love munching on treetops! What am I?",
    choices: [{ e: "🦒", l: "Giraffe" }, { e: "🐘", l: "Elephant" }, { e: "🦌", l: "Deer" }, { e: "🐪", l: "Camel" }],
    answer: 0,
  },
  {
    clues: "I have 8 arms 🐙, can change color, and I live in the ocean! What am I?",
    choices: [{ e: "🦀", l: "Crab" }, { e: "🦑", l: "Squid" }, { e: "🐙", l: "Octopus" }, { e: "🐠", l: "Clownfish" }],
    answer: 2,
  },
  {
    clues: "I hop 🦘, carry my baby in a pouch, and I'm from Australia! What am I?",
    choices: [{ e: "🐨", l: "Koala" }, { e: "🐸", l: "Frog" }, { e: "🦘", l: "Kangaroo" }, { e: "🐻", l: "Bear" }],
    answer: 2,
  },
  {
    clues: "I'm the fastest land animal ⚡ with spots, not stripes. What am I?",
    choices: [{ e: "🐯", l: "Tiger" }, { e: "🦁", l: "Lion" }, { e: "🦓", l: "Zebra" }, { e: "🐆", l: "Cheetah" }],
    answer: 3,
  },
  {
    clues: "I'm tiny ✨ and glow in the dark on warm summer nights. What am I?",
    choices: [{ e: "🪲", l: "Firefly" }, { e: "🐛", l: "Caterpillar" }, { e: "🐝", l: "Bee" }, { e: "🦟", l: "Mosquito" }],
    answer: 0,
  },
  {
    clues: "I'm the largest animal on Earth 🌊 and I sing beautiful songs underwater! 🎵 What am I?",
    choices: [{ e: "🦈", l: "Shark" }, { e: "🐬", l: "Dolphin" }, { e: "🐊", l: "Crocodile" }, { e: "🐋", l: "Blue Whale" }],
    answer: 3,
  },
  {
    clues: "I'm bright pink 🌸, I stand on ONE leg, and I live near water. What am I?",
    choices: [{ e: "🕊️", l: "Dove" }, { e: "🦩", l: "Flamingo" }, { e: "🦢", l: "Swan" }, { e: "🐦", l: "Heron" }],
    answer: 1,
  },
  {
    clues: "I'm covered in sharp spines 🌿 and I curl into a ball when I'm scared! What am I?",
    choices: [{ e: "🦔", l: "Hedgehog" }, { e: "🐢", l: "Turtle" }, { e: "🦎", l: "Lizard" }, { e: "🐇", l: "Rabbit" }],
    answer: 0,
  },
  {
    clues: "I sleep hanging upside down 🙃, come out at night 🌙, and I can fly! What am I?",
    choices: [{ e: "🦅", l: "Eagle" }, { e: "🦉", l: "Owl" }, { e: "🦇", l: "Bat" }, { e: "🐦", l: "Swift" }],
    answer: 2,
  },
  {
    clues: "I'm tiny 🐜, I build huge colonies, and I can carry 50 times my own body weight! What am I?",
    choices: [{ e: "🐝", l: "Bee" }, { e: "🪲", l: "Beetle" }, { e: "🦗", l: "Cricket" }, { e: "🐜", l: "Ant" }],
    answer: 3,
  },
  {
    clues: "I'm the biggest cat 🐯, I'm from Asia, and I have beautiful stripes. What am I?",
    choices: [{ e: "🦁", l: "Lion" }, { e: "🐆", l: "Leopard" }, { e: "🐯", l: "Tiger" }, { e: "🦓", l: "Cheetah" }],
    answer: 2,
  },
];

// ---- DANCE PARTY (3 parties) ----
const DanceParties = [
  {
    setup: "🕺 DANCE PARTY TIME! Which incredible move do you bust out?",
    choices: [
      { e: "🦩", l: "The Flamingo" },
      { e: "🌊", l: "The Wave" },
      { e: "⭐", l: "The Star Spin" },
      { e: "🤸", l: "The Cartwheel" },
    ],
    results: [
      "You flamingo-dance on one leg and EVERYONE copies you! 🦩✨ Dance floor QUEEN! +2 💎",
      "Your wave move travels around the entire room! 🌊🎉 The crowd goes WILD! +2 💎",
      "You spin like a shooting star — dazzling everyone! ⭐💫 Standing ovation! +3 💎",
      "A PERFECT cartwheel across the dance floor! 🤸🌟 The crowd goes absolutely crazy! +3 💎",
    ],
    gems: [2, 2, 3, 3],
  },
  {
    setup: "🎵 Bluey wants a dance battle! What's your signature move?",
    choices: [
      { e: "🤖", l: "The Robot" },
      { e: "🦁", l: "The Lion Roar" },
      { e: "🌈", l: "Rainbow Arms" },
      { e: "💃", l: "The Royal Twirl" },
    ],
    results: [
      "Beep boop! Your robot dance is SO good, Bluey thinks you might actually be a robot! 🤖😂 +2 💎",
      "ROAR! Your lion roar dance move is fierce AND funny — everyone laughs and loves it! 🦁 +2 💎",
      "Your rainbow arms wave in all colors — it actually looks like a real rainbow appeared! 🌈✨ +3 💎",
      "You twirl 10 times without getting dizzy! 💃✨ The most graceful dancer in the room! +3 💎",
    ],
    gems: [2, 2, 3, 3],
  },
  {
    setup: "🎤 Karaoke dance time! Pick your song style and shine!",
    choices: [
      { e: "👑", l: "Princess Ballad" },
      { e: "⚡", l: "Pop Dance Hit" },
      { e: "🌙", l: "Moonlight Waltz" },
    ],
    results: [
      "You sing a princess ballad and actual birds start singing along outside! 👑🐦 So magical! +2 💎",
      "Your pop dance goes viral — everyone in the kingdom wants to learn your moves! ⚡🌟 +3 💎",
      "Your moonlight waltz is so graceful, the stars come out early just to watch you! 🌙⭐ +3 💎",
    ],
    gems: [2, 3, 3],
  },
];

// ---- TREASURE HUNT MESSAGES ----
const TreasureMessages = [
  "You found the GOLDEN CHEST! 🥇 It's overflowing with royal gems!",
  "The chest opens and magical sparkles fly out! ✨💎 So many gems!",
  "Inside the chest is a note from Bluey! 🐶 'For my best adventurer!' Plus gems!",
  "A beautiful gem crown sits inside! 👑💎 You put it on and feel like royalty!",
  "A whole rainbow of crystals inside! 🌈💎 All of them are yours to keep!",
];

// ---- EXPANDED DRESS-UP SCENARIOS (3) ----
const DressUpScenarios = [
  {
    choices: [{ e: "👗", l: "Pink Gown" }, { e: "💃", l: "Red Dress" }, { e: "🩰", l: "Ballet Tutu" }, { e: "🧚", l: "Fairy Dress" }],
    results: [
      "Beautiful! The pink gown sparkles in the sunlight! 💖✨",
      "Stunning! The red dress is fit for a queen! 💃👑",
      "Lovely! The ballet tutu is so twirly and fun! 🩰🌟",
      "Magical! The fairy dress shimmers with real pixie dust! 🧚✨",
    ],
  },
  {
    choices: [{ e: "🌹", l: "Velvet Rose Gown" }, { e: "🌊", l: "Ocean Blue Dress" }, { e: "☁️", l: "Cloud White Gown" }, { e: "🌙", l: "Midnight Purple" }],
    results: [
      "Elegant! The velvet rose gown makes you look like a rose queen! 🌹👑",
      "Breathtaking! The ocean blue dress shimmers like the sea! 🌊💙",
      "Dreamy! The cloud white gown floats as you walk! ☁️✨",
      "Mysterious! The midnight purple is the most glamorous dress ever! 🌙💜",
    ],
  },
  {
    choices: [{ e: "🌸", l: "Cherry Blossom" }, { e: "🦋", l: "Butterfly Dress" }, { e: "🌿", l: "Enchanted Forest" }, { e: "⭐", l: "Starlight Dress" }],
    results: [
      "Perfect! Cherry blossom petals fall all around you as you walk! 🌸🌸",
      "Magical! The butterfly wings look absolutely real! 🦋✨",
      "Enchanting! Fireflies light up your gown when it gets dark! 🌿🔥",
      "Dazzling! The starlight dress makes you glow like a real star! ⭐💫",
    ],
  },
];

// ---- NAIL SCENARIOS (2) ----
const NailScenarios = [
  {
    choices: [{ e: "💅", l: "Pink Polish" }, { e: "💙", l: "Blue Polish" }, { e: "💜", l: "Purple Polish" }, { e: "🌈", l: "Rainbow Polish" }],
    results: [
      "Gorgeous! Your nails sparkle bright pink! 💅💖",
      "So pretty! Bluey-blue nails for a Bluey fan! 💙🐶",
      "Royal purple nails! So incredibly elegant! 💜👑",
      "Rainbow nails! The most magical nails EVER! 🌈✨",
    ],
  },
  {
    choices: [{ e: "⭐", l: "Gold Stars" }, { e: "🌸", l: "Flower Design" }, { e: "🦋", l: "Butterfly Art" }, { e: "💎", l: "Gem Design" }],
    results: [
      "Gold star nails! You ARE a star! ⭐✨ So stylish!",
      "Beautiful flower nail art — each nail is a different flower! 🌸🌺🌻",
      "Butterfly nail art! Your nails look like tiny butterfly wings! 🦋💕",
      "Gem designs on every nail! You look like royalty! 💎👑",
    ],
  },
];

// ---- HAIR SCENARIOS (2) ----
const HairScenarios = [
  {
    choices: [{ e: "👧", l: "Long & Flowy" }, { e: "💇", l: "Curly Curls" }, { e: "👩", l: "Royal Bun" }, { e: "🧸", l: "Twin Braids" }],
    results: [
      "Beautiful! Long flowing princess hair that catches the breeze! 👧✨",
      "Bouncy curls! So fun and perfect! 💇💕",
      "A royal bun! Fit for a ball! 👩👑",
      "Twin braids! Adorable and regal! 🧸💖",
    ],
  },
  {
    choices: [{ e: "🌸", l: "Flower Crown" }, { e: "🌟", l: "Star Clips" }, { e: "🎀", l: "Giant Bow" }, { e: "👑", l: "Tiny Tiara" }],
    results: [
      "A flower crown! Real flowers arranged beautifully! 🌸🌼 So gorgeous!",
      "Star clips all through your hair! ✨⭐ You look like the night sky!",
      "The biggest, pinkest bow ever! 🎀💖 Everyone compliments it!",
      "A tiny golden tiara! 👑✨ Now everyone knows you're royalty!",
    ],
  },
];

// ---- TEA SCENARIOS (2) ----
const TeaScenarios = [
  {
    choices: [{ e: "🍰", l: "Cupcake" }, { e: "🧁", l: "Muffin" }, { e: "🍪", l: "Cookie" }, { e: "🫖", l: "Just Tea" }],
    results: [
      "Yum! That cupcake was delicious! Bluey loved it too! 🍰🐶",
      "A tasty muffin! Perfect for a princess tea party! 🧁✨",
      "A crunchy cookie! Nom nom nom! 🍪💖",
      "A lovely cup of tea with Bluey! So cozy and relaxing! 🫖💕",
    ],
  },
  {
    choices: [{ e: "🍓", l: "Strawberry Tart" }, { e: "🍫", l: "Chocolate Éclair" }, { e: "🥐", l: "Croissant" }, { e: "🍮", l: "Fancy Pudding" }],
    results: [
      "A strawberry tart with real magic strawberries! 🍓✨ So fancy and delicious!",
      "A chocolate éclair! The most delicious thing ever! 🍫💖 Bluey wants one too!",
      "A perfectly golden croissant! 🥐 You feel like you're in Paris!",
      "A rainbow pudding — each layer is a different flavor! 🍮🌈 Amazing!",
    ],
  },
];

/* ============================================
   DOM SHORTCUTS
   ============================================ */
const $ = (id) => document.getElementById(id);

const screens = {
  welcome: $('welcome-screen'),
  quiz:    $('quiz-screen'),
  play:    $('play-screen'),
  puzzle:  $('puzzle-screen'),
};

/* ============================================
   INIT
   ============================================ */
document.addEventListener('DOMContentLoaded', () => {
  $('start-btn').addEventListener('click', startQuest);
  $('player-name').addEventListener('keydown', (e) => { if (e.key === 'Enter') startQuest(); });

  $('submit-btn').addEventListener('click', handleSubmit);
  $('answer-input').addEventListener('keydown', (e) => { if (e.key === 'Enter') handleSubmit(); });

  $('view-board-btn').addEventListener('click', () => { switchScreen('play'); renderBoard(); });
  $('back-to-quiz').addEventListener('click', () => switchScreen('quiz'));

  $('view-puzzle-btn').addEventListener('click', () => { switchScreen('puzzle'); startPuzzle(); });
  $('back-to-quiz-from-puzzle').addEventListener('click', () => switchScreen('quiz'));
  $('puzzle-restart').addEventListener('click', startPuzzle);
  $('dice-btn').addEventListener('click', rollDice);

  $('levelup-continue').addEventListener('click', () => { $('levelup-overlay').classList.remove('show'); });

  $('celebration-continue').addEventListener('click', () => {
    $('celebration-overlay').classList.remove('show');
    nextQuestion();
  });

  $('activity-continue').addEventListener('click', () => {
    $('activity-overlay').classList.remove('show');
    switchScreen('quiz');
    nextQuestion();
  });

  renderBoard();
  generateBackgroundSparkles();

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
});

/* ============================================
   START
   ============================================ */
function startQuest() {
  const nameInput = $('player-name').value.trim();
  State.playerName = nameInput || 'Princess';
  $('hud-name').textContent  = `👑 ${State.playerName}`;
  $('hud-name-2').textContent = `👑 ${State.playerName}`;
  switchScreen('quiz');
  nextQuestion();
  launchConfetti(15);
}

function switchScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove('active'));
  screens[name].classList.add('active');
}

/* ============================================
   QUESTION GENERATION
   ============================================ */

function nextQuestion() {
  $('choice-grid').classList.add('hidden');
  $('choice-grid').innerHTML = '';
  $('answer-input').style.display = '';
  $('submit-btn').style.display = '';
  $('answer-input').classList.remove('correct-flash', 'wrong-flash');
  $('answer-input').value = '';

  let qType;
  if (State.level <= 2) {
    qType = 'math';
  } else if (State.level <= 4) {
    qType = State.totalAnswered % 2 === 0 ? 'math' : 'spelling';
  } else {
    qType = Math.random() < 0.5 ? 'math' : 'spelling';
  }

  State.currentQuestion = qType === 'math' ? generateMathQuestion() : generateSpellingQuestion();
  displayQuestion(State.currentQuestion);
}

/* ---- MATH ---- */
function generateMathQuestion() {
  const ops = getAvailableOps(State.level);
  const op = ops[Math.floor(Math.random() * ops.length)];
  const levelData = getMathLevelData();

  switch (op) {
    case 'add':      return generateAddQuestion();
    case 'subtract': return generateSubtractQuestion();
    case 'divide':   return generateDivideQuestion(levelData);
    case 'missing':  return generateMissingQuestion(levelData);
    default:         return generateMultiplyQuestion(levelData);
  }
}

function generateAddQuestion() {
  const max = Math.min(10 + State.level * 8, 99);
  const a = Math.floor(Math.random() * max) + 1;
  const b = Math.floor(Math.random() * max) + 1;
  return { type: 'math', badge: '➕ Addition', prompt: `${a} + ${b} = ?`, answer: (a + b).toString() };
}

function generateSubtractQuestion() {
  const max = Math.min(10 + State.level * 8, 99);
  const b = Math.floor(Math.random() * (max - 1)) + 1;
  const a = b + Math.floor(Math.random() * max) + 1; // ensures a > b, no negatives
  return { type: 'math', badge: '➖ Subtraction', prompt: `${a} − ${b} = ?`, answer: (a - b).toString() };
}

function generateMultiplyQuestion(levelData) {
  const table = levelData.tables[Math.floor(Math.random() * levelData.tables.length)];
  const mult  = Math.floor(Math.random() * 12) + 1;
  return { type: 'math', badge: `✖️ ${levelData.label}`, prompt: `${table} × ${mult} = ?`, answer: (table * mult).toString() };
}

function generateDivideQuestion(levelData) {
  const table = levelData.tables[Math.floor(Math.random() * levelData.tables.length)];
  const mult  = Math.floor(Math.random() * 10) + 2;
  const product = table * mult;
  if (Math.random() < 0.5) {
    return { type: 'math', badge: '➗ Division', prompt: `${product} ÷ ${table} = ?`, answer: mult.toString() };
  } else {
    return { type: 'math', badge: '➗ Division', prompt: `${product} ÷ ${mult} = ?`, answer: table.toString() };
  }
}

function generateMissingQuestion(levelData) {
  const table = levelData.tables[Math.floor(Math.random() * levelData.tables.length)];
  const mult  = Math.floor(Math.random() * 12) + 1;
  const product = table * mult;
  if (Math.random() < 0.5) {
    return { type: 'math', badge: '🔢 Missing Number', prompt: `${table} × ? = ${product}`, answer: mult.toString() };
  } else {
    return { type: 'math', badge: '🔢 Missing Number', prompt: `? × ${mult} = ${product}`, answer: table.toString() };
  }
}

/* ---- SPELLING ---- */
function generateSpellingQuestion() {
  const levelData = getSpellingLevelData();
  const word = levelData.words[Math.floor(Math.random() * levelData.words.length)];
  const choices = generateSpellingChoices(word);
  return {
    type: 'spelling',
    badge: `📝 ${levelData.label}`,
    prompt: 'Which one is spelled correctly?',
    answer: word,
    choices,
  };
}

function generateSpellingChoices(correctWord) {
  const choices = [correctWord];
  let attempts = 0;
  while (choices.length < 4 && attempts < 50) {
    const bad = misspellWord(correctWord);
    if (!choices.includes(bad)) choices.push(bad);
    attempts++;
  }
  return shuffle(choices);
}

function misspellWord(word) {
  const strategies = [
    () => { // swap adjacent letters
      if (word.length < 3) return word + 'e';
      const i = Math.floor(Math.random() * (word.length - 1));
      const a = word.split('');
      [a[i], a[i+1]] = [a[i+1], a[i]];
      return a.join('');
    },
    () => { // double a letter
      const i = Math.floor(Math.random() * word.length);
      return word.slice(0, i) + word[i] + word[i] + word.slice(i + 1);
    },
    () => { // remove a letter
      if (word.length <= 2) return word + 'x';
      const i = Math.floor(Math.random() * word.length);
      return word.slice(0, i) + word.slice(i + 1);
    },
    () => { // replace a vowel
      const vowels = 'aeiou';
      const arr = word.split('');
      for (let i = 0; i < arr.length; i++) {
        if (vowels.includes(arr[i])) {
          const others = vowels.replace(arr[i], '');
          arr[i] = others[Math.floor(Math.random() * others.length)];
          break;
        }
      }
      return arr.join('');
    },
  ];
  const result = strategies[Math.floor(Math.random() * strategies.length)]();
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
  return TimesTablesLevels[Math.min(State.level - 1, TimesTablesLevels.length - 1)];
}

function getSpellingLevelData() {
  return SpellingLevels[Math.min(Math.floor((State.level - 1) / 1.5), SpellingLevels.length - 1)];
}

/* ---- DISPLAY QUESTION ---- */
function displayQuestion(q) {
  $('question-type-badge').textContent = q.badge;
  $('question-text').textContent = q.prompt;

  if (q.type === 'spelling' && q.choices) {
    $('choice-grid').classList.remove('hidden');
    $('answer-input').style.display = 'none';
    $('submit-btn').style.display = 'none';
    $('choice-grid').innerHTML = '';
    q.choices.forEach(choice => {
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
  const val = $('answer-input').value.trim();
  if (!val) return;
  checkAnswer(val);
}

function handleChoiceAnswer(choice, btn) {
  checkAnswer(choice, btn);
}

function checkAnswer(userAnswer, clickedBtn) {
  const q = State.currentQuestion;
  if (!q) return;

  const isCorrect = userAnswer.toLowerCase() === q.answer.toLowerCase();
  State.totalAnswered++;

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
    // Disable all choice buttons
    $('choice-grid').querySelectorAll('.choice-btn').forEach(b => b.disabled = true);
  }

  if (isCorrect) handleCorrectAnswer();
  else handleWrongAnswer(q.answer);
}

function handleCorrectAnswer() {
  State.totalCorrect++;
  State.streak++;
  State.bestStreak = Math.max(State.bestStreak, State.streak);
  State.correctThisRound++;

  let gemsEarned = 1;
  if (State.streak >= 3) gemsEarned = 2;
  if (State.streak >= 5) gemsEarned = 3;
  if (State.streak >= 7) gemsEarned = 4;
  State.gems += gemsEarned;

  $('answer-input').classList.add('correct-flash');
  showPraise(PraiseMessages[Math.floor(Math.random() * PraiseMessages.length)] + ` +${gemsEarned} 💎`, 'correct');
  launchConfetti(gemsEarned * 5 + 5);
  launchSparkles(8);

  updateHUD();
  updateProgress();
  checkLevelUp();

  if (State.streak > 0 && State.streak % 5 === 0) {
    showCelebration(CelebrationMessages[Math.floor(Math.random() * CelebrationMessages.length)]);
    return;
  }

  if (State.correctThisRound >= State.correctNeededPerRound) {
    State.correctThisRound = 0;
    State.canRollDice = true;
    setTimeout(() => {
      switchScreen('play');
      renderBoard();
      $('dice-btn').disabled = false;
      $('dice-btn').classList.add('glow');
      $('board-instruction').textContent = `🎉 You earned a dice roll! Tap the dice to move! 🎲`;
      $('board-instruction').style.color = 'var(--hot-pink)';
      launchConfetti(20);
    }, 1400);
  } else {
    setTimeout(() => nextQuestion(), 1300);
  }
}

function handleWrongAnswer(correctAnswer) {
  State.streak = 0;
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
        b.disabled = false;
        b.classList.remove('correct-choice', 'wrong-choice');
      });
    }
  }, 2000);
}

function showPraise(message, type) {
  const bubble = $('praise-bubble');
  bubble.textContent = message;
  bubble.className = 'praise-bubble show ' + type;
  setTimeout(() => bubble.classList.remove('show'), 2200);
}

function showCelebration(message) {
  $('celebration-msg').textContent = message;
  $('celebration-overlay').classList.add('show');
  launchConfetti(40);
  launchSparkles(30);
}

function checkLevelUp() {
  const needed = State.level * 5;
  if (State.totalCorrect >= needed && State.totalCorrect % needed === 0) {
    State.level++;
    $('levelup-title').textContent = `LEVEL ${State.level}!`;
    $('levelup-msg').textContent = `${State.playerName}, you're now Level ${State.level}! ${getMathLevelData().label}`;
    $('hud-level').textContent = `⭐ Level ${State.level}`;
    $('levelup-overlay').classList.add('show');
    launchConfetti(50);
    launchSparkles(30);
  }
}

function updateHUD() {
  $('hud-gems').textContent       = `💎 ${State.gems}`;
  $('hud-gems-2').textContent     = `💎 ${State.gems}`;
  $('hud-streak').textContent     = `🔥 ${State.streak}`;
  $('hud-level').textContent      = `⭐ Level ${State.level}`;
  $('hud-achievements').textContent = `🏆 ${State.achievements.length}`;
  $('hud-gems-2').classList.add('gem-pop');
  setTimeout(() => $('hud-gems-2').classList.remove('gem-pop'), 600);
}

function updateProgress() {
  const pct = Math.min((State.correctThisRound / State.correctNeededPerRound) * 100, 100);
  $('progress-fill').style.width = pct + '%';
  const remaining = State.correctNeededPerRound - State.correctThisRound;
  $('progress-label').textContent = remaining <= 0
    ? '🎉 Dice roll earned!'
    : `${remaining} more correct to roll the dice! 🎲`;
}

/* ============================================
   BOARD GAME
   ============================================ */

function renderBoard() {
  const grid = $('board-grid');
  grid.innerHTML = '';

  for (let i = 0; i < TOTAL_CELLS; i++) {
    const cell = document.createElement('div');
    const info = getCellInfo(i);
    cell.className = `board-cell type-${info.type}`;
    cell.dataset.cellIndex = i;

    if (State.completedCells.has(i))       cell.classList.add('completed');
    if (i === BoardPath[State.boardPosition]) cell.classList.add('current');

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
  bar.textContent = State.achievements.length === 0 ? 'Start your adventure!' : State.achievements.join(' ');
}

function rollDice() {
  if (!State.canRollDice || State.isMoving) return;
  State.canRollDice = false;
  State.isMoving = true;

  const diceBtn = $('dice-btn');
  diceBtn.disabled = true;
  diceBtn.classList.remove('glow');
  diceBtn.classList.add('rolling');

  const diceFaces = ['1️⃣','2️⃣','3️⃣','4️⃣','5️⃣','6️⃣'];
  let rollCount = 0;
  const interval = setInterval(() => {
    $('dice-result').textContent = diceFaces[Math.floor(Math.random() * 6)];
    if (++rollCount >= 10) { clearInterval(interval); finishDiceRoll(); }
  }, 80);
}

function finishDiceRoll() {
  $('dice-btn').classList.remove('rolling');
  const result = Math.floor(Math.random() * 6) + 1;
  State.diceRolls++;
  const diceFaces = ['1️⃣','2️⃣','3️⃣','4️⃣','5️⃣','6️⃣'];
  $('dice-result').textContent = `${diceFaces[result - 1]} You rolled a ${result}!`;
  $('board-instruction').textContent = `Moving ${result} spaces... ✨`;
  $('board-instruction').style.color = 'var(--deep-purple)';
  movePrincessStep(result, 0);
}

function movePrincessStep(totalSteps, stepCount) {
  if (stepCount >= totalSteps) {
    State.isMoving = false;
    triggerCellActivity();
    return;
  }

  const oldPos = State.boardPosition;
  if (State.boardPosition < BoardPath.length - 1) State.boardPosition++;

  State.completedCells.add(BoardPath[oldPos]);
  renderBoard();
  setTimeout(() => movePrincessStep(totalSteps, stepCount + 1), 500);
}

function triggerCellActivity() {
  const cellIndex = BoardPath[State.boardPosition];
  const info = getCellInfo(cellIndex);
  renderBoard();
  updateHUD();

  if (!info.activity) {
    $('board-instruction').textContent = `You landed on a star space! ⭐ Keep studying for another roll!`;
    setTimeout(() => { switchScreen('quiz'); nextQuestion(); }, 2000);
    return;
  }

  showActivity(info.activity, info);
}

/* ============================================
   ACTIVITY OVERLAY - UNIFIED SYSTEM
   ============================================ */

function showActivity(activityType, cellInfo) {
  switch (activityType) {
    // Special / game-like activities
    case 'riddle':      showRiddleActivity();      break;
    case 'trueFalse':   showTrueFalseActivity();   break;
    case 'story':       showStoryActivity();        break;
    case 'cooking':     showCookingActivity();      break;
    case 'magicShow':   showMagicShowActivity();    break;
    case 'animalGuess': showAnimalGuessActivity();  break;
    case 'dance':       showDanceActivity();        break;
    case 'treasure':    showTreasureActivity();     break;
    // Dynamic scenario activities
    case 'dressup':     showDynamicActivity('👗 Dress-Up Time!', '👗', 'Pick a royal outfit for the princess!', DressUpScenarios, State.dressupIndex++); break;
    case 'nails':       showDynamicActivity('💅 Nail Salon!', '💅', 'Choose a nail design for the princess!', NailScenarios, Math.floor(Math.random() * NailScenarios.length)); break;
    case 'hair':        showDynamicActivity('💇 Hair Salon!', '💇', 'Choose a hairstyle for the princess!', HairScenarios, Math.floor(Math.random() * HairScenarios.length)); break;
    case 'tea':         showDynamicActivity('🍰 Tea Party Time!', '🍰', 'Bluey invited you! Pick a treat!', TeaScenarios, Math.floor(Math.random() * TeaScenarios.length)); break;
    // Simple one-button activities
    case 'animal':      showAnimalActivity(cellInfo); break;
    case 'surprise':    showSimpleActivity('🎉 Surprise!', '🎉', 'You found a magical surprise! Open it!', [{ e: '🎁', l: 'Open It!' }], ['Wow! Magical gems appeared! 💎💎💎 Lucky you!'], [3]); break;
    case 'gems':        showSimpleActivity('💎 Gem Treasure!', '💎', 'You found a treasure chest!', [{ e: '💎', l: 'Collect Gems!' }], ['You collected 2 shiny gems! 💎💎 Lovely!'], [2]); break;
    case 'finish':      showSimpleActivity('👑 Royal Ball!', '🎉', 'You reached the Royal Ball! The whole kingdom celebrates!', [{ e: '🎉', l: 'Celebrate!' }], ['You made it to the Royal Ball! 🎉👑🏰 You are the BEST princess ever!'], [5]); break;
    default: break;
  }
}

/* ---- Shared overlay setup helpers ---- */

function prepOverlay(emoji, title, msg) {
  $('activity-emoji').textContent = emoji;
  $('activity-title').textContent = title;
  $('activity-msg').textContent   = msg;
  const choices = $('activity-choices');
  const result  = $('activity-result');
  choices.classList.remove('hidden');
  choices.innerHTML = '';
  result.classList.add('hidden');
  $('activity-overlay').classList.add('show');
  launchConfetti(10);
}

function buildChoiceBtns(choices, onChoose) {
  const container = $('activity-choices');
  choices.forEach((choice, idx) => {
    const btn = document.createElement('button');
    btn.className = 'activity-choice-btn';
    btn.innerHTML = `<span class="choice-emoji">${choice.e}</span><span>${choice.l}</span>`;
    btn.addEventListener('click', () => {
      container.querySelectorAll('.activity-choice-btn').forEach(b => b.disabled = true);
      btn.classList.add('selected');
      onChoose(idx);
    });
    container.appendChild(btn);
  });
}

function showResultText(text, correct = true) {
  $('activity-result-text').textContent = text;
  $('activity-result').classList.remove('hidden');
  launchConfetti(correct ? 25 : 8);
  launchSparkles(correct ? 18 : 5);
  updateHUD();
  renderBoard();
}

/* ---- Individual activity renderers ---- */

function showAnimalActivity(cellInfo) {
  const animal = cellInfo.animal || '🐾';
  prepOverlay(animal, '🐾 Rescue an Animal!', `You found a ${animal}! Do you want to rescue it?`);
  buildChoiceBtns(
    [{ e: '❤️', l: 'Rescue & Keep!' }, { e: '👋', l: 'Say Hi & Leave' }],
    (idx) => {
      const results = [
        `You rescued the ${animal}! It will follow you on your adventure! 💕`,
        `The ${animal} waves goodbye! So sweet of you to say hi! 👋`,
      ];
      if (!State.achievements.includes(animal)) State.achievements.push(animal);
      showResultText(results[idx]);
    }
  );
}

function showSimpleActivity(title, emoji, msg, choices, results, gemAmounts) {
  prepOverlay(emoji, title, msg);
  buildChoiceBtns(choices, (idx) => {
    if (gemAmounts && gemAmounts[idx]) State.gems += gemAmounts[idx];
    showResultText(results[idx]);
  });
}

function showDynamicActivity(title, emoji, msg, scenarios, scenarioIdx) {
  const s = scenarios[Math.abs(scenarioIdx) % scenarios.length];
  prepOverlay(emoji, title, msg);
  buildChoiceBtns(s.choices, (idx) => {
    showResultText(s.results[idx]);
  });
}

// ---- NEW GAME ACTIVITIES ----

function showRiddleActivity() {
  const r = Riddles[State.riddleIndex % Riddles.length];
  State.riddleIndex++;
  prepOverlay('🤔', '🧩 Riddle Time!', r.q);
  buildChoiceBtns(r.choices, (idx) => {
    if (idx === r.answer) {
      State.gems += 3;
      showResultText(`✅ Correct! You're so smart! 🧠✨ +3 💎`, true);
      launchConfetti(35);
    } else {
      const correct = r.choices[r.answer];
      showResultText(`The answer was: ${correct.e} ${correct.l}! 💡 Great try — you'll get the next one! 💪`, false);
    }
  });
}

function showTrueFalseActivity() {
  const fact = TrueFalseFacts[State.factIndex % TrueFalseFacts.length];
  State.factIndex++;
  prepOverlay('🤓', '🔍 True or False?', `"${fact.fact}"\n\nIs this TRUE or FALSE?`);
  buildChoiceBtns(
    [{ e: '✅', l: 'TRUE!' }, { e: '❌', l: 'FALSE!' }],
    (idx) => {
      const answeredTrue = idx === 0;
      if (answeredTrue === fact.isTrue) {
        State.gems += 2;
        showResultText(`🎉 Correct! ${fact.fun} +2 💎`, true);
      } else {
        const correct = fact.isTrue ? 'TRUE ✅' : 'FALSE ❌';
        showResultText(`The answer was ${correct}! ${fact.fun} Good try! 💪`, false);
      }
    }
  );
}

function showStoryActivity() {
  const s = StoryAdventures[State.storyIndex % StoryAdventures.length];
  State.storyIndex++;
  prepOverlay('📖', '✨ Story Adventure!', s.setup);
  buildChoiceBtns(s.choices, (idx) => {
    State.gems += s.gems[idx];
    showResultText(s.results[idx]);
  });
}

function showCookingActivity() {
  const c = CookingActivities[State.cookingIndex % CookingActivities.length];
  State.cookingIndex++;
  prepOverlay('🧪', c.title, c.setup);
  buildChoiceBtns(c.choices, (idx) => {
    State.gems += c.gems[idx];
    showResultText(c.results[idx]);
  });
}

function showMagicShowActivity() {
  const m = MagicShows[State.magicIndex % MagicShows.length];
  State.magicIndex++;
  prepOverlay('🪄', '✨ Magic Show!', m.setup);
  buildChoiceBtns(m.choices, (idx) => {
    State.gems += m.gems[idx];
    showResultText(m.results[idx]);
  });
}

function showAnimalGuessActivity() {
  const a = AnimalGuesses[State.animalGuessIndex % AnimalGuesses.length];
  State.animalGuessIndex++;
  prepOverlay('🐾', '🔍 Guess the Animal!', a.clues);
  buildChoiceBtns(a.choices, (idx) => {
    if (idx === a.answer) {
      State.gems += 3;
      const c = a.choices[a.answer];
      showResultText(`🎉 Correct! It's a ${c.e} ${c.l}! You're brilliant! +3 💎`, true);
      launchConfetti(35);
    } else {
      const correct = a.choices[a.answer];
      showResultText(`The answer was ${correct.e} ${correct.l}! 🔍 You'll get the next one! 💪`, false);
    }
  });
}

function showDanceActivity() {
  const d = DanceParties[State.danceIndex % DanceParties.length];
  State.danceIndex++;
  prepOverlay('🕺', '🎵 Dance Party!', d.setup);
  buildChoiceBtns(d.choices, (idx) => {
    State.gems += d.gems[idx];
    showResultText(d.results[idx]);
  });
}

function showTreasureActivity() {
  prepOverlay('🎁', '🗝️ Treasure Hunt!', 'Three treasure chests! Pick one to open!');
  buildChoiceBtns(
    [{ e: '📦', l: 'Left Chest' }, { e: '🎁', l: 'Middle Chest' }, { e: '📦', l: 'Right Chest' }],
    () => {
      const gems = Math.floor(Math.random() * 4) + 1;
      State.gems += gems;
      const msg = TreasureMessages[Math.floor(Math.random() * TreasureMessages.length)];
      showResultText(`${msg} You found ${gems} 💎!`);
    }
  );
}

/* ============================================
   CONFETTI & SPARKLES
   ============================================ */

const ConfettiColors = ['#ff69b4','#ffd700','#0096c7','#9b59b6','#2ecc71','#e74c3c','#f39c12','#1abc9c'];
const ConfettiEmojis = ['✨','💎','⭐','🌟','💖','🎉','👑','🦄','🌈','🎀'];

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
    $('sparkle-layer').appendChild(sparkle);
    setTimeout(() => sparkle.remove(), 3500);
  }
}

function generateBackgroundSparkles() {
  setInterval(() => {
    if (Math.random() < 0.4) launchSparkles(1);
  }, 800);
}

/* ============================================
   PUPPY MATCH PUZZLE GAME
   ============================================ */

const BIRDIE_PHOTOS = [
  'images/birdie.jpg',
  'images/birdie-bed.jpg',
  'images/birdie-held.jpg',
  'images/birdie-up.jpg',
  'images/small-birdie.jpg',
];
const MAVERICK_PHOTOS = [
  'images/maverick.jpg',
  'images/maverick-cone.jpg',
  'images/maverick-creep.jpg',
  'images/maverick-pose.jpg',
];

function pickRandom(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

function buildPuzzleCards() {
  return [
    { id: 'birdie',   label: 'Birdie',   img: pickRandom(BIRDIE_PHOTOS) },
    { id: 'maverick', label: 'Maverick', img: pickRandom(MAVERICK_PHOTOS) },
    { id: 'paw',      label: 'Paw',      emoji: '🐾' },
    { id: 'flower',   label: 'Flower',   emoji: '🌸' },
    { id: 'rainbow',  label: 'Rainbow',  emoji: '🌈' },
    { id: 'bone',     label: 'Bone',     emoji: '🦴' },
    { id: 'doghouse', label: 'Doghouse', emoji: '🏠' },
    { id: 'heart',    label: 'Heart',    emoji: '❤️' },
    { id: 'star',     label: 'Star',     emoji: '⭐' },
    { id: 'treats',   label: 'Treats',   emoji: '🍖' },
  ];
}

const PuzzleState = {
  deck: [],
  flipped: [],
  matched: new Set(),
  moves: 0,
  busy: false,
};

function shuffleArray(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function startPuzzle() {
  const cards = buildPuzzleCards();
  PuzzleState.deck = shuffleArray(
    cards.concat(cards).map((c, i) => ({ ...c, cardIndex: i }))
  );
  PuzzleState.flipped = [];
  PuzzleState.matched = new Set();
  PuzzleState.moves = 0;
  PuzzleState.busy = false;
  updatePuzzleHud();
  renderPuzzleGrid();
}

function updatePuzzleHud() {
  $('hud-name-3').textContent = `👑 ${State.playerName || 'Princess'}`;
  $('puzzle-moves').textContent = `🎯 Moves: ${PuzzleState.moves}`;
  $('puzzle-matches').textContent = `💖 Matches: ${PuzzleState.matched.size / 2} / 10`;
}

function renderPuzzleGrid() {
  const grid = $('puzzle-grid');
  grid.innerHTML = '';
  PuzzleState.deck.forEach((card, i) => {
    const cell = document.createElement('div');
    cell.className = 'puzzle-card';
    if (PuzzleState.flipped.includes(i) || PuzzleState.matched.has(i)) {
      cell.classList.add('flipped');
    }
    if (PuzzleState.matched.has(i)) cell.classList.add('matched');

    const inner = document.createElement('div');
    inner.className = 'puzzle-card-inner';

    const back = document.createElement('div');
    back.className = 'puzzle-card-face puzzle-card-back';
    back.textContent = '👑';

    const front = document.createElement('div');
    front.className = 'puzzle-card-face puzzle-card-front';
    if (card.img) {
      const img = document.createElement('img');
      img.src = card.img;
      img.alt = card.label;
      img.onerror = () => { front.textContent = card.id === 'birdie' ? '🐕' : '🐺'; };
      front.appendChild(img);
    } else {
      front.textContent = card.emoji;
    }

    inner.appendChild(back);
    inner.appendChild(front);
    cell.appendChild(inner);

    cell.addEventListener('click', () => onPuzzleCardClick(i));
    grid.appendChild(cell);
  });
}

function onPuzzleCardClick(i) {
  if (PuzzleState.busy) return;
  if (PuzzleState.matched.has(i)) return;
  if (PuzzleState.flipped.includes(i)) return;
  if (PuzzleState.flipped.length >= 2) return;

  PuzzleState.flipped.push(i);
  renderPuzzleGrid();

  if (PuzzleState.flipped.length === 2) {
    PuzzleState.moves++;
    updatePuzzleHud();
    const [a, b] = PuzzleState.flipped;
    if (PuzzleState.deck[a].id === PuzzleState.deck[b].id) {
      PuzzleState.matched.add(a);
      PuzzleState.matched.add(b);
      PuzzleState.flipped = [];
      launchSparkles(10);
      updatePuzzleHud();
      renderPuzzleGrid();
      if (PuzzleState.matched.size === PuzzleState.deck.length) {
        setTimeout(puzzleWin, 500);
      }
    } else {
      PuzzleState.busy = true;
      setTimeout(() => {
        PuzzleState.flipped = [];
        PuzzleState.busy = false;
        renderPuzzleGrid();
      }, 900);
    }
  }
}

function puzzleWin() {
  launchConfetti(40);
  $('celebration-emoji').textContent = '🐶💖🐕';
  $('celebration-title').textContent = 'YOU FOUND ALL THE PUPPIES!';
  $('celebration-msg').textContent = `You did it in ${PuzzleState.moves} moves! Maverick and Birdie are SO proud! 🐾✨`;
  $('celebration-overlay').classList.add('show');
  $('celebration-continue').onclick = () => {
    $('celebration-overlay').classList.remove('show');
    $('celebration-continue').onclick = null;
    startPuzzle();
  };
}
