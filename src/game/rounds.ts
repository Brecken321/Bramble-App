/* ============================================================================
   ROUND GAMES — Echo, Sprint and Thorn Type
   ----------------------------------------------------------------------------
   Berry Drop is a continuous physics game: things fall, you move a basket, the
   world updates every frame. These three are not. They are a series of discrete
   rounds against a shrinking clock, and they differ from each other in what the
   round ASKS, not in how scoring works.

   So they share one engine. Writing three near-identical loops would have meant
   three places to fix the same combo bug.

     echo    — the word is only ever spoken. Tap what you heard.
               (listening, with nothing on screen to read)
     sprint  — an English sentence, and its Menari words scrambled.
               (word order, which is the thing a fixed-order language teaches)
     thorns  — an English word. Type the target-language one before the thorns
               reach you. (spelling and recall, with no options to pick from)

   Everything here is PURE: `answer()` and `tick()` take a state and return a
   new one. No React, no DOM, no timers, no randomness except through an
   injected `rng`. That is what makes an arcade game testable without a browser
   — which matters, because the games are exactly the part you cannot verify by
   reading.
   ========================================================================== */

export type RoundKind = 'echo' | 'sprint' | 'thorns';

export interface Round {
  /** The correct answer, compared case- and punctuation-insensitively. */
  answer: string;
  /** What the learner is shown (Sprint/Thorns) or what is spoken (Echo). */
  prompt: string;
  /** Echo only: the four words to choose between, answer included. */
  options?: string[];
  /** Sprint only: the answer's words, shuffled, plus any decoys. */
  tiles?: string[];
  /** For the spaced-repetition scheduler. */
  vocabId?: string;
}

export interface RoundResult {
  vocabId?: string;
  correct: boolean;
}

export interface RoundGame {
  kind: RoundKind;
  phase: 'ready' | 'playing' | 'over';
  rounds: Round[];
  /** Index into `rounds`. */
  index: number;
  score: number;
  combo: number;
  bestCombo: number;
  lives: number;
  /** Seconds left in the current round. */
  timeLeft: number;
  /** What the current round started with, for drawing the timer bar. */
  roundLength: number;
  results: RoundResult[];
  /** Set for one tick after an answer, so the screen can flash. */
  flash: 'right' | 'wrong' | null;
}

export const START_LIVES = 3;

/** Seconds allowed per round, before the ramp. */
const BASE_SECONDS: Record<RoundKind, number> = {
  echo: 6,
  sprint: 14,
  thorns: 10,
};

/** Combo caps out so a good run is rewarding without being unreachable. */
export const MAX_COMBO = 5;

/**
 * Rounds get faster as you go, bottoming out at 55% of the starting time.
 * The floor matters: without it, a long run stops being a test of the language
 * and becomes a test of how fast you can physically tap.
 */
export function secondsFor(kind: RoundKind, index: number): number {
  const base = BASE_SECONDS[kind];
  return Math.max(base * 0.55, base - index * 0.35);
}

export function createRoundGame(kind: RoundKind, rounds: Round[]): RoundGame {
  return {
    kind,
    phase: 'ready',
    rounds,
    index: 0,
    score: 0,
    combo: 0,
    bestCombo: 0,
    lives: START_LIVES,
    timeLeft: secondsFor(kind, 0),
    roundLength: secondsFor(kind, 0),
    results: [],
    flash: null,
  };
}

export function startRoundGame(state: RoundGame): RoundGame {
  if (state.phase !== 'ready') return state;
  return { ...state, phase: 'playing' };
}

export function currentRound(state: RoundGame): Round | null {
  return state.rounds[state.index] ?? null;
}

/** Loose comparison: case, spacing and punctuation never decide a game round. */
export function matchesAnswer(given: string, answer: string): boolean {
  const norm = (s: string) =>
    s
      .toLowerCase()
      .replace(/[.,!?;:¡¿"']/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  return norm(given) === norm(answer);
}

/**
 * Submit an answer. An empty string means "the clock ran out", which costs a
 * life exactly as a wrong answer does — otherwise stalling would be free.
 */
export function answerRound(state: RoundGame, given: string): RoundGame {
  if (state.phase !== 'playing') return state;
  const round = currentRound(state);
  if (!round) return state;

  const correct = given !== '' && matchesAnswer(given, round.answer);

  const combo = correct ? Math.min(MAX_COMBO, state.combo + 1) : 0;
  const lives = correct ? state.lives : state.lives - 1;

  // Points scale with the combo and with how much time was left, so answering
  // quickly is worth more than answering at the buzzer.
  const speedBonus = correct ? Math.round((state.timeLeft / state.roundLength) * 10) : 0;
  const score = correct ? state.score + 10 * combo + speedBonus : state.score;

  const results = [...state.results, { vocabId: round.vocabId, correct }];
  const index = state.index + 1;
  const outOfRounds = index >= state.rounds.length;
  const over = lives <= 0 || outOfRounds;

  return {
    ...state,
    phase: over ? 'over' : 'playing',
    index: over ? state.index : index,
    score,
    combo,
    bestCombo: Math.max(state.bestCombo, combo),
    lives: Math.max(0, lives),
    timeLeft: secondsFor(state.kind, index),
    roundLength: secondsFor(state.kind, index),
    results,
    flash: correct ? 'right' : 'wrong',
  };
}

/**
 * Advance the clock. `dt` is clamped because a backgrounded tab hands back an
 * enormous delta on return, and without the clamp that would silently burn
 * every remaining life in one frame.
 */
export function tickRound(state: RoundGame, dt: number): RoundGame {
  if (state.phase !== 'playing') return state;

  const step = Math.min(0.25, Math.max(0, dt));
  const timeLeft = state.timeLeft - step;

  if (timeLeft > 0) return { ...state, timeLeft, flash: null };

  // Out of time counts as a miss.
  return answerRound({ ...state, timeLeft: 0 }, '');
}

/** Clears the one-frame flash without touching anything else. */
export function clearFlash(state: RoundGame): RoundGame {
  return state.flash ? { ...state, flash: null } : state;
}

export function accuracyOfRounds(state: RoundGame): number {
  if (!state.results.length) return 0;
  return state.results.filter((r) => r.correct).length / state.results.length;
}

/** XP is capped so the arcade can't out-earn actually doing the lessons. */
export function xpForRounds(state: RoundGame): number {
  return Math.min(60, Math.round(state.score / 8) + state.bestCombo * 2);
}

/* -------------------------------------------------------------------------- */
/* Round builders — pure, and deterministic given an rng.                      */

export interface WordPair {
  vocabId: string;
  target: string;
  native: string;
}

export interface SentencePair {
  target: string;
  native: string;
  vocabId?: string;
}

/** Fisher–Yates through the injected rng, so tests can pin the order. */
export function shuffle<T>(list: T[], rng: () => number): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Echo: hear a word, pick it from four. */
export function buildEchoRounds(pairs: WordPair[], rng: () => number, count = 20): Round[] {
  if (pairs.length < 4) return [];
  const order = shuffle(pairs, rng);

  return Array.from({ length: Math.min(count, order.length) }, (_, i) => {
    const target = order[i];
    const others = shuffle(
      pairs.filter((p) => p.vocabId !== target.vocabId),
      rng,
    ).slice(0, 3);

    return {
      answer: target.target,
      prompt: target.target, // spoken, never shown
      options: shuffle([target.target, ...others.map((o) => o.target)], rng),
      vocabId: target.vocabId,
    };
  });
}

/** Sprint: rebuild a sentence from scrambled tiles. */
export function buildSprintRounds(lines: SentencePair[], rng: () => number, count = 12): Round[] {
  if (!lines.length) return [];
  const order = shuffle(lines, rng);

  return Array.from({ length: Math.min(count, order.length) }, (_, i) => {
    const line = order[i];
    const words = line.target.split(/\s+/).filter(Boolean);
    return {
      answer: line.target,
      prompt: line.native,
      // Guard against a shuffle that happens to return the original order —
      // a "scrambled" sentence already in the right order is not a round.
      tiles: scrambleTiles(words, rng),
      vocabId: line.vocabId,
    };
  });
}

function scrambleTiles(words: string[], rng: () => number): string[] {
  if (words.length < 2) return words;
  for (let attempt = 0; attempt < 8; attempt++) {
    const tiles = shuffle(words, rng);
    if (tiles.join(' ') !== words.join(' ')) return tiles;
  }
  // Deterministic fallback: swap the first two.
  return [words[1], words[0], ...words.slice(2)];
}

/** Thorn Type: see the meaning, type the word. */
export function buildThornRounds(pairs: WordPair[], rng: () => number, count = 15): Round[] {
  if (!pairs.length) return [];
  // Short words first, so the ramp is about speed rather than about suddenly
  // meeting the longest word in the language at three seconds a round.
  const order = shuffle(pairs, rng).sort((a, b) => a.target.length - b.target.length);

  return Array.from({ length: Math.min(count, order.length) }, (_, i) => ({
    answer: order[i].target,
    prompt: order[i].native,
    vocabId: order[i].vocabId,
  }));
}
