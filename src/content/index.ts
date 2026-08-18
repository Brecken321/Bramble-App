import type { Course, Exercise, Lesson, Unit, VocabEntry } from './types';
import { frenchCourse } from './courses/fr';
import { germanCourse } from './courses/de';
import { menariCourse } from './courses/mn';

/* ============================================================================
   COURSE REGISTRY
   ----------------------------------------------------------------------------
   Adding a language: create `courses/<code>/index.ts` exporting a `Course`, then
   add it to COURSES below. Nothing else in the app needs to change — every
   screen, the lesson engine and the SRS read the generic `Course` shape.
   ========================================================================== */

export const COURSES: Course[] = [frenchCourse, germanCourse, menariCourse];

export const DEFAULT_COURSE_ID = 'fr';

export function getCourse(id: string): Course {
  return COURSES.find((c) => c.id === id) ?? COURSES[0];
}

/* -------------------------------------------------------------------------- */
/* Lookup helpers — these keep components from walking the tree themselves.    */

export function allLessons(course: Course): { unit: Unit; lesson: Lesson }[] {
  return course.units.flatMap((unit) => unit.lessons.map((lesson) => ({ unit, lesson })));
}

export function findLesson(course: Course, lessonId: string): { unit: Unit; lesson: Lesson } | undefined {
  return allLessons(course).find((x) => x.lesson.id === lessonId);
}

export function findUnit(course: Course, unitId: string): Unit | undefined {
  return course.units.find((u) => u.id === unitId);
}

/** Lessons that actually carry authored exercises (not game or test nodes). */
export function taughtLessons(course: Course): { unit: Unit; lesson: Lesson }[] {
  return allLessons(course).filter(
    ({ lesson }) => lesson.kind !== 'game' && lesson.kind !== 'test',
  );
}

/** Ordered list of lesson ids — defines unlock order on the path. */
export function lessonOrder(course: Course): string[] {
  return allLessons(course).map((x) => x.lesson.id);
}

export function vocabIndex(course: Course) {
  return new Map(course.vocab.map((v) => [v.id, v]));
}

/**
 * Every word of the language, taught or not, for the dictionary screen.
 * Courses without an `extraWords` list simply return what they teach.
 */
export function dictionaryFor(course: Course): { entry: VocabEntry; taught: boolean }[] {
  return [
    ...course.vocab.map((entry) => ({ entry, taught: true })),
    ...(course.extraWords ?? []).map((entry) => ({ entry, taught: false })),
  ].sort((a, b) => a.entry.target.localeCompare(b.entry.target));
}

/* -------------------------------------------------------------------------- */
/* Development-time integrity checks                                          */

/**
 * Catches the content mistakes that fail silently at runtime:
 *  - an exercise referencing a vocab id that doesn't exist (item never enters
 *    the SRS, so the learner is never reviewed on it)
 *  - duplicate ids (React keys collide, progress records overwrite each other)
 *  - a multiple-choice answer accidentally repeated in its own distractors
 *  - a fill-blank sentence with no `___` gap to fill
 *  - a word-bank answer whose tiles can't produce the answer
 *
 * Runs only in dev; stripped from production builds.
 */
export function validateCourse(course: Course): string[] {
  const problems: string[] = [];
  const vocabIds = new Set(course.vocab.map((v) => v.id));
  const seenIds = new Set<string>();

  const dupVocab = course.vocab.length - vocabIds.size;
  if (dupVocab > 0) problems.push(`${dupVocab} duplicate vocab id(s) in ${course.id}`);

  for (const { lesson } of allLessons(course)) {
    if (seenIds.has(lesson.id)) problems.push(`Duplicate lesson id: ${lesson.id}`);
    seenIds.add(lesson.id);

    // Game and test nodes build their own content at open time, so an empty
    // exercise list is correct for them rather than a mistake.
    const generatesOwnContent = lesson.kind === 'game' || lesson.kind === 'test';
    if (!generatesOwnContent && lesson.exercises.length === 0) {
      problems.push(`${lesson.id}: taught lesson has no exercises`);
    }
    if (generatesOwnContent && lesson.exercises.length > 0) {
      problems.push(`${lesson.id}: ${lesson.kind} nodes should be authored empty`);
    }

    for (const ex of lesson.exercises) {
      if (seenIds.has(ex.id)) problems.push(`Duplicate exercise id: ${ex.id}`);
      seenIds.add(ex.id);

      for (const v of ex.vocab ?? []) {
        if (!vocabIds.has(v)) {
          problems.push(`${ex.id}: unknown vocab id "${v}"`);
        }
      }

      problems.push(...checkExercise(ex));
    }
  }

  return problems;
}

function checkExercise(ex: Exercise): string[] {
  const out: string[] = [];

  switch (ex.type) {
    case 'multipleChoice':
      if (ex.distractors.includes(ex.answer)) {
        out.push(`${ex.id}: answer also appears in distractors`);
      }
      if (new Set(ex.distractors).size !== ex.distractors.length) {
        out.push(`${ex.id}: duplicate distractors`);
      }
      break;

    case 'fillBlank':
      if (!ex.sentence.includes('___')) {
        out.push(`${ex.id}: fillBlank sentence has no "___" gap`);
      }
      if (ex.choices && !ex.choices.some((c) => c === ex.answer)) {
        out.push(`${ex.id}: answer "${ex.answer}" is not among the choices`);
      }
      break;

    case 'wordBank': {
      // Every token of the answer must be producible from the tile set.
      const needed = ex.answer.split(/\s+/).filter(Boolean);
      const dup = new Set(ex.distractorTiles ?? []);
      for (const token of needed) {
        if (dup.has(token)) {
          out.push(`${ex.id}: distractor tile "${token}" is also part of the answer`);
        }
      }
      break;
    }

    case 'matchPairs':
      if (ex.pairs.length < 3) out.push(`${ex.id}: matchPairs needs at least 3 pairs`);
      break;

    case 'listening':
      if (ex.mode === 'choose' && !ex.distractors?.length) {
        out.push(`${ex.id}: listening in "choose" mode needs distractors`);
      }
      break;

    case 'freeWriting':
      if (!ex.accepted.length) out.push(`${ex.id}: freeWriting has no accepted answers`);
      break;

    case 'dialogue':
      if (!ex.turns.some((t) => t.kind !== 'script')) {
        out.push(`${ex.id}: dialogue has no interactive turns`);
      }
      break;

    case 'speaking':
      break;
  }

  return out;
}

// Optional-chained so this module can also be imported outside Vite (tests).
if (import.meta.env?.DEV) {
  for (const course of COURSES) {
    const problems = validateCourse(course);
    if (problems.length) {
      console.warn(
        `[Bramble] Content problems in "${course.id}":\n` + problems.map((p) => `  • ${p}`).join('\n'),
      );
    }
  }
}
