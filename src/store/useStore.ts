import { create } from 'zustand';
import { newCard, review, type Grade, type SrsCard } from '@/lib/srs';
import { createDebouncedSaver, loadRaw, saveRaw, clearSave, SAVE_VERSION } from './persistence';
import { DEFAULT_COURSE_ID } from '@/content';
import { partCountFor, type Lesson, type Unit } from '@/content/types';
import type { MascotOutfit } from '@/components/mascot/Mascot';

/* ============================================================================
   APP STATE
   ----------------------------------------------------------------------------
   One Zustand store, sliced by concern. Persistence is handled by subscribing
   to the store and writing a debounced snapshot — see ./persistence.ts for the
   backend seam.
   ========================================================================== */

export type DailyGoal = 'casual' | 'regular' | 'serious';

export const DAILY_GOALS: Record<DailyGoal, { xp: number; label: string; blurb: string }> = {
  casual: { xp: 15, label: 'Casual', blurb: '~5 minutes a day' },
  regular: { xp: 30, label: 'Regular', blurb: '~10 minutes a day' },
  serious: { xp: 60, label: 'Serious', blurb: '~20 minutes a day' },
};

export const MAX_HEARTS = 5;
/** One heart returns every 25 minutes. */
export const HEART_REFILL_MS = 25 * 60 * 1000;

export interface LessonRecord {
  lessonId: string;
  /** Best accuracy achieved, 0..1. */
  bestAccuracy: number;
  timesCompleted: number;
  lastCompletedAt: number;
  /** 0–3, awarded on accuracy. Shown as crowns on the path. */
  stars: number;
  /**
   * Which parts of this lesson have been cleared (0-based, unique, sorted).
   * A lesson counts as mastered — and unlocks the next one — only once every
   * part is in here.
   */
  partsDone: number[];
}

export interface DayStat {
  /** Local YYYY-MM-DD. */
  date: string;
  xp: number;
  answered: number;
  correct: number;
  timeMs: number;
  lessonsCompleted: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;
  unlockedAt: number | null;
}

export const ACHIEVEMENT_DEFS: Omit<Achievement, 'unlockedAt'>[] = [
  { id: 'first-steps', title: 'First Steps', description: 'Finish your first lesson.', icon: '🌱' },
  { id: 'perfect-lesson', title: 'Flawless', description: 'Finish a lesson with 100% accuracy.', icon: '💎' },
  { id: 'streak-3', title: 'Kindling', description: 'Reach a 3-day streak.', icon: '🔥' },
  { id: 'streak-7', title: 'Bonfire', description: 'Reach a 7-day streak.', icon: '🔥' },
  { id: 'streak-30', title: 'Wildfire', description: 'Reach a 30-day streak.', icon: '🌋' },
  { id: 'xp-100', title: 'Getting Going', description: 'Earn 100 XP.', icon: '⚡' },
  { id: 'xp-500', title: 'Committed', description: 'Earn 500 XP.', icon: '⚡' },
  { id: 'xp-2000', title: 'Relentless', description: 'Earn 2,000 XP.', icon: '🌟' },
  { id: 'unit-1', title: 'Introduced', description: 'Complete Unit 1.', icon: '👋' },
  { id: 'unit-2', title: 'Numerate', description: 'Complete Unit 2.', icon: '🔢' },
  { id: 'unit-3', title: 'Conjugator', description: 'Complete Unit 3.', icon: '⚙️' },
  { id: 'speak-10', title: 'Out Loud', description: 'Pass 10 speaking exercises.', icon: '🎙️' },
  { id: 'listen-25', title: 'Good Ear', description: 'Pass 25 listening exercises.', icon: '👂' },
  { id: 'words-50', title: 'Vocabulary', description: 'Encounter 50 different words.', icon: '📚' },
  { id: 'mastered-20', title: 'Locked In', description: 'Master 20 words.', icon: '🔒' },
  { id: 'practice-5', title: 'Sharpener', description: 'Complete 5 review sessions.', icon: '🪒' },
  { id: 'night-owl', title: 'Burning Oil', description: 'Practise after midnight.', icon: '🌙' },
  { id: 'comeback', title: 'Comeback', description: 'Return after missing a day.', icon: '🫡' },
];

export const OUTFITS: { id: MascotOutfit; name: string; cost: number; icon: string }[] = [
  { id: 'none', name: 'Just Pim', cost: 0, icon: '🦔' },
  { id: 'scarf', name: 'Mint Scarf', cost: 60, icon: '🧣' },
  { id: 'beret', name: 'Berry Beret', cost: 120, icon: '🎨' },
  { id: 'shades', name: 'Cool Shades', cost: 200, icon: '🕶️' },
  { id: 'crown', name: 'Bramble Crown', cost: 400, icon: '👑' },
];

export const STREAK_FREEZE_COST = 100;
export const HEART_REFILL_COST = 80;

interface PersistedState {
  version: number;
  courseId: string;
  learnerName: string;
  dailyGoal: DailyGoal;
  xp: number;
  berries: number;
  hearts: number;
  /** Epoch ms when the next heart regenerates. */
  nextHeartAt: number | null;
  streak: number;
  bestStreak: number;
  /** Local YYYY-MM-DD of the last day the learner earned XP. */
  lastActiveDate: string | null;
  streakFreezes: number;
  lessons: Record<string, LessonRecord>;
  cards: Record<string, SrsCard>;
  /**
   * Vocab ids the learner has been formally introduced to, with the timestamp.
   * Drives the "new word" card — each word gets explained exactly once.
   */
  introducedWords: Record<string, number>;
  days: Record<string, DayStat>;
  achievements: Record<string, number>;
  outfit: MascotOutfit;
  ownedOutfits: MascotOutfit[];
  counters: {
    speakingPassed: number;
    listeningPassed: number;
    practiceSessions: number;
  };
  settings: {
    sfx: boolean;
    voiceURI: string | null;
    ttsRate: number;
  };
  onboarded: boolean;
}

interface StoreState extends PersistedState {
  hydrated: boolean;

  /* --- lifecycle --- */
  hydrate: () => Promise<void>;
  resetAll: () => Promise<void>;

  /* --- profile --- */
  setLearnerName: (name: string) => void;
  setCourse: (courseId: string) => void;
  setDailyGoal: (g: DailyGoal) => void;
  setOnboarded: (v: boolean) => void;
  setSetting: <K extends keyof PersistedState['settings']>(
    key: K,
    value: PersistedState['settings'][K],
  ) => void;

  /* --- gamification --- */
  addXp: (amount: number) => void;
  loseHeart: () => void;
  refillHearts: () => void;
  buyHeartRefill: () => boolean;
  buyStreakFreeze: () => boolean;
  buyOutfit: (id: MascotOutfit) => boolean;
  setOutfit: (id: MascotOutfit) => void;
  tickHearts: () => void;

  /* --- learning --- */
  recordAnswer: (vocabIds: string[], grade: Grade) => void;
  introduceWords: (vocabIds: string[]) => void;
  completeLesson: (args: {
    lessonId: string;
    /** Which part was played. Omitted for practice sessions. */
    partIndex?: number;
    /** How many parts this node has; 1 for reviews, games and tests. */
    partCount?: number;
    accuracy: number;
    xp: number;
    timeMs: number;
    answered: number;
    correct: number;
    isPractice?: boolean;
  }) => {
    leveledUp: boolean;
    newAchievements: Achievement[];
    streakExtended: boolean;
    /** True when this completion cleared the final outstanding part. */
    lessonMastered: boolean;
    partsDone: number;
  };
  bumpCounter: (key: keyof PersistedState['counters']) => void;
}

/* -------------------------------------------------------------------------- */
/* Helpers                                                                     */

export function todayKey(d = new Date()): string {
  // Local date, not UTC — a streak should follow the learner's own midnight.
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function dateKeyOffset(days: number, from = new Date()): string {
  const d = new Date(from);
  d.setDate(d.getDate() + days);
  return todayKey(d);
}

function daysBetweenKeys(a: string, b: string): number {
  const [ay, am, ad] = a.split('-').map(Number);
  const [by, bm, bd] = b.split('-').map(Number);
  const da = Date.UTC(ay, am - 1, ad);
  const db = Date.UTC(by, bm - 1, bd);
  return Math.round((db - da) / 86_400_000);
}

/** XP required to reach a given level. Grows superlinearly but stays reachable. */
export function xpForLevel(level: number): number {
  if (level <= 1) return 0;
  return Math.round(50 * Math.pow(level - 1, 1.55));
}

export function levelFromXp(xp: number): number {
  let level = 1;
  while (xpForLevel(level + 1) <= xp && level < 200) level++;
  return level;
}

export function levelProgress(xp: number): { level: number; into: number; needed: number; pct: number } {
  const level = levelFromXp(xp);
  const base = xpForLevel(level);
  const next = xpForLevel(level + 1);
  const into = xp - base;
  const needed = next - base;
  return { level, into, needed, pct: needed > 0 ? into / needed : 1 };
}

/**
 * Whether a path node is finished, which is what unlocks the node after it.
 * The rule depends on what kind of node it is:
 *
 *   lesson / story — every part cleared
 *   review / game  — played through once
 *   test           — passed, i.e. scored at or above its pass mark
 */
export function isNodeComplete(lesson: Lesson, record: LessonRecord | undefined): boolean {
  if (!record) return false;

  if (lesson.kind === 'test') {
    return record.bestAccuracy >= (lesson.passMark ?? DEFAULT_PASS_MARK);
  }
  return (record.partsDone?.length ?? 0) >= partCountFor(lesson.kind);
}

export const DEFAULT_PASS_MARK = 0.75;

/** The next part to play, or null when the node is finished. */
export function nextPartIndex(lesson: Lesson, record: LessonRecord | undefined): number | null {
  const total = partCountFor(lesson.kind);
  const done = new Set(record?.partsDone ?? []);
  for (let i = 0; i < total; i++) if (!done.has(i)) return i;
  return null;
}

/** A unit is finished once its test has been passed. */
export function isUnitComplete(unit: Unit, lessons: Record<string, LessonRecord>): boolean {
  return unit.lessons.every((l) => isNodeComplete(l, lessons[l.id]));
}

export function starsFor(accuracy: number): number {
  if (accuracy >= 1) return 3;
  if (accuracy >= 0.85) return 2;
  if (accuracy >= 0.6) return 1;
  return 0;
}

/* -------------------------------------------------------------------------- */

const initialState: PersistedState = {
  version: SAVE_VERSION,
  courseId: DEFAULT_COURSE_ID,
  learnerName: '',
  dailyGoal: 'regular',
  xp: 0,
  berries: 20,
  hearts: MAX_HEARTS,
  nextHeartAt: null,
  streak: 0,
  bestStreak: 0,
  lastActiveDate: null,
  streakFreezes: 1,
  lessons: {},
  cards: {},
  introducedWords: {},
  days: {},
  achievements: {},
  outfit: 'none',
  ownedOutfits: ['none'],
  counters: { speakingPassed: 0, listeningPassed: 0, practiceSessions: 0 },
  settings: { sfx: true, voiceURI: null, ttsRate: 0.92 },
  onboarded: false,
};

/**
 * Migrates an older save blob forward. Keeping this even at version 1 means the
 * first real migration doesn't have to retrofit the mechanism.
 */
function migrate(raw: Partial<PersistedState> | null): PersistedState {
  if (!raw) return { ...initialState };

  const merged: PersistedState = {
    ...initialState,
    ...raw,
    counters: { ...initialState.counters, ...(raw.counters ?? {}) },
    settings: { ...initialState.settings, ...(raw.settings ?? {}) },
    lessons: raw.lessons ?? {},
    cards: raw.cards ?? {},
    introducedWords: raw.introducedWords ?? {},
    days: raw.days ?? {},
    achievements: raw.achievements ?? {},
    ownedOutfits: raw.ownedOutfits?.length ? raw.ownedOutfits : ['none'],
  };

  // v1 -> v2: lessons were a single sitting; they are now three parts. Credit
  // an already-finished lesson with its first part rather than wiping progress.
  if ((raw.version ?? 1) < 2) {
    for (const [id, record] of Object.entries(merged.lessons)) {
      if (!Array.isArray(record.partsDone)) {
        merged.lessons[id] = { ...record, partsDone: record.timesCompleted > 0 ? [0] : [] };
      }
    }
  }

  // Anything a learner has already answered counts as introduced, so upgrading
  // doesn't replay a "new word" card for every word they already know.
  if (!Object.keys(merged.introducedWords).length) {
    for (const [id, card] of Object.entries(merged.cards)) {
      if (card.total > 0) merged.introducedWords[id] = card.lastSeenAt || Date.now();
    }
  }

  merged.version = SAVE_VERSION;
  return merged;
}

function snapshot(s: StoreState): PersistedState {
  return {
    version: SAVE_VERSION,
    courseId: s.courseId,
    learnerName: s.learnerName,
    dailyGoal: s.dailyGoal,
    xp: s.xp,
    berries: s.berries,
    hearts: s.hearts,
    nextHeartAt: s.nextHeartAt,
    streak: s.streak,
    bestStreak: s.bestStreak,
    lastActiveDate: s.lastActiveDate,
    streakFreezes: s.streakFreezes,
    lessons: s.lessons,
    cards: s.cards,
    introducedWords: s.introducedWords,
    days: s.days,
    achievements: s.achievements,
    outfit: s.outfit,
    ownedOutfits: s.ownedOutfits,
    counters: s.counters,
    settings: s.settings,
    onboarded: s.onboarded,
  };
}

const persist = createDebouncedSaver();

export const useStore = create<StoreState>((set, get) => ({
  ...initialState,
  hydrated: false,

  /* ------------------------------------------------------------ lifecycle */

  hydrate: async () => {
    const raw = await loadRaw<Partial<PersistedState>>();
    const state = migrate(raw);
    set({ ...state, hydrated: true });
    get().tickHearts();
  },

  resetAll: async () => {
    await clearSave();
    set({ ...initialState, hydrated: true });
    await saveRaw(snapshot(get()));
  },

  /* -------------------------------------------------------------- profile */

  setLearnerName: (learnerName) => set({ learnerName }),

  /**
   * Switches language. Progress is NOT cleared: lesson records are keyed by
   * lesson id and vocab by vocab id, and both are namespaced per course, so
   * each language keeps its own path progress and review schedule and you can
   * move between them freely.
   */
  setCourse: (courseId) => set({ courseId }),
  setDailyGoal: (dailyGoal) => set({ dailyGoal }),
  setOnboarded: (onboarded) => set({ onboarded }),
  setSetting: (key, value) => set((s) => ({ settings: { ...s.settings, [key]: value } })),

  /* --------------------------------------------------------- gamification */

  addXp: (amount) => set((s) => ({ xp: s.xp + amount })),

  loseHeart: () =>
    set((s) => {
      if (s.hearts <= 0) return {};
      const hearts = s.hearts - 1;
      return {
        hearts,
        // Start the regeneration clock the moment we drop below full.
        nextHeartAt: s.nextHeartAt ?? Date.now() + HEART_REFILL_MS,
      };
    }),

  refillHearts: () => set({ hearts: MAX_HEARTS, nextHeartAt: null }),

  /**
   * Grants any hearts that have regenerated since the last check. Called on
   * hydrate and on an interval, so the clock keeps running while the app is
   * closed.
   */
  tickHearts: () =>
    set((s) => {
      if (s.hearts >= MAX_HEARTS || !s.nextHeartAt) return {};

      const now = Date.now();
      if (now < s.nextHeartAt) return {};

      const elapsed = now - s.nextHeartAt;
      const gained = 1 + Math.floor(elapsed / HEART_REFILL_MS);
      const hearts = Math.min(MAX_HEARTS, s.hearts + gained);

      return {
        hearts,
        nextHeartAt: hearts >= MAX_HEARTS ? null : now + (HEART_REFILL_MS - (elapsed % HEART_REFILL_MS)),
      };
    }),

  buyHeartRefill: () => {
    const s = get();
    if (s.berries < HEART_REFILL_COST || s.hearts >= MAX_HEARTS) return false;
    set({ berries: s.berries - HEART_REFILL_COST, hearts: MAX_HEARTS, nextHeartAt: null });
    return true;
  },

  buyStreakFreeze: () => {
    const s = get();
    if (s.berries < STREAK_FREEZE_COST || s.streakFreezes >= 2) return false;
    set({ berries: s.berries - STREAK_FREEZE_COST, streakFreezes: s.streakFreezes + 1 });
    return true;
  },

  buyOutfit: (id) => {
    const s = get();
    const outfit = OUTFITS.find((o) => o.id === id);
    if (!outfit || s.ownedOutfits.includes(id) || s.berries < outfit.cost) return false;
    set({ berries: s.berries - outfit.cost, ownedOutfits: [...s.ownedOutfits, id], outfit: id });
    return true;
  },

  setOutfit: (id) => {
    if (get().ownedOutfits.includes(id)) set({ outfit: id });
  },

  /* -------------------------------------------------------------- learning */

  recordAnswer: (vocabIds, grade) =>
    set((s) => {
      if (!vocabIds.length) return {};
      const now = Date.now();
      const cards = { ...s.cards };
      for (const id of vocabIds) {
        cards[id] = review(cards[id] ?? newCard(id, now), grade, now);
      }
      return { cards };
    }),

  bumpCounter: (key) => set((s) => ({ counters: { ...s.counters, [key]: s.counters[key] + 1 } })),

  introduceWords: (vocabIds) =>
    set((s) => {
      const unseen = vocabIds.filter((id) => s.introducedWords[id] == null);
      if (!unseen.length) return {};
      const now = Date.now();
      const introducedWords = { ...s.introducedWords };
      for (const id of unseen) introducedWords[id] = now;
      return { introducedWords };
    }),

  completeLesson: ({
    lessonId,
    partIndex,
    partCount = 3,
    accuracy,
    xp,
    timeMs,
    answered,
    correct,
    isPractice,
  }) => {
    const s = get();
    const now = Date.now();
    const today = todayKey();
    const levelBefore = levelFromXp(s.xp);

    /* --- streak --- */
    let streak = s.streak;
    let streakFreezes = s.streakFreezes;
    let streakExtended = false;
    let usedFreeze = false;

    if (s.lastActiveDate !== today) {
      const gap = s.lastActiveDate ? daysBetweenKeys(s.lastActiveDate, today) : Infinity;

      if (gap === 1) {
        streak += 1;
        streakExtended = true;
      } else if (gap === 2 && streakFreezes > 0) {
        // Exactly one missed day, and we have a freeze: the streak survives.
        streakFreezes -= 1;
        streak += 1;
        streakExtended = true;
        usedFreeze = true;
      } else {
        streak = 1;
        streakExtended = true;
      }
    }

    /* --- daily stats --- */
    const prevDay = s.days[today] ?? {
      date: today,
      xp: 0,
      answered: 0,
      correct: 0,
      timeMs: 0,
      lessonsCompleted: 0,
    };
    const days = {
      ...s.days,
      [today]: {
        ...prevDay,
        xp: prevDay.xp + xp,
        answered: prevDay.answered + answered,
        correct: prevDay.correct + correct,
        timeMs: prevDay.timeMs + timeMs,
        lessonsCompleted: prevDay.lessonsCompleted + (isPractice ? 0 : 1),
      },
    };

    /* --- lesson record --- */
    const lessons = { ...s.lessons };
    let lessonMastered = false;
    let partsDoneCount = 0;

    if (!isPractice) {
      const prev = lessons[lessonId];
      const prevParts = prev?.partsDone ?? [];
      const partsDone =
        partIndex == null || prevParts.includes(partIndex)
          ? prevParts
          : [...prevParts, partIndex].sort((a, b) => a - b);

      partsDoneCount = partsDone.length;
      lessonMastered = prevParts.length < partCount && partsDone.length >= partCount;

      lessons[lessonId] = {
        lessonId,
        bestAccuracy: Math.max(prev?.bestAccuracy ?? 0, accuracy),
        timesCompleted: (prev?.timesCompleted ?? 0) + 1,
        lastCompletedAt: now,
        stars: Math.max(prev?.stars ?? 0, starsFor(accuracy)),
        partsDone,
      };
    }

    /* --- currency --- */
    const berriesEarned = isPractice ? 5 : 10 + (accuracy >= 1 ? 5 : 0);

    const nextXp = s.xp + xp;
    const counters = {
      ...s.counters,
      practiceSessions: s.counters.practiceSessions + (isPractice ? 1 : 0),
    };

    set({
      xp: nextXp,
      berries: s.berries + berriesEarned,
      streak,
      bestStreak: Math.max(s.bestStreak, streak),
      streakFreezes,
      lastActiveDate: today,
      days,
      lessons,
      counters,
    });

    /* --- achievements (evaluated against the new state) --- */
    const newAchievements = evaluateAchievements(get(), { usedFreeze, accuracy, isPractice });
    if (newAchievements.length) {
      const achievements = { ...get().achievements };
      for (const a of newAchievements) achievements[a.id] = now;
      set({ achievements });
    }

    return {
      leveledUp: levelFromXp(nextXp) > levelBefore,
      newAchievements,
      streakExtended,
      lessonMastered,
      partsDone: partsDoneCount,
    };
  },
}));

/* -------------------------------------------------------------------------- */
/* Achievement evaluation                                                      */

function evaluateAchievements(
  s: StoreState,
  ctx: { usedFreeze: boolean; accuracy: number; isPractice?: boolean },
): Achievement[] {
  const unlocked: Achievement[] = [];
  const has = (id: string) => s.achievements[id] != null;

  const push = (id: string) => {
    const def = ACHIEVEMENT_DEFS.find((d) => d.id === id);
    if (def && !has(id) && !unlocked.some((u) => u.id === id)) {
      unlocked.push({ ...def, unlockedAt: Date.now() });
    }
  };

  const lessonCount = Object.keys(s.lessons).length;
  if (lessonCount >= 1) push('first-steps');
  if (ctx.accuracy >= 1 && !ctx.isPractice) push('perfect-lesson');

  if (s.streak >= 3) push('streak-3');
  if (s.streak >= 7) push('streak-7');
  if (s.streak >= 30) push('streak-30');

  if (s.xp >= 100) push('xp-100');
  if (s.xp >= 500) push('xp-500');
  if (s.xp >= 2000) push('xp-2000');

  if (s.counters.speakingPassed >= 10) push('speak-10');
  if (s.counters.listeningPassed >= 25) push('listen-25');
  if (s.counters.practiceSessions >= 5) push('practice-5');

  const seenWords = Object.values(s.cards).filter((c) => c.total > 0).length;
  if (seenWords >= 50) push('words-50');

  const mastered = Object.values(s.cards).filter((c) => c.reps >= 4 && c.correct / c.total >= 0.85).length;
  if (mastered >= 20) push('mastered-20');

  if (ctx.usedFreeze) push('comeback');

  const hour = new Date().getHours();
  if (hour >= 0 && hour < 5) push('night-owl');

  return unlocked;
}

/** Unit completion achievements are checked separately — the store has no
 *  visibility into course structure, so screens call this after a lesson. */
export function checkUnitAchievement(unitIndex: number) {
  const id = `unit-${unitIndex}`;
  const s = useStore.getState();
  if (s.achievements[id] != null) return null;

  const def = ACHIEVEMENT_DEFS.find((d) => d.id === id);
  if (!def) return null;

  useStore.setState({ achievements: { ...s.achievements, [id]: Date.now() } });
  return { ...def, unlockedAt: Date.now() } as Achievement;
}

/* -------------------------------------------------------------------------- */
/* Persistence wiring                                                          */

useStore.subscribe((state, prev) => {
  if (!state.hydrated) return;
  // Skip the write triggered by hydration itself.
  if (!prev.hydrated) return;
  persist(snapshot(state));
});

// Dev-only handle for debugging in the console: `__bramble.getState()`.
if (import.meta.env.DEV && typeof window !== 'undefined') {
  (window as unknown as Record<string, unknown>).__bramble = useStore;
}

/** Regenerate hearts while the app is open. */
if (typeof window !== 'undefined') {
  window.setInterval(() => {
    const s = useStore.getState();
    if (s.hydrated && s.hearts < MAX_HEARTS) s.tickHearts();
  }, 15_000);
}
