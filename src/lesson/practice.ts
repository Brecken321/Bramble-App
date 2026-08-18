import type { Course, Exercise, Lesson } from '@/content/types';
import { allLessons } from '@/content';
import { buildPracticeQueue, strength, type SrsCard } from '@/lib/srs';
import { shuffle } from './grading';

/* ============================================================================
   PRACTICE SESSION BUILDER
   ----------------------------------------------------------------------------
   Assembles a synthetic lesson from the exercises that drill whatever the SRS
   says is weakest or due. This is the difference between a real review and a
   shuffle: the queue is chosen by scheduling state, and the exercises are then
   selected to cover those specific items.
   ========================================================================== */

const SESSION_SIZE = 14;

export interface PracticePlan {
  lesson: Lesson;
  /** Vocab ids this session targets, weakest first. */
  targetIds: string[];
  dueCount: number;
}

/**
 * Only exercises from lessons the learner has actually completed are eligible —
 * reviewing with material from a lesson they haven't seen would be testing, not
 * reviewing.
 */
export function buildPracticeSession(
  course: Course,
  cards: Record<string, SrsCard>,
  completedLessonIds: Set<string>,
  now = Date.now(),
): PracticePlan | null {
  const cardList = Object.values(cards);
  if (!cardList.length) return null;

  const targetIds = buildPracticeQueue(cardList, SESSION_SIZE, now);
  if (!targetIds.length) return null;

  const dueCount = cardList.filter((c) => c.dueAt <= now && c.total > 0).length;

  /* --- index eligible exercises by the vocab they drill --- */
  const byVocab = new Map<string, Exercise[]>();
  for (const { lesson } of allLessons(course)) {
    if (!completedLessonIds.has(lesson.id)) continue;

    for (const ex of lesson.exercises) {
      // Dialogues are scene-length; they don't belong in a quick review drill.
      if (ex.type === 'dialogue') continue;

      for (const v of ex.vocab ?? []) {
        const list = byVocab.get(v) ?? [];
        list.push(ex);
        byVocab.set(v, list);
      }
    }
  }

  /* --- pick one exercise per target, preferring unused ones --- */
  const chosen: Exercise[] = [];
  const usedIds = new Set<string>();

  for (const vocabId of targetIds) {
    const candidates = (byVocab.get(vocabId) ?? []).filter((e) => !usedIds.has(e.id));
    if (!candidates.length) continue;

    // Vary the exercise type so a session isn't ten multiple-choice questions.
    const preferred = candidates.filter((e) => !chosen.some((c) => c.type === e.type));
    const pool = preferred.length ? preferred : candidates;
    const pick = pool[Math.floor(Math.random() * pool.length)];

    chosen.push(pick);
    usedIds.add(pick.id);
  }

  if (chosen.length < 4) {
    // Not enough targeted material yet — top up from anything they've completed.
    const all = [...byVocab.values()].flat().filter((e) => !usedIds.has(e.id));
    for (const ex of shuffle(all).slice(0, 6 - chosen.length)) {
      chosen.push(ex);
      usedIds.add(ex.id);
    }
  }

  if (!chosen.length) return null;

  const lesson: Lesson = {
    id: `practice-${now}`,
    title: 'Review session',
    subtitle: 'Your weakest and most-due words.',
    icon: '🔁',
    kind: 'review',
    exercises: shuffle(chosen),
  };

  return { lesson, targetIds, dueCount };
}

/** The weakest items the learner has actually encountered, for the review UI. */
export function weakestCards(cards: Record<string, SrsCard>, limit = 8, now = Date.now()): SrsCard[] {
  return Object.values(cards)
    .filter((c) => c.total > 0)
    .sort((a, b) => strength(a, now) - strength(b, now))
    .slice(0, limit);
}
