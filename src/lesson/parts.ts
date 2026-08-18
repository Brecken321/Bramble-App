import { partCountFor, type Exercise, type ExerciseType, type Lesson } from '@/content/types';

/* ============================================================================
   LESSON PARTS
   ----------------------------------------------------------------------------
   A lesson is not one sitting — it is three. You have to clear all three parts
   to master a lesson and unlock the next one.

   The parts are DERIVED from the lesson's exercise pool rather than authored
   three times over, and the goal is that they feel like three different
   sittings rather than the same one replayed.

   How it works:

   1. **Partition, not sampling.** Each type's exercises are dealt round-robin
      across the three parts, so part 1 and part 2 get *different* listening
      exercises, different fill-in-the-blanks, and so on. The deal is offset per
      type, which spreads the types a lesson only has one of (there is usually
      one word-bank) across different parts instead of piling them all into
      part 1.

   2. **Top-up for length.** A pure partition would make each part very short,
      so a part below its minimum length borrows a few extras it didn't own.
      This is the only place parts overlap, and each part borrows from a
      different rotation of the pool.

   3. **The dialogue is the capstone.** A lesson has one scene and it runs
      several turns, so it lands in the final part — "now use all of it in a
      real conversation" — instead of being replayed three times.

   Everything here is pure and deterministic: the same lesson and part index
   always produce the same exercises, so a re-render or a reload never swaps
   content out from under the learner.
   ========================================================================== */

/** Parts a taught lesson is split into. Other node kinds are single sittings. */
export const PARTS_PER_LESSON = 3;

/** Parts for a specific lesson — 3 for taught material, 1 for everything else. */
export function partsFor(lesson: Lesson): number {
  return partCountFor(lesson.kind);
}

/** Deal order, which also sets the in-part difficulty ramp. */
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

const PART_LABELS = [
  { title: 'Part 1', subtitle: 'Meet the words' },
  { title: 'Part 2', subtitle: 'Mix it up' },
  { title: 'Part 3', subtitle: 'Put it together' },
];

/**
 * Never top a part up past this. Courses with big exercise pools (Menari
 * authors ~26 per lesson) get sittings of this length; the French and German
 * pools are smaller, so their parts are governed by `minSize` below and this
 * cap never binds.
 */
const MAX_PART_SIZE = 15;

export interface LessonPart {
  /** 0-based. */
  index: number;
  title: string;
  subtitle: string;
  exercises: Exercise[];
}

export function buildLessonPart(lesson: Lesson, partIndex: number): LessonPart {
  const partCount = partsFor(lesson);
  const index = Math.max(0, Math.min(partCount - 1, partIndex));
  const isFinalPart = index === partCount - 1;
  const label = PART_LABELS[index] ?? { title: lesson.title, subtitle: lesson.subtitle };

  // Single-sitting nodes (review, test, game) are played whole.
  if (partCount === 1) {
    return { index: 0, ...label, exercises: lesson.exercises };
  }

  const drills = lesson.exercises.filter((e) => e.type !== 'dialogue');
  const dialogue = lesson.exercises.find((e) => e.type === 'dialogue');

  if (!drills.length) {
    return { index, ...label, exercises: lesson.exercises };
  }

  /* --- 1. deal every exercise to a part, keeping the three piles balanced ---
     Dealing each type round-robin from a fixed offset leaves the piles lopsided
     (one part can end up owning 7 exercises and another 4), and the small pile
     then has to borrow so heavily that it stops being a distinct part. Handing
     each exercise to whichever pile is currently smallest keeps them even, and
     is still fully deterministic: same lesson in, same deal out. */
  const owner = new Map<string, number>();
  const pileSize = new Array<number>(PARTS_PER_LESSON).fill(0);

  for (const type of TYPE_ORDER) {
    for (const ex of drills.filter((e) => e.type === type)) {
      let smallest = 0;
      for (let p = 1; p < PARTS_PER_LESSON; p++) {
        if (pileSize[p] < pileSize[smallest]) smallest = p;
      }
      owner.set(ex.id, smallest);
      pileSize[smallest]++;
    }
  }

  const core = drills.filter((e) => owner.get(e.id) === index);

  /* --- 2. top up short parts --- */
  // Short lessons can't support three disjoint parts, so the floor scales with
  // the pool rather than being a flat number that would make them all identical.
  const target = Math.min(MAX_PART_SIZE, Math.max(4, Math.ceil(drills.length * 0.55)));

  // A part may only borrow enough that its own core still makes up most of it.
  // Without this ceiling, topping up to a fixed length quietly turns three
  // sittings into three copies of the same one — and it is the bigger pools
  // that suffer, because they have the furthest to be topped up.
  const minSize = Math.max(4, Math.min(target, Math.floor(core.length / 0.6)));

  const picked = [...core];
  const used = new Set(picked.map((e) => e.id));

  if (picked.length < minSize) {
    // Borrow from the NEXT part's allocation first, then the one after. Each
    // part therefore draws its extras from a different neighbour, so a borrowed
    // exercise shows up in two parts at most instead of all three — which is
    // what happened when every part topped up from the same ordered pool.
    for (let hop = 1; hop < PARTS_PER_LESSON && picked.length < minSize; hop++) {
      const donor = (index + hop) % PARTS_PER_LESSON;
      for (const ex of drills) {
        if (picked.length >= minSize) break;
        if (used.has(ex.id) || owner.get(ex.id) !== donor) continue;
        picked.push(ex);
        used.add(ex.id);
      }
    }
  }

  /* --- 3. order for the difficulty ramp --- */
  const ordered = interleaveByType(picked).slice(0, MAX_PART_SIZE);

  if (isFinalPart && dialogue) ordered.push(dialogue);

  return { index, ...label, exercises: ordered };
}

/**
 * Deals the chosen exercises out type-by-type in ramp order, repeatedly. The
 * part therefore opens with recognition and finishes with production, without
 * blocking all the multiple-choice questions together.
 */
function interleaveByType(exercises: Exercise[]): Exercise[] {
  const buckets = TYPE_ORDER.map((type) => exercises.filter((e) => e.type === type));
  const out: Exercise[] = [];

  for (let round = 0; out.length < exercises.length; round++) {
    let added = false;
    for (const bucket of buckets) {
      if (round < bucket.length) {
        out.push(bucket[round]);
        added = true;
      }
    }
    if (!added) break;
  }

  return out;
}

export function buildAllParts(lesson: Lesson): LessonPart[] {
  return Array.from({ length: partsFor(lesson) }, (_, i) => buildLessonPart(lesson, i));
}

/** Every exercise type a lesson contains — used by the path UI and the tests. */
export function lessonTypes(lesson: Lesson): ExerciseType[] {
  return [...new Set(lesson.exercises.map((e) => e.type))];
}

export function partLabel(index: number) {
  return PART_LABELS[Math.max(0, Math.min(PART_LABELS.length - 1, index))];
}
