/* ============================================================================
   BERRY DROP — the arcade word game
   ----------------------------------------------------------------------------
   Pim stands in the hedgerow. Target-language words fall from the branches
   above. An English meaning is shown at the top; catch the berry carrying the
   word that matches it, and dodge the rest.

   Catching right   → points, and the combo multiplier climbs
   Catching wrong   → a life, and the combo resets
   Missing the right one → the combo resets (but costs no life, so a bad round
                           is disappointing rather than punishing)

   Everything in this file is PURE: `step()` takes a state and a time delta and
   returns a new state. No React, no DOM, no timers, no randomness except
   through an injected `rng`. That is what makes an arcade game testable — the
   screen just renders whatever state comes back.
   ========================================================================== */

export interface WordPair {
  vocabId: string;
  /** The target-language word shown on the berry. */
  target: string;
  /** The English meaning shown as the goal. */
  native: string;
}

export interface Berry {
  id: number;
  pair: WordPair;
  /** 0..1 across the play field. */
  x: number;
  /** 0..1 from the top; 1 is the ground. */
  y: number;
  /** Field-heights per second. */
  speed: number;
  correct: boolean;
  /** Set once resolved so the renderer can play a burst before it disappears. */
  outcome?: 'caught' | 'wrong' | 'missed';
  /** Seconds left of the burst animation. */
  fade: number;
}

export type GamePhase = 'ready' | 'playing' | 'over';

export interface GameState {
  phase: GamePhase;
  /** The meaning the learner is currently hunting for. */
  goal: WordPair | null;
  berries: Berry[];
  /** 0..1 position of the basket. */
  basketX: number;
  score: number;
  combo: number;
  bestCombo: number;
  lives: number;
  /** Seconds remaining. */
  timeLeft: number;
  /** Rises as the round goes on; scales fall speed and spawn rate. */
  level: number;
  elapsed: number;
  spawnCooldown: number;
  /** Every vocab id answered, with whether it was caught correctly. */
  results: { vocabId: string; correct: boolean }[];
  /** Feedback for the renderer, consumed and cleared each frame. */
  events: GameEvent[];
  nextBerryId: number;
}

export type GameEvent =
  | { kind: 'caught'; points: number; combo: number }
  | { kind: 'wrong' }
  | { kind: 'missed' }
  | { kind: 'goal' }
  | { kind: 'over' };

export interface GameConfig {
  /** Seconds per round. */
  duration: number;
  lives: number;
  /** Fraction of the field width the basket covers. */
  basketWidth: number;
  rng: () => number;
}

export const DEFAULT_CONFIG: GameConfig = {
  duration: 60,
  lives: 3,
  basketWidth: 0.18,
  rng: Math.random,
};

/** Below this height a berry is level with the basket. */
const CATCH_LINE = 0.86;

export function createGame(pairs: WordPair[], config: Partial<GameConfig> = {}): GameState {
  const cfg = { ...DEFAULT_CONFIG, ...config };
  return {
    phase: 'ready',
    goal: pairs.length ? pairs[0] : null,
    berries: [],
    basketX: 0.5,
    score: 0,
    combo: 0,
    bestCombo: 0,
    lives: cfg.lives,
    timeLeft: cfg.duration,
    level: 1,
    elapsed: 0,
    spawnCooldown: 0.4,
    results: [],
    events: [],
    nextBerryId: 1,
  };
}

/* -------------------------------------------------------------------------- */

/** Seconds between spawns at a given level. */
function spawnInterval(level: number): number {
  return Math.max(0.55, 1.5 - level * 0.11);
}

/** Field-heights per second at a given level. */
function fallSpeed(level: number, rng: () => number): number {
  const base = 0.17 + level * 0.022;
  return base * (0.85 + rng() * 0.3);
}

function pickGoal(pairs: WordPair[], rng: () => number, avoid?: WordPair | null): WordPair {
  if (pairs.length === 1) return pairs[0];
  let choice = pairs[Math.floor(rng() * pairs.length)];
  // Don't ask for the same word twice in a row.
  for (let guard = 0; guard < 8 && avoid && choice.vocabId === avoid.vocabId; guard++) {
    choice = pairs[Math.floor(rng() * pairs.length)];
  }
  return choice;
}

/**
 * Advances the game by `dt` seconds. Pure: same state and dt in, same state out
 * (given a deterministic rng).
 */
export function step(
  state: GameState,
  dt: number,
  pairs: WordPair[],
  config: Partial<GameConfig> = {},
): GameState {
  const cfg = { ...DEFAULT_CONFIG, ...config };
  if (state.phase !== 'playing') return state;

  // Guard against huge deltas after a backgrounded tab — otherwise everything
  // teleports past the catch line in one frame.
  const delta = Math.min(dt, 0.05);

  const events: GameEvent[] = [];
  let { score, combo, bestCombo, lives, goal, nextBerryId } = state;
  const results = [...state.results];

  const elapsed = state.elapsed + delta;
  const timeLeft = Math.max(0, state.timeLeft - delta);
  const level = 1 + Math.floor(elapsed / 12);

  /* --- move, and resolve anything reaching the basket --- */
  const berries: Berry[] = [];

  for (const berry of state.berries) {
    if (berry.outcome) {
      const fade = berry.fade - delta;
      if (fade > 0) berries.push({ ...berry, fade });
      continue;
    }

    const y = berry.y + berry.speed * delta;

    if (y >= CATCH_LINE) {
      const half = cfg.basketWidth / 2;
      const caught = Math.abs(berry.x - state.basketX) <= half;

      if (caught && berry.correct) {
        combo += 1;
        bestCombo = Math.max(bestCombo, combo);
        const points = 10 * Math.min(combo, 5);
        score += points;
        results.push({ vocabId: berry.pair.vocabId, correct: true });
        events.push({ kind: 'caught', points, combo });
        berries.push({ ...berry, y, outcome: 'caught', fade: 0.4 });

        goal = pickGoal(pairs, cfg.rng, goal);
        events.push({ kind: 'goal' });
      } else if (caught && !berry.correct) {
        combo = 0;
        lives -= 1;
        results.push({ vocabId: berry.pair.vocabId, correct: false });
        events.push({ kind: 'wrong' });
        berries.push({ ...berry, y, outcome: 'wrong', fade: 0.4 });
      } else if (berry.correct) {
        // The right berry hit the ground uncaught.
        combo = 0;
        results.push({ vocabId: berry.pair.vocabId, correct: false });
        events.push({ kind: 'missed' });
        berries.push({ ...berry, y, outcome: 'missed', fade: 0.3 });

        goal = pickGoal(pairs, cfg.rng, goal);
        events.push({ kind: 'goal' });
      }
      // A wrong berry landing untouched is simply gone — no penalty.
      continue;
    }

    berries.push({ ...berry, y });
  }

  /* --- spawn --- */
  let spawnCooldown = state.spawnCooldown - delta;

  if (spawnCooldown <= 0 && goal && pairs.length) {
    spawnCooldown = spawnInterval(level);

    // Always keep exactly one correct berry in play, so the round is winnable.
    const liveCorrect = berries.some((b) => !b.outcome && b.correct);
    const spawnCorrect = !liveCorrect || cfg.rng() < 0.25;

    let pair = goal;
    if (!spawnCorrect) {
      const decoys = pairs.filter((p) => p.vocabId !== goal!.vocabId);
      pair = decoys.length ? decoys[Math.floor(cfg.rng() * decoys.length)] : goal;
    }

    berries.push({
      id: nextBerryId++,
      pair,
      x: 0.1 + cfg.rng() * 0.8,
      y: -0.08,
      speed: fallSpeed(level, cfg.rng),
      correct: pair.vocabId === goal.vocabId,
      fade: 0,
    });
  }

  const over = lives <= 0 || timeLeft <= 0;
  if (over) events.push({ kind: 'over' });

  return {
    ...state,
    phase: over ? 'over' : 'playing',
    goal,
    berries,
    score,
    combo,
    bestCombo,
    lives,
    timeLeft,
    level,
    elapsed,
    spawnCooldown,
    results,
    events,
    nextBerryId,
  };
}

/* -------------------------------------------------------------------------- */

export function startGame(state: GameState, pairs: WordPair[], rng = Math.random): GameState {
  return {
    ...state,
    phase: 'playing',
    goal: pairs.length ? pickGoal(pairs, rng) : null,
    events: [],
  };
}

export function moveBasket(state: GameState, x: number): GameState {
  return { ...state, basketX: Math.max(0.06, Math.min(0.94, x)) };
}

/** Nudges the basket, for keyboard play. */
export function nudgeBasket(state: GameState, direction: -1 | 1, dt: number): GameState {
  return moveBasket(state, state.basketX + direction * 1.5 * dt);
}

export function accuracyOf(state: GameState): number {
  if (!state.results.length) return 0;
  return state.results.filter((r) => r.correct).length / state.results.length;
}

/** XP for a round — generous enough to be worth playing, capped so it can't
 *  out-earn actually doing the lessons. */
export function xpFor(state: GameState): number {
  return Math.min(60, Math.round(state.score / 8) + (state.bestCombo >= 5 ? 10 : 0));
}
