/* ============================================================================
   SPACED REPETITION ENGINE
   ----------------------------------------------------------------------------
   A real scheduler, not a shuffle. Based on SM-2 (the SuperMemo algorithm that
   Anki uses) with two deliberate deviations for a casual language app:

   1. **Sub-day intervals for new/lapsed items.** Classic SM-2 jumps straight to
      1 day, which means a word you just got wrong can't come back in the same
      session. We use a "learning steps" phase first (10 min, then 1 day), so a
      word you missed reappears later in the same sitting.

   2. **A continuous `strength` score.** SM-2 only tells you *when* to review.
      For the stats dashboard and the "weakest words" list we also want *how
      well* an item is known, so we track a decaying retention estimate.

   Every field is plain JSON so the whole thing serialises to IndexedDB.
   ========================================================================== */

export interface SrsCard {
  vocabId: string;
  /** Successful reviews in a row. Resets to 0 on a lapse. */
  reps: number;
  /** SM-2 ease factor. Starts at 2.5, floor of 1.3. Higher = easier = longer gaps. */
  ease: number;
  /** Current interval in days. Sub-day values are used during the learning phase. */
  intervalDays: number;
  /** Epoch ms when this card is next due. */
  dueAt: number;
  /** Epoch ms of the last answer. */
  lastSeenAt: number;
  /** How many times this card has been forgotten after being learned. */
  lapses: number;
  correct: number;
  total: number;
  /** Which learning step the card is on; -1 once it has graduated. */
  learningStep: number;
}

/** Minutes for each learning step before a card graduates to day-scale intervals. */
const LEARNING_STEPS_MIN = [10, 60 * 24];

const MS_MIN = 60_000;
const MS_DAY = 86_400_000;

export const MIN_EASE = 1.3;
const START_EASE = 2.5;

export function newCard(vocabId: string, now = Date.now()): SrsCard {
  return {
    vocabId,
    reps: 0,
    ease: START_EASE,
    intervalDays: 0,
    dueAt: now,
    lastSeenAt: 0,
    lapses: 0,
    correct: 0,
    total: 0,
    learningStep: 0,
  };
}

/**
 * How the learner did on one exposure.
 * - `perfect`  — right first try, no hint
 * - `good`     — right, but used a hint or the fuzzy-match forgave a typo
 * - `hard`     — right only after getting it wrong once in the same session
 * - `wrong`    — got it wrong
 */
export type Grade = 'perfect' | 'good' | 'hard' | 'wrong';

/** SM-2 quality score, 0–5. */
function quality(grade: Grade): number {
  switch (grade) {
    case 'perfect':
      return 5;
    case 'good':
      return 4;
    case 'hard':
      return 3;
    case 'wrong':
      return 1;
  }
}

/**
 * Applies one review to a card and returns the updated copy.
 * Pure — no mutation, no clock reads beyond the `now` you pass in.
 */
export function review(card: SrsCard, grade: Grade, now = Date.now()): SrsCard {
  const q = quality(grade);
  const passed = q >= 3;

  const next: SrsCard = {
    ...card,
    total: card.total + 1,
    correct: card.correct + (passed ? 1 : 0),
    lastSeenAt: now,
  };

  if (!passed) {
    // Lapse: back to the start of the learning steps, ease penalised.
    next.reps = 0;
    next.lapses = card.lapses + (card.learningStep === -1 ? 1 : 0);
    next.learningStep = 0;
    next.ease = Math.max(MIN_EASE, card.ease - 0.2);
    next.intervalDays = LEARNING_STEPS_MIN[0] / (60 * 24);
    next.dueAt = now + LEARNING_STEPS_MIN[0] * MS_MIN;
    return next;
  }

  // --- Still in the learning phase ---
  if (card.learningStep >= 0) {
    const step = card.learningStep;

    // Schedule by the step just completed, then move up one. Walking the ladder
    // this way means a brand-new word always gets its short in-session
    // reinforcement (10 min) before it is trusted to a day-scale gap. Grading
    // "hard" repeats the current step instead of advancing.
    if (step < LEARNING_STEPS_MIN.length) {
      next.learningStep = grade === 'hard' ? step : step + 1;
      next.intervalDays = LEARNING_STEPS_MIN[step] / (60 * 24);
      next.dueAt = now + LEARNING_STEPS_MIN[step] * MS_MIN;
      return next;
    }

    // Ladder finished — graduate to day-scale SM-2 intervals.
    next.learningStep = -1;
    next.reps = 1;
    next.intervalDays = grade === 'perfect' ? 4 : 2;
    next.dueAt = now + next.intervalDays * MS_DAY;
    next.ease = clampEase(card.ease + easeDelta(q));
    return next;
  }

  // --- Graduated card: standard SM-2 ---
  next.reps = card.reps + 1;
  next.ease = clampEase(card.ease + easeDelta(q));

  const interval =
    next.reps === 1 ? 1 : next.reps === 2 ? 6 : Math.round(card.intervalDays * next.ease * 10) / 10;

  // Cap at a year — beyond that the scheduling stops being meaningful.
  next.intervalDays = Math.min(interval, 365);
  next.dueAt = now + next.intervalDays * MS_DAY;

  return next;
}

function easeDelta(q: number): number {
  // The SM-2 ease adjustment curve.
  return 0.1 - (5 - q) * (0.08 + (5 - q) * 0.02);
}

function clampEase(e: number): number {
  return Math.max(MIN_EASE, Math.min(3.0, e));
}

/* -------------------------------------------------------------------------- */

/**
 * Estimated current retention, 0..1 — an exponential forgetting curve whose
 * decay rate is set by the card's own interval. A card reviewed 1 day into a
 * 10-day interval is still strong; the same card 30 days later is not.
 *
 * This is what drives the "weakest words" list and the mastery bars.
 */
export function strength(card: SrsCard, now = Date.now()): number {
  if (card.total === 0) return 0;

  const stability = Math.max(card.intervalDays, 0.02) * MS_DAY;
  const elapsed = Math.max(0, now - card.lastSeenAt);

  // Half-life model: retention halves roughly once per interval past due.
  const retention = Math.pow(2, -elapsed / (stability * 1.6));

  // Blend in lifetime accuracy so a card you keep failing never reads as strong.
  const accuracy = card.correct / card.total;

  return Math.max(0, Math.min(1, retention * 0.6 + accuracy * 0.4));
}

export function isDue(card: SrsCard, now = Date.now()): boolean {
  return card.dueAt <= now;
}

/** Cards due now, weakest first. */
export function dueCards(cards: SrsCard[], now = Date.now()): SrsCard[] {
  return cards
    .filter((c) => isDue(c, now))
    .sort((a, b) => strength(a, now) - strength(b, now));
}

/**
 * The practice queue. Prefers genuinely due cards, then tops up with the
 * weakest seen cards so a practice session is never empty — but never pads with
 * words the learner has not been taught yet.
 */
export function buildPracticeQueue(cards: SrsCard[], size: number, now = Date.now()): string[] {
  const due = dueCards(cards, now);
  if (due.length >= size) return due.slice(0, size).map((c) => c.vocabId);

  const dueIds = new Set(due.map((c) => c.vocabId));
  const filler = cards
    .filter((c) => !dueIds.has(c.vocabId) && c.total > 0)
    .sort((a, b) => strength(a, now) - strength(b, now))
    .slice(0, size - due.length);

  return [...due, ...filler].map((c) => c.vocabId);
}

/** Buckets for the mastery breakdown on the stats screen. */
export type MasteryLevel = 'new' | 'learning' | 'familiar' | 'strong' | 'mastered';

export function masteryLevel(card: SrsCard, now = Date.now()): MasteryLevel {
  if (card.total === 0) return 'new';
  if (card.learningStep >= 0) return 'learning';

  const s = strength(card, now);
  if (s >= 0.85 && card.reps >= 4) return 'mastered';
  if (s >= 0.65) return 'strong';
  return 'familiar';
}

/**
 * Mastery is an *ordered* scale, so it gets a single-hue sequential ramp
 * (dark → light) rather than four unrelated hues. `new` sits outside the ramp
 * as a neutral "no data" grey. Every use of these colours is paired with a
 * visible text label, so identity is never carried by colour alone.
 */
export const MASTERY_META: Record<MasteryLevel, { label: string; color: string }> = {
  new: { label: 'Not started', color: '#4b3585' },
  learning: { label: 'Learning', color: '#19a583' },
  familiar: { label: 'Familiar', color: '#2ec79f' },
  strong: { label: 'Strong', color: '#63e0bb' },
  mastered: { label: 'Mastered', color: '#9df5db' },
};

/** Human-readable "next review" copy. */
export function formatDue(card: SrsCard, now = Date.now()): string {
  const delta = card.dueAt - now;
  if (delta <= 0) return 'Due now';

  const mins = Math.round(delta / MS_MIN);
  if (mins < 60) return `in ${mins} min`;

  const hours = Math.round(mins / 60);
  if (hours < 24) return `in ${hours}h`;

  const days = Math.round(hours / 24);
  if (days < 30) return `in ${days}d`;

  return `in ${Math.round(days / 30)}mo`;
}
