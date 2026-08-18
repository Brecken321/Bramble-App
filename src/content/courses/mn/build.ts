import type {
  CultureTip,
  DialogueTurn,
  Exercise,
  GrammarNote,
  Lesson,
  VocabEntry,
} from '../../types';

/* ============================================================================
   MENARI LESSON BUILDER
   ----------------------------------------------------------------------------
   The French and German courses hand-author every exercise. That is the right
   call for a natural language, where a distractor has to be wrong in a way a
   human would recognise, and where "which of these is idiomatic" cannot be
   computed.

   Menari is different. Its grammar is ten rules with no exceptions, so a
   sentence that follows them is correct by construction, and a distractor built
   by swapping one word is wrong in exactly the way that teaches something. That
   makes generation genuinely better here rather than a shortcut: a lesson is
   authored as a handful of words plus a handful of sentences, and this file
   expands it into a pool of 26 exercises covering all eight types.

   The payoff is the lesson size the app now runs at — 15 exercises per sitting
   instead of 8 — without 550 hand-written exercise objects going stale the
   moment a word changes.

   Everything here is PURE and DETERMINISTIC. Same spec in, same exercises out,
   in the same order, forever. No randomness: a learner who reloads mid-lesson
   must not get different questions.
   ========================================================================== */

export interface Line {
  /** The Menari sentence. */
  t: string;
  /** Its English meaning. */
  n: string;
  /**
   * One word of `t` to blank out for the fill-in-the-blank drills. Must appear
   * in `t` exactly; the builder throws in dev if it doesn't, because a silent
   * mismatch would render an unanswerable question.
   */
  gap?: string;
  /** Vocab ids this sentence exercises, for the SRS. */
  vocab?: string[];
}

export interface LessonSpec {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  kind?: 'lesson' | 'story';
  grammar?: GrammarNote;
  culture?: CultureTip;
  /** Vocab ids introduced here. Drives the new-word cards and the word drills. */
  words: string[];
  /** Sentences for the production drills. Eight or more keeps the parts distinct. */
  lines: Line[];
  dialogue: { scene: string; sceneNative: string; turns: DialogueTurn[] };
}

/** How many of each type a lesson pool gets. Sums to 26 drills + 1 dialogue. */
const MIX = {
  matchPairs: 2,
  multipleChoice: 7,
  listeningChoose: 2,
  listeningType: 2,
  fillBlank: 5,
  wordBank: 3,
  speaking: 3,
  freeWriting: 2,
} as const;

/** Cycles a list so a lesson with 6 words can still fill 7 slots. */
function at<T>(list: T[], i: number): T {
  return list[i % list.length];
}

/**
 * Picks `count` wrong answers for `entry` from the wider lexicon, preferring
 * words of the same part of speech — a distractor that is a different word
 * class is rejected on grammar alone and teaches nothing.
 *
 * Deterministic: walks the pool from a fixed offset derived from the entry's
 * own position, so different questions get different distractors without any
 * randomness.
 */
function distractorsFor(
  entry: VocabEntry,
  pool: VocabEntry[],
  count: number,
  offset: number,
  side: 'target' | 'native',
): string[] {
  const value = (v: VocabEntry) => (side === 'target' ? v.target : v.native);
  const samePos = pool.filter((v) => v.pos === entry.pos && v.id !== entry.id);
  const fallback = pool.filter((v) => v.id !== entry.id);
  const ranked = samePos.length >= count ? samePos : [...samePos, ...fallback];

  const out: string[] = [];
  const seen = new Set([value(entry)]);
  for (let i = 0; out.length < count && i < ranked.length; i++) {
    const candidate = value(at(ranked, offset + i * 3));
    if (seen.has(candidate)) continue;
    seen.add(candidate);
    out.push(candidate);
  }
  return out;
}

/** Other whole sentences, used as wrong options in listening drills. */
function lineDistractors(lines: Line[], skip: number, count: number): string[] {
  const out: string[] = [];
  for (let i = 1; out.length < count && i <= lines.length; i++) {
    const candidate = at(lines, skip + i).t;
    if (candidate !== lines[skip % lines.length].t && !out.includes(candidate)) out.push(candidate);
  }
  return out;
}

export function buildMenariLesson(
  spec: LessonSpec,
  lexicon: Map<string, VocabEntry>,
  pool: VocabEntry[],
): Lesson {
  const words = spec.words.map((id) => {
    const entry = lexicon.get(id);
    if (!entry) throw new Error(`${spec.id}: unknown vocab id "${id}"`);
    return entry;
  });

  const lines = spec.lines;
  if (!words.length || !lines.length) throw new Error(`${spec.id}: needs words and lines`);

  for (const line of lines) {
    if (line.gap && !line.t.split(/\s+/).some((w) => strip(w) === strip(line.gap!))) {
      throw new Error(`${spec.id}: gap "${line.gap}" is not a word of "${line.t}"`);
    }
  }

  const gapLines = lines.filter((l) => l.gap);
  if (!gapLines.length) throw new Error(`${spec.id}: needs at least one line with a gap`);

  const ex: Exercise[] = [];
  let n = 0;
  const id = () => `${spec.id}-e${++n}`;

  /* --- matching pairs: four words at a time, different four each time ------ */
  for (let i = 0; i < MIX.matchPairs; i++) {
    const chosen = Array.from({ length: 4 }, (_, k) => at(words, i * 4 + k));
    const unique = dedupeBy(chosen, (v) => v.id);
    ex.push({
      type: 'matchPairs',
      id: id(),
      vocab: unique.map((v) => v.id),
      pairs: unique.map((v) => ({ target: v.target, native: v.native })),
    });
  }

  /* --- multiple choice: alternating direction ----------------------------- */
  for (let i = 0; i < MIX.multipleChoice; i++) {
    const entry = at(words, i);
    const toTarget = i % 2 === 0;
    ex.push({
      type: 'multipleChoice',
      id: id(),
      vocab: [entry.id],
      direction: toTarget ? 'native-target' : 'target-native',
      prompt: toTarget ? entry.native : entry.target,
      audio: toTarget ? undefined : entry.target,
      answer: toTarget ? entry.target : entry.native,
      distractors: distractorsFor(entry, pool, 3, i + 1, toTarget ? 'target' : 'native'),
    });
  }

  /* --- listening: two single words, two whole sentences ------------------- */
  for (let i = 0; i < MIX.listeningChoose; i++) {
    const entry = at(words, i + 2);
    ex.push({
      type: 'listening',
      id: id(),
      vocab: [entry.id],
      audio: entry.target,
      answer: entry.target,
      translation: entry.native,
      mode: 'choose',
      distractors: distractorsFor(entry, pool, 3, i + 5, 'target'),
    });
  }
  for (let i = 0; i < MIX.listeningType; i++) {
    const line = at(lines, i);
    ex.push({
      type: 'listening',
      id: id(),
      vocab: line.vocab,
      audio: line.t,
      answer: line.t,
      translation: line.n,
      mode: 'type',
      distractors: lineDistractors(lines, i, 3),
    });
  }

  /* --- fill in the blank: choose the missing word ------------------------- */
  for (let i = 0; i < MIX.fillBlank; i++) {
    const line = at(gapLines, i);
    const gap = line.gap!;
    const gapEntry = pool.find((v) => strip(v.target) === strip(gap));
    const choices = [
      gap,
      ...(gapEntry
        ? distractorsFor(gapEntry, pool, 2, i + 2, 'target')
        : otherWords(lines, gap, 2)),
    ];
    ex.push({
      type: 'fillBlank',
      id: id(),
      vocab: line.vocab,
      sentence: blankOut(line.t, gap),
      translation: line.n,
      answer: gap,
      choices: dedupe(choices),
      audio: line.t,
    });
  }

  /* --- word bank: rebuild the sentence ----------------------------------- */
  for (let i = 0; i < MIX.wordBank; i++) {
    const line = at(lines, i + 1);
    ex.push({
      type: 'wordBank',
      id: id(),
      vocab: line.vocab,
      direction: 'native-target',
      prompt: line.n,
      answer: line.t,
      distractorTiles: otherWords(lines, line.t, 2),
    });
  }

  /* --- speaking ----------------------------------------------------------- */
  for (let i = 0; i < MIX.speaking; i++) {
    const line = at(lines, i + 3);
    ex.push({
      type: 'speaking',
      id: id(),
      vocab: line.vocab,
      phrase: line.t,
      translation: line.n,
      // Menari is heard by a Spanish recogniser that has never met the word, so
      // the bar is lower than for a natural language. What is being checked is
      // "did you say something of the right shape", not phoneme accuracy.
      threshold: 0.55,
      pronunciationTip: 'Stress the first syllable of every word.',
    });
  }

  /* --- free writing ------------------------------------------------------- */
  for (let i = 0; i < MIX.freeWriting; i++) {
    const line = at(lines, i + 5);
    ex.push({
      type: 'freeWriting',
      id: id(),
      vocab: line.vocab,
      direction: 'native-target',
      prompt: line.n,
      accepted: [line.t],
    });
  }

  /* --- the dialogue closes the lesson ------------------------------------ */
  ex.push({
    type: 'dialogue',
    id: `${spec.id}-dlg`,
    vocab: spec.words,
    scene: spec.dialogue.scene,
    sceneNative: spec.dialogue.sceneNative,
    turns: spec.dialogue.turns,
  });

  return {
    id: spec.id,
    title: spec.title,
    subtitle: spec.subtitle,
    icon: spec.icon,
    kind: spec.kind ?? 'lesson',
    grammar: spec.grammar,
    culture: spec.culture,
    exercises: ex,
  };
}

/* -------------------------------------------------------------------------- */

const strip = (w: string) => w.replace(/[.,!?¿¡]/g, '').toLowerCase();

function blankOut(sentence: string, gap: string): string {
  const tokens = sentence.split(/\s+/);
  const i = tokens.findIndex((w) => strip(w) === strip(gap));
  if (i === -1) return sentence;
  // Keep any punctuation attached to the word being removed.
  tokens[i] = tokens[i].replace(new RegExp(escapeRe(gap), 'i'), '___');
  return tokens.join(' ');
}

function escapeRe(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Words drawn from the lesson's other sentences, for distractor tiles. */
function otherWords(lines: Line[], exclude: string, count: number): string[] {
  const banned = new Set(exclude.split(/\s+/).map(strip));
  const out: string[] = [];
  for (const line of lines) {
    for (const raw of line.t.split(/\s+/)) {
      const w = strip(raw);
      if (banned.has(w) || out.includes(w)) continue;
      out.push(w);
      if (out.length >= count) return out;
    }
  }
  return out;
}

function dedupe(list: string[]): string[] {
  return [...new Set(list)];
}

function dedupeBy<T>(list: T[], key: (item: T) => string): T[] {
  const seen = new Set<string>();
  return list.filter((item) => {
    const k = key(item);
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

/* -------------------------------------------------------------------------- */

/**
 * The four game nodes a Menari unit carries, plus its review and test.
 *
 * Four games rather than one is the point: each drills a different skill, so a
 * unit's arcade covers reading, listening, word order and spelling between
 * them. Game and test nodes are authored empty — they build their own content
 * when opened. The review is not: it is a real mixed session, generated here
 * from everything the unit taught.
 */
export function menariNodes(
  unitId: string,
  unitIndex: number,
  unitWords: VocabEntry[],
  pool: VocabEntry[],
  reviewLines: Line[],
): Lesson[] {
  const game = (kind: Lesson['game'], title: string, subtitle: string, icon: string): Lesson => ({
    id: `${unitId}-${kind}`,
    title,
    subtitle,
    icon,
    kind: 'game',
    game: kind,
    exercises: [],
  });

  return [
    game('berryDrop', 'Berry Drop', 'Catch the right word before it lands.', '🫐'),
    game('echo', 'Echo', 'You only hear it. Tap what was said.', '🔊'),
    game('sprint', 'Sprint', 'Put the sentence back in order, fast.', '🌀'),
    game('thorns', 'Thorn Type', 'Type the word before the thorns reach you.', '🌵'),
    buildReview(unitId, unitIndex, unitWords, pool, reviewLines),
    {
      id: `${unitId}-test`,
      title: `Unit ${unitIndex} Test`,
      subtitle: 'Pass this to open the next unit.',
      icon: '🎓',
      kind: 'test',
      exercises: [],
    },
  ];
}

/** A mixed sitting over the whole unit — no new words, every type represented. */
function buildReview(
  unitId: string,
  unitIndex: number,
  unitWords: VocabEntry[],
  pool: VocabEntry[],
  lines: Line[],
): Lesson {
  const ex: Exercise[] = [];
  let n = 0;
  const id = () => `${unitId}-r${++n}`;

  // Spread the sampling across the unit rather than taking the first N words,
  // so the review touches the end of the unit as much as the start.
  const stride = Math.max(1, Math.floor(unitWords.length / 12));
  const sampled = Array.from({ length: 12 }, (_, i) => at(unitWords, i * stride));

  for (let i = 0; i < 2; i++) {
    const four = dedupeBy(
      Array.from({ length: 4 }, (_, k) => at(sampled, i * 4 + k)),
      (v) => v.id,
    );
    ex.push({
      type: 'matchPairs',
      id: id(),
      vocab: four.map((v) => v.id),
      pairs: four.map((v) => ({ target: v.target, native: v.native })),
    });
  }

  for (let i = 0; i < 6; i++) {
    const entry = at(sampled, i + 2);
    const toTarget = i % 2 === 0;
    ex.push({
      type: 'multipleChoice',
      id: id(),
      vocab: [entry.id],
      direction: toTarget ? 'native-target' : 'target-native',
      prompt: toTarget ? entry.native : entry.target,
      audio: toTarget ? undefined : entry.target,
      answer: toTarget ? entry.target : entry.native,
      distractors: distractorsFor(entry, pool, 3, i + 4, toTarget ? 'target' : 'native'),
    });
  }

  for (let i = 0; i < 3; i++) {
    const entry = at(sampled, i + 5);
    ex.push({
      type: 'listening',
      id: id(),
      vocab: [entry.id],
      audio: entry.target,
      answer: entry.target,
      translation: entry.native,
      mode: 'choose',
      distractors: distractorsFor(entry, pool, 3, i + 9, 'target'),
    });
  }

  for (let i = 0; i < 3; i++) {
    const line = at(lines, i);
    ex.push({
      type: 'wordBank',
      id: id(),
      vocab: line.vocab,
      direction: 'native-target',
      prompt: line.n,
      answer: line.t,
      distractorTiles: otherWords(lines, line.t, 2),
    });
  }

  for (let i = 0; i < 2; i++) {
    const line = at(lines, i + 3);
    ex.push({
      type: 'freeWriting',
      id: id(),
      vocab: line.vocab,
      direction: 'native-target',
      prompt: line.n,
      accepted: [line.t],
    });
  }

  for (let i = 0; i < 2; i++) {
    const line = at(lines, i + 5);
    ex.push({
      type: 'speaking',
      id: id(),
      vocab: line.vocab,
      phrase: line.t,
      translation: line.n,
      threshold: 0.55,
    });
  }

  for (let i = 0; i < 3; i++) {
    const line = at(lines, i + 1);
    const gap = line.gap ?? line.t.split(/\s+/)[1] ?? line.t.split(/\s+/)[0];
    const gapEntry = pool.find((v) => strip(v.target) === strip(gap));
    ex.push({
      type: 'fillBlank',
      id: id(),
      vocab: line.vocab,
      sentence: blankOut(line.t, gap),
      translation: line.n,
      answer: strip(gap),
      accepted: [gap],
      choices: dedupe([
        strip(gap),
        ...(gapEntry ? distractorsFor(gapEntry, pool, 2, i + 6, 'target') : otherWords(lines, line.t, 2)),
      ]),
      audio: line.t,
    });
  }

  // A short recap scene, assembled from the unit's own review sentences so it
  // can never drift out of step with what the unit actually taught.
  ex.push({
    type: 'dialogue',
    id: `${unitId}-rdlg`,
    scene: 'Reni sompa',
    sceneNative: 'We remember',
    turns: [
      { kind: 'script', speaker: 'PIM', target: 'Telu! Reni mo sompa pendal.', native: 'Hello! We will remember everything.' },
      {
        kind: 'choose',
        speaker: 'TAL',
        target: at(lines, 0).t,
        native: at(lines, 0).n,
        distractors: [at(lines, 1).t, at(lines, 2).t, at(lines, 3).t],
        goal: at(lines, 0).n,
      },
      { kind: 'script', speaker: 'PIM', target: 'Chal bora! Os sim?', native: 'Very good! And again?' },
      {
        kind: 'build',
        speaker: 'TAL',
        target: at(lines, 1).t,
        native: at(lines, 1).n,
        distractorTiles: otherWords(lines, at(lines, 1).t, 2),
      },
      { kind: 'script', speaker: 'PIM', target: 'Nek! Tal ika bora mepun.', native: 'Yes! You are a good student.' },
    ],
  });

  return {
    id: `${unitId}-review`,
    title: `Unit ${unitIndex} Review`,
    subtitle: 'Everything from this unit, mixed together.',
    icon: '🔁',
    kind: 'review',
    exercises: ex,
  };
}
