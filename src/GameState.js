const DEFAULT_WORDS = "Banana|Apple,Coffee|Tea,Beach|Desert,Cat|Dog,Pizza|Burger,Guitar|Violin,Train|Tram,Moon|Sun,Doctor|Nurse,Library|Bookshop,Shark|Dolphin,Soccer|Rugby,Pancake|Waffle,Airplane|Helicopter,Ice cream|Frozen yogurt,Castle|Palace,Bicycle|Scooter,Lion|Tiger,Movie theater|Theater,Snow|Rain,Fork|Spoon,Pirate|Viking,Vampire|Zombie,Lemon|Lime,Sofa|Bed,Camping|Picnic,Butterfly|Moth,Wedding|Birthday party,Piano|Organ,Subway|Bus"
  .split(",").map(pair => {
    const [correct, incorrect] = pair.split("|");
    return { correct, incorrect };
  });

const validPair = pair => pair &&
  typeof pair.correct === "string" &&
  typeof pair.incorrect === "string" &&
  pair.correct.trim() &&
  pair.incorrect.trim() &&
  pair.correct.trim().toLowerCase() !== pair.incorrect.trim().toLowerCase();

const cleanPair = pair => ({ correct: pair.correct.trim(), incorrect: pair.incorrect.trim() });
const pairKey = pair => (pair.correct + "|" + pair.incorrect).toLowerCase();

function readStorage(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

function randomIndex(length) {
  return crypto.getRandomValues(new Uint32Array(1))[0] % length;
}

export class GameState {
  constructor() {
    const savedBank = readStorage("oww-bank", null);
    this.bank = Array.isArray(savedBank)
      ? savedBank.filter(validPair).map(cleanPair)
      : DEFAULT_WORDS.map(pair => ({ ...pair }));
    const recent = readStorage("oww-recent", []);
    this.recent = Array.isArray(recent) ? recent : [];
    this.playerCount = 4;
    this.round = null;
  }

  saveBank() {
    return writeStorage("oww-bank", this.bank);
  }

  setPlayerCount(count) {
    this.playerCount = Math.min(20, Math.max(3, count));
  }

  startRound() {
    if (!this.bank.length) throw new Error("Add at least one word pair before starting a round.");
    const keep = Math.min(10, this.bank.length - 1);
    const blocked = new Set(keep ? this.recent.slice(-keep) : []);
    let pool = this.bank.filter(pair => !blocked.has(pairKey(pair)));
    if (!pool.length) pool = this.bank;

    const pair = pool[randomIndex(pool.length)];
    this.recent = [...this.recent, pairKey(pair)].slice(-10);
    writeStorage("oww-recent", this.recent);
    this.round = { pair, imposter: randomIndex(this.playerCount), playerIndex: 0 };
    return this.round;
  }

  nextPlayer() {
    this.round.playerIndex++;
    return this.round.playerIndex < this.playerCount;
  }

  wordForCurrentPlayer() {
    const { pair, imposter, playerIndex } = this.round;
    return playerIndex === imposter ? pair.incorrect : pair.correct;
  }

  static get defaultWords() {
    return DEFAULT_WORDS.map(pair => ({ ...pair }));
  }

  static isValidPair(pair) {
    return Boolean(validPair(pair));
  }

  static cleanPair(pair) {
    return cleanPair(pair);
  }
}
