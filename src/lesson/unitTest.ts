import type { Exercise, ExerciseType, Lesson, Unit } from '@/content/types';

/* ============================================================================
   UNIT TEST
   ----------------------------------------------------------------------------
   The exam at the end of a unit. You have to pass it to reach the next unit.

   It is GENERATED from everything the unit taught rather than hand-authored,
   which matters for three reasons:

   1. It samples the whole unit, so it tests recall across all seven lessons
      instead of whatever happened to be written into a fixed exam.
   2. It stays correct automatically when lessons are added or edited — there is
      no second copy of the content to drift out of sync.
   3. Retakes reshuffle. The `attempt` number seeds the draw, so failing and
      retrying gives a different paper rather than the same one to memorise.

   Test conditions differ from a lesson: hints are stripped out, and the pass
   mark is enforced by the caller.
   ========================================================================== */

/** How many questions a unit test asks. */
const TEST_LENGTH = 18;

/** Every type gets asked, in this order, before any type is asked twice. */
const TYPE_ORDER: ExerciseType[] = [
  'matchPairs',
  'multipleChoice',
  'listening',
  'fillBlank',
  'wordBank',
  'speaking',
  'freeWriting',
  'dialogue',
];

/**
 * Cheap deterministic PRNG (mulberry32). Seeded from the unit id and attempt so
 * the same paper is stable while it is being taken, but a retake differs.
 */
function seededRandom(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function shuffle<T>(items: T[], rng: () => number): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Removes the scaffolding a learner shouldn't get in an exam. */
function underTestConditions(ex: Exercise): Exercise {
  if (!('hint' in ex) || !ex.hint) return ex;
  const stripped = { ...ex };
  delete (stripped as { hint?: string }).hint;
  return stripped;
}

/**
 * Builds the exam for a unit. `attempt` should be the number of times the
 * learner has already taken it, so each retake draws a fresh paper.
 */
export function buildUnitTest(unit: Unit, attempt = 0): Lesson {
  const testNode = unit.lessons.find((l) => l.kind === 'test');

  // Draw from taught material only — not from the test node (empty) or the game.
  const pool = unit.lessons
    .filter((l) => l.kind === 'lesson' || l.kind === 'story' || l.kind === 'review')
    .flatMap((l) => l.exercises);

  const rng = seededRandom(hash(unit.id) + attempt * 7919);

  const groups = new Map<ExerciseType, Exercise[]>();
  for (const ex of pool) {
    const list = groups.get(ex.type) ?? [];
    list.push(ex);
    groups.set(ex.type, list);
  }
  // Shuffle within each type so a retake asks different questions of that type.
  for (const [type, list] of groups) groups.set(type, shuffle(list, rng));

  const types = TYPE_ORDER.filter((t) => groups.has(t));
  const picked: Exercise[] = [];
  const used = new Set<string>();

  for (let round = 0; picked.length < TEST_LENGTH && round < 12; round++) {
    let added = false;

    for (const type of types) {
      if (picked.length >= TEST_LENGTH) break;
      // One dialogue is plenty — it is several questions' worth on its own.
      if (type === 'dialogue' && round > 0) continue;

      const next = groups.get(type)!.find((e) => !used.has(e.id));
      if (next) {
        picked.push(underTestConditions(next));
        used.add(next.id);
        added = true;
      }
    }

    if (!added) break;
  }

  return {
    id: testNode?.id ?? `${unit.id}-test`,
    title: testNode?.title ?? `Unit ${unit.index} Test`,
    subtitle: testNode?.subtitle ?? 'Pass this to unlock the next unit.',
    icon: testNode?.icon ?? '📋',
    kind: 'test',
    passMark: testNode?.passMark,
    exercises: picked,
  };
}

/** Question count for a unit's exam — used by the path UI before opening it. */
export function unitTestLength(unit: Unit): number {
  return buildUnitTest(unit).exercises.length;
}
