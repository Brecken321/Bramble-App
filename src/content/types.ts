/* ============================================================================
   CONTENT SCHEMA — language-agnostic.
   ----------------------------------------------------------------------------
   Nothing in this file mentions French. A new language is added by dropping a
   new folder under `content/courses/<code>/` that exports a `Course`, then
   registering it in `content/index.ts`. The engine, the SRS and every screen
   read only these types.

   Conventions:
   - `target`  = the language being learned (French and German ship today)
   - `native`  = the language the learner already speaks (English in v1)
   ========================================================================== */

export type Direction = 'target-native' | 'native-target';

export type ExerciseType =
  | 'multipleChoice'
  | 'wordBank'
  | 'fillBlank'
  | 'matchPairs'
  | 'listening'
  | 'speaking'
  | 'freeWriting'
  | 'dialogue';

interface ExerciseBase {
  id: string;
  /**
   * Vocab ids this exercise drills. Drives the spaced-repetition engine —
   * every answer updates the scheduling state of each listed item.
   */
  vocab?: string[];
  /** Optional one-line nudge the learner can reveal at a small XP cost. */
  hint?: string;
}

/** Pick the right translation from 3-4 options. */
export interface MultipleChoiceExercise extends ExerciseBase {
  type: 'multipleChoice';
  direction: Direction;
  /** The word/phrase shown to the learner. */
  prompt: string;
  /** Target-language text to speak aloud, when the prompt side is the target. */
  audio?: string;
  answer: string;
  distractors: string[];
}

/** Tap word tiles in order to build a sentence. */
export interface WordBankExercise extends ExerciseBase {
  type: 'wordBank';
  direction: Direction;
  prompt: string;
  audio?: string;
  /** The canonical correct sentence. */
  answer: string;
  /** Other orderings that are equally correct. */
  alternatives?: string[];
  /** Extra tiles that don't belong, to make it non-trivial. */
  distractorTiles?: string[];
}

/** One word removed from a sentence. Typed, or chosen from options. */
export interface FillBlankExercise extends ExerciseBase {
  type: 'fillBlank';
  /** Sentence with `___` marking the gap. */
  sentence: string;
  translation: string;
  answer: string;
  accepted?: string[];
  /** When present the learner picks; when absent they type. */
  choices?: string[];
  audio?: string;
}

/** Tap to connect target words with their native equivalents. */
export interface MatchPairsExercise extends ExerciseBase {
  type: 'matchPairs';
  pairs: { target: string; native: string }[];
}

/** Hear it, then type or select what was said. */
export interface ListeningExercise extends ExerciseBase {
  type: 'listening';
  /** Text spoken by TTS. */
  audio: string;
  /** What a correct response looks like. */
  answer: string;
  accepted?: string[];
  translation: string;
  mode: 'type' | 'choose';
  distractors?: string[];
}

/** Say the phrase out loud; scored by SpeechRecognition. */
export interface SpeakingExercise extends ExerciseBase {
  type: 'speaking';
  phrase: string;
  translation: string;
  /** 0..1 overall-similarity bar to pass. Defaults to 0.7. */
  threshold?: number;
  /** Shown under the phrase — a plain-English pronunciation cue. */
  pronunciationTip?: string;
}

/** Type a full translation from scratch. */
export interface FreeWritingExercise extends ExerciseBase {
  type: 'freeWriting';
  direction: Direction;
  prompt: string;
  audio?: string;
  /** All acceptable answers; graded with accent + typo tolerance. */
  accepted: string[];
}

export type DialogueTurn =
  /** Shown and spoken; the learner just reads along. */
  | { kind: 'script'; speaker: string; target: string; native: string }
  /** Learner picks the appropriate reply from options. */
  | {
      kind: 'choose';
      speaker: string;
      target: string;
      native: string;
      distractors: string[];
      /** What the learner is trying to express, shown as the goal. */
      goal: string;
    }
  /** Learner says the line aloud. */
  | { kind: 'speak'; speaker: string; target: string; native: string }
  /** Learner assembles the reply from word tiles. */
  | {
      kind: 'build';
      speaker: string;
      target: string;
      native: string;
      distractorTiles?: string[];
    };

/** A short scene that mixes skills in realistic context. */
export interface DialogueExercise extends ExerciseBase {
  type: 'dialogue';
  /** e.g. "At the bakery" — sets the scene. */
  scene: string;
  sceneNative: string;
  turns: DialogueTurn[];
}

export type Exercise =
  | MultipleChoiceExercise
  | WordBankExercise
  | FillBlankExercise
  | MatchPairsExercise
  | ListeningExercise
  | SpeakingExercise
  | FreeWritingExercise
  | DialogueExercise;

/* -------------------------------------------------------------------------- */

/** A brief explanation of the rule being drilled — shown before the lesson. */
export interface GrammarNote {
  title: string;
  /** Markdown-lite: **bold** and *italic* are rendered. */
  body: string;
  examples?: { target: string; native: string; note?: string }[];
}

/** Real cultural context, not trivia padding. */
export interface CultureTip {
  title: string;
  body: string;
}

/**
 * What a node on the path is.
 *
 * - `lesson` / `story` — taught material, split into parts you must all clear
 * - `review`           — one mixed session over the unit so far
 * - `game`             — the arcade word game; replayable, no parts
 * - `test`             — the unit exam. Its exercises are GENERATED from the
 *                        whole unit at open time (see `lesson/unitTest.ts`), so
 *                        the node is authored with an empty `exercises` array
 *                        and the test grows automatically as content is added.
 *                        Passing it is what unlocks the next unit.
 */
export type LessonKind = 'lesson' | 'story' | 'review' | 'game' | 'test';

/**
 * Which arcade game a `game` node runs. A unit can carry several game nodes
 * with different kinds, which is how a course gets a proper arcade rather than
 * the same game repeated.
 *
 * Each one drills a different skill on purpose:
 *   berryDrop — reading recognition, under time pressure
 *   echo      — listening; the word is only ever spoken, never shown
 *   sprint    — word order; rebuild a scrambled sentence
 *   thorns    — spelling; type the word from its meaning
 */
export type GameKind = 'berryDrop' | 'echo' | 'sprint' | 'thorns';

export interface Lesson {
  id: string;
  title: string;
  /** One line describing what the learner will be able to do afterwards. */
  subtitle: string;
  icon: string;
  kind: LessonKind;
  grammar?: GrammarNote;
  culture?: CultureTip;
  /** Empty for `game` and `test` nodes, which build their own content. */
  exercises: Exercise[];
  /** `test` only: share of answers needed to pass, 0..1. Defaults to 0.75. */
  passMark?: number;
  /** `game` only: which game to run. Defaults to berryDrop. */
  game?: GameKind;
}

/** How many parts a node is split into. Only taught material is worth three. */
export function partCountFor(kind: LessonKind): number {
  return kind === 'lesson' || kind === 'story' ? 3 : 1;
}

export interface Unit {
  id: string;
  index: number;
  title: string;
  description: string;
  icon: string;
  /** Tailwind-compatible hex used for the unit banner and its path nodes. */
  color: string;
  lessons: Lesson[];
}

/** A single learnable item, tracked individually by the SRS. */
export interface VocabEntry {
  id: string;
  target: string;
  native: string;
  /** part of speech */
  pos?: 'noun' | 'verb' | 'adj' | 'adv' | 'phrase' | 'pronoun' | 'number' | 'prep' | 'question';
  /** Grammatical gender. German needs neuter, so this is not a binary. */
  gender?: 'm' | 'f' | 'n';
  unitId: string;
  /** Usage note surfaced in the review screen. */
  note?: string;
}

/** A word the glossary can explain but the course doesn't formally teach. */
export interface GlossEntry {
  /** Surface form as it appears in text, lower case, accents kept. */
  word: string;
  gloss: string;
  note?: string;
}

export interface Course {
  /** BCP-47 tag used for TTS and SpeechRecognition, e.g. "fr-FR". */
  code: string;
  /** Short id used in storage keys and routing, e.g. "fr". */
  id: string;
  name: string;
  nativeName: string;
  flag: string;
  /** Shown on the landing screen. */
  blurb: string;
  /** Accent characters offered above the keyboard when typing this language. */
  accents: string[];
  /**
   * Target-language cheers mixed into the correct-answer praise. Kept here
   * rather than in the lesson screen because "Bravo !" is charming in a French
   * course and simply wrong in a German one.
   */
  praise: string[];
  /**
   * Set when the language has no voice of its own — a constructed language, or
   * one no browser ships. `code` then points at whichever real voice reads its
   * spelling correctly, and this explains the substitution to the learner
   * instead of leaving them wondering why Settings lists Spanish voices.
   */
  voiceProxy?: { language: string; why: string };
  units: Unit[];
  vocab: VocabEntry[];
  /**
   * Real words of the language that no unit teaches yet. They are never
   * scheduled by the SRS and never appear in an exercise — they exist so the
   * dictionary can show the whole language, including what is still ahead.
   */
  extraWords?: VocabEntry[];
  /**
   * A complete grammar summary, shown as a tab on the dictionary screen.
   *
   * Only for languages whose grammar genuinely fits on one page. Menari has
   * ten rules and six affixes and no exceptions; offering the same tab for
   * French would be a lie about how much there is to know.
   */
  reference?: {
    rules: readonly { rule: string; example: string; gloss: string }[];
    affixes: readonly { affix: string; means: string; example: string; gloss: string }[];
  };
  /**
   * Function words and inflected forms the glossary can explain on tap but that
   * aren't taught as vocabulary and aren't tracked by the SRS.
   */
  functionWords: GlossEntry[];
  /** Units planned but not yet authored — rendered as "coming soon" on the path. */
  upcoming: { title: string; icon: string }[];
}

/* -------------------------------------------------------------------------- */

/** Total exercise count for a lesson, counting each dialogue turn that asks
 *  something of the learner as its own step. */
export function exerciseCount(lesson: Lesson): number {
  return lesson.exercises.reduce((n, ex) => {
    if (ex.type === 'dialogue') {
      return n + ex.turns.filter((t) => t.kind !== 'script').length;
    }
    return n + 1;
  }, 0);
}

/** Every vocab id touched by a lesson. */
export function lessonVocab(lesson: Lesson): string[] {
  const set = new Set<string>();
  for (const ex of lesson.exercises) ex.vocab?.forEach((v) => set.add(v));
  return [...set];
}
