import type { Exercise } from '@/content/types';
import { gradeText, normalize } from '@/lib/text';

/* ============================================================================
   Answer grading — pure functions, no React, no store.
   Keeping this separate from the components means the tolerance rules are in
   one auditable place rather than scattered across eight exercise widgets.
   ========================================================================== */

export type Response =
  /** A single selected option. */
  | { kind: 'choice'; value: string }
  /** Ordered word tiles. */
  | { kind: 'tiles'; value: string[] }
  /** Free text. */
  | { kind: 'text'; value: string }
  /** Nothing entered yet. */
  | { kind: 'none' };

export interface Verdict {
  correct: boolean;
  /** The canonical right answer, shown in the feedback bar when wrong. */
  expected: string;
  /** Extra guidance, e.g. an accent correction on an otherwise-correct answer. */
  note?: string;
  /** True when the answer was close enough to accept but not perfect. */
  soft?: boolean;
}

export function hasResponse(r: Response): boolean {
  switch (r.kind) {
    case 'choice':
      return r.value.length > 0;
    case 'tiles':
      return r.value.length > 0;
    case 'text':
      return r.value.trim().length > 0;
    default:
      return false;
  }
}

/**
 * Grades one exercise against a learner response.
 * Only handles the types that use the standard check-button flow — matching,
 * speaking and dialogue report their own results.
 */
export function gradeExercise(ex: Exercise, response: Response): Verdict {
  switch (ex.type) {
    case 'multipleChoice': {
      const value = response.kind === 'choice' ? response.value : '';
      return { correct: normalize(value) === normalize(ex.answer), expected: ex.answer };
    }

    case 'listening': {
      if (ex.mode === 'choose') {
        const value = response.kind === 'choice' ? response.value : '';
        return { correct: normalize(value) === normalize(ex.answer), expected: ex.answer };
      }
      const value = response.kind === 'text' ? response.value : '';
      const result = gradeText(value, [ex.answer, ...(ex.accepted ?? [])]);
      return {
        correct: result.verdict === 'correct',
        expected: ex.answer,
        note: result.accentHint,
        soft: result.verdict === 'almost',
      };
    }

    case 'fillBlank': {
      const accepted = [ex.answer, ...(ex.accepted ?? [])];

      if (ex.choices) {
        const value = response.kind === 'choice' ? response.value : '';
        return {
          correct: accepted.some((a) => normalize(a) === normalize(value)),
          expected: ex.answer,
        };
      }

      const value = response.kind === 'text' ? response.value : '';
      const result = gradeText(value, accepted);
      return {
        correct: result.verdict === 'correct',
        expected: ex.answer,
        note: result.accentHint,
        soft: result.verdict === 'almost',
      };
    }

    case 'wordBank': {
      const tiles = response.kind === 'tiles' ? response.value : [];
      const built = tiles.join(' ');
      const candidates = [ex.answer, ...(ex.alternatives ?? [])];

      // Word tiles can't produce typos, so this is an exact (normalised) match.
      const correct = candidates.some((c) => normalize(c) === normalize(built));
      return { correct, expected: ex.answer };
    }

    case 'freeWriting': {
      const value = response.kind === 'text' ? response.value : '';
      const result = gradeText(value, ex.accepted);
      return {
        correct: result.verdict === 'correct',
        expected: ex.accepted[0],
        note: result.accentHint,
        soft: result.verdict === 'almost',
      };
    }

    // These types call back with their own verdict.
    case 'matchPairs':
    case 'speaking':
    case 'dialogue':
      return { correct: false, expected: '' };
  }
}

/** Splits a target sentence into the tiles a word-bank exercise offers. */
export function buildTiles(answer: string, distractors: string[] = []): string[] {
  const tiles = [...answer.split(/\s+/).filter(Boolean), ...distractors];
  return shuffle(tiles);
}

/** Fisher–Yates. Deterministic shuffling isn't needed — variety is the point. */
export function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Options for a multiple-choice style question, shuffled once per mount. */
export function buildOptions(answer: string, distractors: string[]): string[] {
  return shuffle([answer, ...distractors]);
}
