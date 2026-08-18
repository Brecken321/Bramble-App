/* ============================================================================
   Logic tests — run with:  npm test
   ----------------------------------------------------------------------------
   Covers the parts of the app that are pure functions: answer grading, the
   spaced-repetition scheduler, pronunciation alignment, content integrity and
   the practice-session builder. These are the pieces where a silent bug would
   teach someone wrong French or German, or quietly stop scheduling reviews, so
   they get real assertions rather than a click-through.

   Node's built-in test runner + native TypeScript stripping — no test framework
   dependency.
   ========================================================================== */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { normalize, stripAccents, levenshtein, gradeText, scorePronunciation } from '../src/lib/text.ts';
import { newCard, review, strength, isDue, masteryLevel, buildPracticeQueue } from '../src/lib/srs.ts';
import { gradeExercise, buildTiles, buildOptions } from '../src/lesson/grading.ts';
import { COURSES, validateCourse, allLessons, taughtLessons } from '../src/content/index.ts';
import { MENARI_LETTERS } from '../src/content/courses/mn/language.ts';
import { buildUnitTest } from '../src/lesson/unitTest.ts';
import {
  createGame,
  moveBasket,
  startGame,
  step,
  accuracyOf,
  xpFor,
  type WordPair,
} from '../src/game/berryDrop.ts';
import {
  answerRound,
  buildEchoRounds,
  buildSprintRounds,
  buildThornRounds,
  createRoundGame,
  currentRound,
  matchesAnswer,
  startRoundGame,
  tickRound,
  xpForRounds,
  MAX_COMBO,
  START_LIVES,
} from '../src/game/rounds.ts';
import { buildPracticeSession } from '../src/lesson/practice.ts';
import { buildAllParts, buildLessonPart, PARTS_PER_LESSON } from '../src/lesson/parts.ts';
import { Glossary } from '../src/content/glossary.ts';
import { frFunctionWords } from '../src/content/courses/fr/functionWords.ts';
import { matchReply, keywords } from '../src/chat/matching.ts';
import {
  startConversation,
  respond,
  skipBeat,
  accuracyOf as accuracyOfConvo,
} from '../src/chat/engine.ts';
import {
  frConversations,
  allConversations,
  conversationsFor,
  availableConversations,
  readiness,
} from '../src/chat/conversations.ts';
import type { Exercise, ExerciseType } from '../src/content/types.ts';

/* Every content invariant runs over EVERY course, so adding a language can't
   quietly ship a lesson missing an exercise type or a broken vocab reference. */
const everyLesson = () => COURSES.flatMap((c) => allLessons(c));
const everyTaughtLesson = () => COURSES.flatMap((c) => taughtLessons(c));
const everyUnit = () => COURSES.flatMap((c) => c.units);

const ALL_TYPES: ExerciseType[] = [
  'multipleChoice',
  'wordBank',
  'fillBlank',
  'matchPairs',
  'listening',
  'speaking',
  'freeWriting',
  'dialogue',
];

/* ========================================================================== */
test('stripAccents / normalize', () => {
  assert.equal(stripAccents('élève'), 'eleve');
  assert.equal(stripAccents('ça'), 'ca');
  assert.equal(stripAccents('œuf'), 'œuf', 'ligatures are not decomposed by NFD');
  assert.equal(normalize('  Bonjour, Madame !  '), 'bonjour madame');
  assert.equal(normalize('C’est'), "c'est", 'curly apostrophes fold to straight');
  assert.equal(normalize('Où'), 'ou');
});

test('levenshtein', () => {
  assert.equal(levenshtein('', ''), 0);
  assert.equal(levenshtein('abc', 'abc'), 0);
  assert.equal(levenshtein('kitten', 'sitting'), 3);
  assert.equal(levenshtein('', 'abc'), 3);
});

/* ========================================================================== */
test('gradeText accepts missing accents but flags them', () => {
  const r = gradeText('Ca va bien', ['Ça va bien']);
  assert.equal(r.verdict, 'correct');
  assert.ok(r.accentHint, 'should nudge about the cedilla');
});

test('gradeText accepts a small typo in a long word', () => {
  const r = gradeText('enchante', ['enchanté']);
  assert.equal(r.verdict, 'correct');
});

test('gradeText does NOT forgive a wrong short word', () => {
  // "sud" (south) vs "sur" (on) — one letter apart, completely different words.
  const r = gradeText('sud', ['sur']);
  assert.notEqual(r.verdict, 'correct', 'short words must not get a typo budget');
});

test('gradeText rejects genuinely wrong answers', () => {
  assert.equal(gradeText('au revoir', ['bonjour']).verdict, 'wrong');
  assert.equal(gradeText('', ['bonjour']).verdict, 'wrong');
});

test('gradeText is punctuation- and case-insensitive', () => {
  assert.equal(gradeText('MERCI BEAUCOUP!!', ['Merci beaucoup !']).verdict, 'correct');
});

/* ========================================================================== */
test('gradeExercise: multiple choice', () => {
  const ex: Exercise = {
    id: 'x', type: 'multipleChoice', direction: 'target-native',
    prompt: 'Bonjour', answer: 'Hello', distractors: ['Goodbye'],
  };
  assert.equal(gradeExercise(ex, { kind: 'choice', value: 'Hello' }).correct, true);
  assert.equal(gradeExercise(ex, { kind: 'choice', value: 'Goodbye' }).correct, false);
  assert.equal(gradeExercise(ex, { kind: 'none' }).correct, false);
});

test('gradeExercise: word bank requires the exact order', () => {
  const ex: Exercise = {
    id: 'x', type: 'wordBank', direction: 'native-target',
    prompt: 'Thank you very much', answer: 'Merci beaucoup !',
  };
  assert.equal(gradeExercise(ex, { kind: 'tiles', value: ['Merci', 'beaucoup', '!'] }).correct, true);
  assert.equal(gradeExercise(ex, { kind: 'tiles', value: ['beaucoup', 'Merci', '!'] }).correct, false);
});

test('gradeExercise: word bank honours alternatives', () => {
  const ex: Exercise = {
    id: 'x', type: 'wordBank', direction: 'native-target',
    prompt: 'We are ready', answer: 'Nous sommes prêts.', alternatives: ['On est prêts.'],
  };
  assert.equal(gradeExercise(ex, { kind: 'tiles', value: ['On', 'est', 'prêts.'] }).correct, true);
});

test('gradeExercise: free writing accepts any listed answer', () => {
  const ex: Exercise = {
    id: 'x', type: 'freeWriting', direction: 'native-target',
    prompt: 'How are you?', accepted: ['Ça va ?', 'Comment ça va ?'],
  };
  assert.equal(gradeExercise(ex, { kind: 'text', value: 'comment ca va' }).correct, true);
  assert.equal(gradeExercise(ex, { kind: 'text', value: 'je m’appelle' }).correct, false);
});

test('buildTiles yields exactly the answer words plus distractors', () => {
  const tiles = buildTiles('Je vais au marché.', ['fais', 'la']);
  assert.equal(tiles.length, 6);
  assert.equal(tiles.filter((t) => t === 'fais').length, 1);
  assert.deepEqual([...tiles].sort(), ['Je', 'au', 'fais', 'la', 'marché.', 'vais'].sort());
});

test('buildOptions includes the answer and every distractor', () => {
  const opts = buildOptions('Hello', ['Goodbye', 'Please']);
  assert.equal(opts.length, 3);
  assert.ok(opts.includes('Hello'));
});

/* ========================================================================== */
test('SRS: a new card is due immediately and has no strength', () => {
  const now = Date.now();
  const c = newCard('bonjour', now);
  assert.equal(isDue(c, now), true);
  assert.equal(strength(c, now), 0);
  assert.equal(masteryLevel(c, now), 'new');
});

test('SRS: correct answers push the interval out; wrong answers reset it', () => {
  const now = Date.now();
  let c = newCard('v', now);

  // Step 0: a brand-new word comes back later in the same session.
  c = review(c, 'perfect', now);
  assert.ok(c.dueAt - now <= 11 * 60_000, 'first correct answer should re-test within ~10 min');
  assert.equal(c.learningStep, 1);

  // Step 1: a day later.
  c = review(c, 'perfect', now);
  assert.ok(c.dueAt - now >= 23 * 3_600_000, 'second correct answer should push to ~1 day');
  assert.equal(c.learningStep, 2);

  // Ladder complete -> graduates to day-scale SM-2 intervals.
  c = review(c, 'perfect', now);
  assert.equal(c.learningStep, -1, 'card should have graduated');
  assert.ok(c.intervalDays >= 4, `expected >= 4 days, got ${c.intervalDays}`);

  const beforeEase = c.ease;
  const lapsed = review(c, 'wrong', now);
  assert.equal(lapsed.reps, 0, 'a lapse resets the streak');
  assert.equal(lapsed.lapses, 1);
  assert.ok(lapsed.ease < beforeEase, 'a lapse lowers ease');
  assert.ok(lapsed.dueAt - now <= 11 * 60_000, 'lapsed card comes back within the session');
});

test('SRS: ease never falls below the floor', () => {
  let c = newCard('v');
  for (let i = 0; i < 40; i++) c = review(c, 'wrong');
  assert.ok(c.ease >= 1.3, `ease floor breached: ${c.ease}`);
});

test('SRS: intervals are capped at a year', () => {
  let c = newCard('v');
  for (let i = 0; i < 60; i++) c = review(c, 'perfect');
  assert.ok(c.intervalDays <= 365, `interval ran away: ${c.intervalDays}`);
});

test('SRS: strength decays as time passes', () => {
  const now = Date.now();
  let c = newCard('v', now);
  c = review(c, 'perfect', now);
  c = review(c, 'perfect', now);
  c = review(c, 'perfect', now);

  const fresh = strength(c, now);
  const later = strength(c, now + 30 * 86_400_000);
  assert.ok(later < fresh, 'strength must decay over time');
});

test('SRS: practice queue prefers due cards, weakest first', () => {
  const now = Date.now();
  const due = { ...newCard('due', now), total: 4, correct: 1, dueAt: now - 1000, lastSeenAt: now - 86_400_000 };
  const notDue = { ...newCard('later', now), total: 4, correct: 4, dueAt: now + 86_400_000, lastSeenAt: now };

  const queue = buildPracticeQueue([notDue, due], 5, now);
  assert.equal(queue[0], 'due', 'the due card must come first');
});

test('SRS: practice queue never pads with unseen cards', () => {
  const now = Date.now();
  const unseen = newCard('never-studied', now);
  unseen.dueAt = now + 10_000; // not due
  const queue = buildPracticeQueue([unseen], 5, now);
  assert.deepEqual(queue, [], 'a card with no reviews is not review material');
});

/* ========================================================================== */
test('pronunciation: a perfect transcript scores 100%', () => {
  const r = scorePronunciation('Bonjour madame', 'bonjour madame');
  assert.equal(r.passed, true);
  assert.ok(r.overall > 0.99, `expected ~1, got ${r.overall}`);
  assert.ok(r.perWord.every((w) => w.status === 'good'));
});

test('pronunciation: pinpoints the specific wrong word', () => {
  const r = scorePronunciation('Je suis étudiant', 'je suis content');
  const bad = r.perWord.filter((w) => w.status !== 'good').map((w) => w.word);
  assert.deepEqual(bad, ['étudiant'], `expected only "étudiant" flagged, got ${JSON.stringify(bad)}`);
  assert.equal(r.perWord[0].status, 'good');
  assert.equal(r.perWord[1].status, 'good');
});

test('pronunciation: a dropped word does not cascade onto the rest', () => {
  // "suis" missing entirely — the words after it must still be credited.
  const r = scorePronunciation('Je suis très fatigué', 'je très fatigué');
  assert.equal(r.perWord[0].status, 'good', 'Je');
  assert.equal(r.perWord[1].status, 'missed', 'suis was not said');
  assert.equal(r.perWord[2].status, 'good', 'très still counts');
  assert.equal(r.perWord[3].status, 'good', 'fatigué still counts');
});

test('pronunciation: silence fails', () => {
  const r = scorePronunciation('Bonjour', '');
  assert.equal(r.passed, false);
  assert.equal(r.overall, 0);
});

/* ========================================================================== */
test('content: ids never collide between courses', () => {
  // The SRS is keyed by vocab id and progress by lesson id, both in one flat
  // store. If German reused a French id, studying one language would silently
  // move the other's review schedule.
  const vocabOwner = new Map<string, string>();
  const lessonOwner = new Map<string, string>();
  const exerciseOwner = new Map<string, string>();

  for (const course of COURSES) {
    for (const v of course.vocab) {
      const clash = vocabOwner.get(v.id);
      assert.ok(!clash, `vocab id "${v.id}" is used by both ${clash} and ${course.id}`);
      vocabOwner.set(v.id, course.id);
    }
    for (const { lesson } of allLessons(course)) {
      const clash = lessonOwner.get(lesson.id);
      assert.ok(!clash, `lesson id "${lesson.id}" is used by both ${clash} and ${course.id}`);
      lessonOwner.set(lesson.id, course.id);

      for (const ex of lesson.exercises) {
        const exClash = exerciseOwner.get(ex.id);
        assert.ok(!exClash, `exercise id "${ex.id}" is used by both ${exClash} and ${course.id}`);
        exerciseOwner.set(ex.id, course.id);
      }
    }
  }
});

/* -------------------------------------------------------------------------
   ENCODING
   -------------------------------------------------------------------------
   Two courses' worth of content hangs on accented characters being correct:
   the French acutes and cedillas, the German umlauts and eszett. If a file is
   ever read as Latin-1 and written back as UTF-8, every one of them silently
   turns into mojibake, and it renders as garbage in the app while the build
   stays green and every other test passes.

   This caught a real one: the fill-in-the-blank placeholder was three
   non-breaking spaces, and a careless re-encode doubled each into two bytes.
   It showed in both courses.

   No literal mojibake appears anywhere below, or this test would flag its own
   source. Escapes only.
   ------------------------------------------------------------------------- */

/**
 * Every mojibake sequence begins with a UTF-8 lead byte reinterpreted as a
 * Latin-1 character (C2, C3, E2, F0) followed by another
 * high character. Correct French and German text never produces that pairing.
 */
const MOJIBAKE = /[\u00C2\u00C3\u00E2\u00F0][\u0080-\u00BF\u201A-\u2122]/;

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKIP_DIRS = new Set(['node_modules', 'dist', '.git', '.tooling']);
const TEXT_EXT = new Set(['.ts', '.tsx', '.js', '.mjs', '.json', '.html', '.css', '.md']);

function sourceFiles(dir: string, out: string[] = []): string[] {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) sourceFiles(full, out);
    else if (TEXT_EXT.has(path.extname(entry.name))) out.push(full);
  }
  return out;
}

test('encoding: no file contains mojibake', () => {
  const bad: string[] = [];

  for (const file of sourceFiles(REPO)) {
    const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
    lines.forEach((line, i) => {
      if (MOJIBAKE.test(line)) {
        bad.push(`${path.relative(REPO, file).replace(/\\/g, '/')}:${i + 1}  ${line.trim().slice(0, 100)}`);
      }
    });
  }

  assert.deepEqual(bad, [], `mis-encoded text found:\n  ${bad.join('\n  ')}`);
});

test('encoding: accented content survived the round trip', () => {
  // Spot-check characters that a bad re-encode would mangle first.
  const fr = COURSES.find((c) => c.id === 'fr');
  const de = COURSES.find((c) => c.id === 'de');
  assert.ok(fr && de);

  const frText = fr.vocab.map((v) => v.target).join(' ');
  const deText = de.vocab.map((v) => v.target).join(' ');

  assert.match(frText, /[éèêàçù]/u, 'French vocabulary lost its accents');
  assert.match(deText, /[äöüß]/u, 'German vocabulary lost its umlauts');
});

test('content: every course passes structural validation', () => {
  for (const course of COURSES) {
    const problems = validateCourse(course);
    assert.deepEqual(problems, [], `${course.id}:\n  ${problems.join('\n  ')}`);
  }
});

test('content: every course has three units of the same shape', () => {
  assert.ok(COURSES.length >= 3, 'expected French, German and Menari');

  for (const course of COURSES) {
    // Three is the floor, not the shape. Menari runs to five because a
    // constructed language can be authored faster than a natural one.
    assert.ok(course.units.length >= 3, `${course.id} should have at least 3 units`);
    assert.ok(course.vocab.length > 100, `${course.id} vocabulary is thin`);
    assert.ok(course.functionWords.length > 100, `${course.id} glossary is thin`);
    assert.ok(/^[a-z]{2}-[A-Z]{2}$/.test(course.code), `${course.id} code should be BCP-47`);
    assert.ok(course.praise.length > 0, `${course.id} has no target-language praise`);

    // A language written in plain ASCII needs no accent bar, and offering an
    // empty one would be worse than offering none. Menari is deliberately in
    // that category; French and German are not.
    if (course.id === 'mn') {
      assert.equal(course.accents.length, 0, 'Menari uses plain letters, so no accent bar');
      assert.ok(course.voiceProxy, 'a language with no voice of its own must say whose it borrows');
    } else {
      assert.ok(course.accents.length > 0, `${course.id} has no accent characters`);
    }
  }
});

/* -------------------------------------------------------------------------
   MENARI — the constraints that make it a language rather than a word list.

   Menari was built to a brief: an English speaker must not be able to guess
   what a sentence is about. That is easy to say and easy to violate by
   accident — "kasa" for house, "luna" for moon, "grun" for big. These tests
   are the guard, and they have already caught four words that slipped through.
   ------------------------------------------------------------------------- */

/**
 * Words an English speaker would recognise, paired with what they mean.
 *
 * The pairing is the whole point. "ren" being one letter from "red" tells you
 * nothing — ren means "I", and nobody guesses "I" from "red". What matters is a
 * Menari word resembling a real word that means THE SAME THING, because that is
 * the only way a learner gets a free guess.
 */
const RECOGNISABLE: { word: string; means: string }[] = [
  { word: 'house', means: 'house' }, { word: 'casa', means: 'house' }, { word: 'maison', means: 'house' },
  { word: 'water', means: 'water' }, { word: 'agua', means: 'water' }, { word: 'eau', means: 'water' },
  { word: 'friend', means: 'friend' }, { word: 'amigo', means: 'friend' }, { word: 'ami', means: 'friend' },
  { word: 'good', means: 'good' }, { word: 'bueno', means: 'good' }, { word: 'bon', means: 'good' },
  { word: 'bad', means: 'bad' }, { word: 'malo', means: 'bad' }, { word: 'mauvais', means: 'bad' },
  { word: 'big', means: 'big' }, { word: 'grande', means: 'big' }, { word: 'grand', means: 'big' },
  { word: 'small', means: 'small' }, { word: 'petit', means: 'small' }, { word: 'pequeno', means: 'small' },
  { word: 'man', means: 'man' }, { word: 'hombre', means: 'man' }, { word: 'homme', means: 'man' },
  { word: 'woman', means: 'woman' }, { word: 'mujer', means: 'woman' }, { word: 'femme', means: 'woman' },
  { word: 'child', means: 'child' }, { word: 'nino', means: 'child' }, { word: 'enfant', means: 'child' },
  { word: 'mother', means: 'mother' }, { word: 'madre', means: 'mother' }, { word: 'mere', means: 'mother' },
  { word: 'father', means: 'father' }, { word: 'padre', means: 'father' }, { word: 'pere', means: 'father' },
  { word: 'sister', means: 'sister' }, { word: 'hermana', means: 'sister' }, { word: 'soeur', means: 'sister' },
  { word: 'brother', means: 'brother' }, { word: 'hermano', means: 'brother' }, { word: 'frere', means: 'brother' },
  { word: 'name', means: 'name' }, { word: 'nombre', means: 'name' }, { word: 'nom', means: 'name' },
  { word: 'day', means: 'day' }, { word: 'dia', means: 'day' }, { word: 'jour', means: 'day' },
  { word: 'night', means: 'night' }, { word: 'noche', means: 'night' }, { word: 'nuit', means: 'night' },
  { word: 'sun', means: 'sun' }, { word: 'sol', means: 'sun' }, { word: 'soleil', means: 'sun' },
  { word: 'moon', means: 'moon' }, { word: 'luna', means: 'moon' }, { word: 'lune', means: 'moon' },
  { word: 'book', means: 'book' }, { word: 'libro', means: 'book' }, { word: 'livre', means: 'book' },
  { word: 'bread', means: 'bread' }, { word: 'pan', means: 'bread' }, { word: 'pain', means: 'bread' },
  { word: 'milk', means: 'milk' }, { word: 'leche', means: 'milk' }, { word: 'lait', means: 'milk' },
  { word: 'coffee', means: 'coffee' }, { word: 'cafe', means: 'coffee' },
  { word: 'red', means: 'red' }, { word: 'rojo', means: 'red' }, { word: 'rouge', means: 'red' },
  { word: 'blue', means: 'blue' }, { word: 'azul', means: 'blue' }, { word: 'bleu', means: 'blue' },
  { word: 'green', means: 'green' }, { word: 'verde', means: 'green' }, { word: 'vert', means: 'green' },
  { word: 'black', means: 'black' }, { word: 'negro', means: 'black' }, { word: 'noir', means: 'black' },
  { word: 'white', means: 'white' }, { word: 'blanco', means: 'white' }, { word: 'blanc', means: 'white' },
  { word: 'dog', means: 'dog' }, { word: 'perro', means: 'dog' }, { word: 'chien', means: 'dog' },
  { word: 'cat', means: 'cat' }, { word: 'gato', means: 'cat' }, { word: 'chat', means: 'cat' },
  { word: 'bird', means: 'bird' }, { word: 'pajaro', means: 'bird' }, { word: 'oiseau', means: 'bird' },
  { word: 'fish', means: 'fish' }, { word: 'pez', means: 'fish' }, { word: 'poisson', means: 'fish' },
  { word: 'city', means: 'city' }, { word: 'ciudad', means: 'city' }, { word: 'ville', means: 'city' },
  { word: 'street', means: 'street' }, { word: 'calle', means: 'street' }, { word: 'rue', means: 'street' },
  { word: 'money', means: 'money' }, { word: 'dinero', means: 'money' }, { word: 'argent', means: 'money' },
  { word: 'time', means: 'time' }, { word: 'tiempo', means: 'time' }, { word: 'temps', means: 'time' },
  { word: 'tree', means: 'tree' }, { word: 'arbol', means: 'tree' }, { word: 'arbre', means: 'tree' },
  { word: 'flower', means: 'flower' }, { word: 'flor', means: 'flower' }, { word: 'fleur', means: 'flower' },
  { word: 'yes', means: 'yes' }, { word: 'si', means: 'yes' }, { word: 'oui', means: 'yes' },
  { word: 'no', means: 'no' }, { word: 'non', means: 'no' },
  { word: 'hello', means: 'hello' }, { word: 'hola', means: 'hello' }, { word: 'bonjour', means: 'hello' },
  { word: 'thanks', means: 'thank you' }, { word: 'gracias', means: 'thank you' }, { word: 'merci', means: 'thank you' },
  { word: 'one', means: 'one' }, { word: 'uno', means: 'one' }, { word: 'un', means: 'one' },
  { word: 'two', means: 'two' }, { word: 'dos', means: 'two' }, { word: 'deux', means: 'two' },
  { word: 'three', means: 'three' }, { word: 'tres', means: 'three' }, { word: 'trois', means: 'three' },
  { word: 'hand', means: 'hand' }, { word: 'mano', means: 'hand' }, { word: 'main', means: 'hand' },
  { word: 'eye', means: 'eye' }, { word: 'ojo', means: 'eye' }, { word: 'oeil', means: 'eye' },
  { word: 'food', means: 'food' }, { word: 'comida', means: 'food' },
];

/** The Menari gloss reduced to one comparable word: "to see" → "see". */
function glossKey(native: string): string {
  return native.toLowerCase().replace(/^to /, '').split(/[ /(]/)[0].trim();
}

test('menari: no word is guessable from English, French or Spanish', () => {
  const mn = COURSES.find((c) => c.id === 'mn')!;
  const guessable: string[] = [];

  for (const v of [...mn.vocab, ...(mn.extraWords ?? [])]) {
    const word = v.target.toLowerCase();
    const key = glossKey(v.native);

    // Case 1: the word looks like its own English meaning.
    if (key.length > 2 && levenshtein(word, key) <= 1) {
      guessable.push(`"${word}" looks like its own meaning, "${key}"`);
    }

    // Case 2: the word looks like a real word that means the same thing. Short
    // words are held to exact identity, since at two or three letters a single
    // edit is coincidence rather than a clue.
    for (const known of RECOGNISABLE) {
      if (known.means !== key) continue;
      const budget = word.length <= 3 ? 0 : 1;
      if (levenshtein(word, known.word) <= budget) {
        guessable.push(`"${word}" (${v.native}) is too close to "${known.word}"`);
      }
    }
  }

  assert.deepEqual(guessable, [], `Menari words a learner could guess:\n  ${guessable.join('\n  ')}`);
});

test('menari: every word uses only the eighteen letters, and stays short', () => {
  const mn = COURSES.find((c) => c.id === 'mn')!;
  const allowed = new Set([...MENARI_LETTERS, 'c', 'h']); // c and h only inside "ch"
  const problems: string[] = [];

  for (const v of [...mn.vocab, ...(mn.extraWords ?? [])]) {
    const word = v.target.toLowerCase();

    for (const ch of word.replace(/ch/g, '')) {
      if (!allowed.has(ch) || ch === 'c' || ch === 'h') {
        problems.push(`${word} uses "${ch}", which is not a Menari letter`);
      }
    }

    // "Make sure that the words aren't really long" — this is that, enforced.
    if (word.length > 8) problems.push(`${word} is ${word.length} letters; Menari words stay short`);
  }

  assert.deepEqual(problems, [], problems.join('\n  '));
});

test('menari: no spelling means two different things', () => {
  // The lexicon header promises "a word means exactly one thing, everywhere".
  // Nothing enforced it, and a duplicate spelling would quietly give the
  // glossary two answers and pick whichever it saw first.
  const mn = COURSES.find((c) => c.id === 'mn')!;
  const seen = new Map<string, string>();
  const clashes: string[] = [];

  for (const v of [...mn.vocab, ...(mn.extraWords ?? [])]) {
    const clash = seen.get(v.target);
    if (clash) clashes.push(`"${v.target}" is both "${clash}" and "${v.native}"`);
    seen.set(v.target, v.native);
  }

  assert.deepEqual(clashes, [], clashes.join('\n  '));
});

/* There is deliberately NO test forbidding words one letter apart.
   ----------------------------------------------------------------------------
   It was tried and removed. With eighteen letters and words of three to five
   letters, minimal pairs are unavoidable and mostly harmless in context — the
   check flagged fal/tal, ren/len and ra/fa alongside every -al/-il derivation
   the language is built on. Menari is no worse off here than English is with
   cat/cap/cup. Coining care is a review job, not an assertion. */

test('menari: the derivation rules actually hold in the lexicon', () => {
  const mn = COURSES.find((c) => c.id === 'mn')!;
  const byWord = new Map(
    [...mn.vocab, ...(mn.extraWords ?? [])].map((v) => [v.target, v] as const),
  );

  // Every na- word must have its positive counterpart, or the prefix is a lie.
  for (const [word, entry] of byWord) {
    if (!word.startsWith('na') || word.length < 5) continue;
    const root = word.slice(2);
    assert.ok(
      byWord.has(root),
      `${word} (${entry.native}) starts with na- but "${root}" is not in the lexicon`,
    );
  }

  // The -il places must each have their verb.
  for (const [word, entry] of byWord) {
    if (!word.endsWith('il') || word.length < 5) continue;
    const stem = word.slice(0, -2);
    const verb = [...byWord.keys()].find((w) => w.startsWith(stem) && w !== word && byWord.get(w)!.pos === 'verb');
    assert.ok(verb, `${word} (${entry.native}) ends in -il but no verb "${stem}-" exists`);
  }
});

/* -------------------------------------------------------------------------
   THE ROUND GAMES — Echo, Sprint, Thorn Type

   These share one engine, which is exactly why it needs testing: a bug in the
   combo or the clock is a bug in three games at once.
   ------------------------------------------------------------------------- */

const ROUND_PAIRS = [
  { vocabId: 'mn-telu', target: 'telu', native: 'hello' },
  { vocabId: 'mn-drun', target: 'drun', native: 'friend' },
  { vocabId: 'mn-bora', target: 'bora', native: 'good' },
  { vocabId: 'mn-nedo', target: 'nedo', native: 'small' },
  { vocabId: 'mn-toran', target: 'toran', native: 'big' },
];

/** Fixed sequence, so every assertion below is about the rules, not luck. */
const roundRng = () => 0.42;

test('rounds: a correct answer scores, builds combo and keeps every life', () => {
  const rounds = buildEchoRounds(ROUND_PAIRS, roundRng);
  let g = startRoundGame(createRoundGame('echo', rounds));

  const first = currentRound(g)!;
  g = answerRound(g, first.answer);

  assert.equal(g.lives, START_LIVES, 'a right answer must not cost a life');
  assert.equal(g.combo, 1);
  assert.ok(g.score > 0);
  assert.equal(g.flash, 'right');
});

test('rounds: a wrong answer costs a life and resets the combo', () => {
  let g = startRoundGame(createRoundGame('echo', buildEchoRounds(ROUND_PAIRS, roundRng)));
  g = answerRound(g, currentRound(g)!.answer);
  assert.equal(g.combo, 1);

  g = answerRound(g, 'definitely-not-it');
  assert.equal(g.lives, START_LIVES - 1);
  assert.equal(g.combo, 0);
  assert.equal(g.flash, 'wrong');
});

test('rounds: the clock running out costs a life too', () => {
  // Stalling must never be cheaper than guessing.
  let g = startRoundGame(createRoundGame('echo', buildEchoRounds(ROUND_PAIRS, roundRng)));
  for (let i = 0; i < 60; i++) g = tickRound(g, 0.25);

  assert.ok(g.lives < START_LIVES, 'letting the timer expire must cost a life');
});

test('rounds: three misses ends it', () => {
  let g = startRoundGame(createRoundGame('echo', buildEchoRounds(ROUND_PAIRS, roundRng)));
  for (let i = 0; i < START_LIVES; i++) g = answerRound(g, 'wrong');

  assert.equal(g.phase, 'over');
  assert.equal(g.lives, 0);
});

test('rounds: a huge frame delta cannot burn every life at once', () => {
  // A backgrounded tab hands back an enormous delta on return.
  let g = startRoundGame(createRoundGame('echo', buildEchoRounds(ROUND_PAIRS, roundRng)));
  g = tickRound(g, 9999);

  assert.ok(g.lives >= START_LIVES - 1, 'one frame may cost at most one life');
});

test('rounds: answers are forgiving about case and punctuation', () => {
  assert.ok(matchesAnswer('Telu, drun!', 'telu drun'));
  assert.ok(matchesAnswer('  ren  ika  drun  ', 'Ren ika drun.'));
  assert.ok(!matchesAnswer('ren ika lenka', 'ren ika drun'));
});

test('rounds: the combo is capped, and so is the XP', () => {
  let g = startRoundGame(createRoundGame('echo', buildEchoRounds(ROUND_PAIRS, roundRng, 40)));
  for (let i = 0; i < 12 && g.phase === 'playing'; i++) {
    g = answerRound(g, currentRound(g)!.answer);
  }
  assert.ok(g.combo <= MAX_COMBO, 'combo must cap');
  assert.ok(xpForRounds(g) <= 60, 'the arcade must not out-earn the lessons');
});

test('rounds: echo never shows the answer, and always offers it', () => {
  for (const round of buildEchoRounds(ROUND_PAIRS, roundRng)) {
    assert.ok(round.options?.includes(round.answer), 'the right word must be on offer');
    assert.equal(new Set(round.options).size, round.options!.length, 'no duplicate options');
    assert.equal(round.options!.length, 4);
  }
});

test('rounds: sprint always scrambles, never hands you the answer', () => {
  const lines = [
    { target: 'Ren ika drun', native: 'I am a friend' },
    { target: 'Reni lera Menari', native: 'We speak Menari' },
    { target: 'Kim balo tam leni', native: 'She has two siblings' },
  ];

  for (const round of buildSprintRounds(lines, roundRng)) {
    assert.ok(round.tiles?.length, 'a sprint round needs tiles');
    assert.notEqual(round.tiles!.join(' '), round.answer, 'tiles must not arrive in order');
    assert.deepEqual(
      [...round.tiles!].sort(),
      round.answer.split(' ').sort(),
      'the tiles must be exactly the answer, reordered',
    );
  }
});

test('rounds: thorn type asks for the target word, given the meaning', () => {
  const rounds = buildThornRounds(ROUND_PAIRS, roundRng);
  assert.ok(rounds.length > 0);

  for (const round of rounds) {
    const pair = ROUND_PAIRS.find((p) => p.target === round.answer);
    assert.ok(pair, `${round.answer} is not one of the words`);
    assert.equal(round.prompt, pair.native, 'the prompt is the English meaning');
    assert.equal(round.options, undefined, 'there is nothing to pick from — you type it');
  }
});

test('rounds: every game a unit offers is actually buildable', () => {
  // A game node whose builder returns nothing is a dead node on the path.
  const mn = COURSES.find((c) => c.id === 'mn')!;
  const kinds = mn.units[0].lessons.filter((l) => l.kind === 'game').map((l) => l.game);

  assert.deepEqual(kinds, ['berryDrop', 'echo', 'sprint', 'thorns']);
  assert.ok(buildEchoRounds(ROUND_PAIRS, roundRng).length > 0);
  assert.ok(buildThornRounds(ROUND_PAIRS, roundRng).length > 0);
});

test('content: the dictionary covers more than the course teaches', () => {
  // The point of the dictionary screen is showing words you have NOT met yet.
  // If extraWords ever emptied out, the screen would silently become a
  // duplicate of the vocabulary list.
  const mn = COURSES.find((c) => c.id === 'mn');
  assert.ok(mn?.extraWords?.length, 'Menari should ship words no unit teaches');

  const taught = new Set(mn.vocab.map((v) => v.id));
  for (const extra of mn.extraWords!) {
    assert.ok(!taught.has(extra.id), `${extra.id} is both taught and untaught`);
    assert.equal(extra.unitId, '', `${extra.id} should have no unit`);
  }
});

test('content: praise never leaks between courses', () => {
  // A German learner being told "Bravo !" is the kind of thing that only shows
  // up once someone is actually playing, so pin it here instead.
  const owner = new Map<string, string>();
  for (const course of COURSES) {
    for (const p of course.praise) {
      const clash = owner.get(p);
      assert.ok(!clash, `praise "${p}" is shared by ${clash} and ${course.id}`);
      owner.set(p, course.id);
    }
  }
});

test('content: every unit is 7 lessons + games + review + test', () => {
  for (const unit of everyUnit()) {
    const kinds = unit.lessons.map((l) => l.kind);
    const teaching = kinds.filter((k) => k === 'lesson' || k === 'story').length;
    const games = kinds.filter((k) => k === 'game').length;

    // Seven teaching lessons is fixed across every course. The number of games
    // is not: Menari carries four, one per skill, and French and German one.
    assert.equal(teaching, 7, `${unit.id} should have 7 teaching lessons, has ${teaching}`);
    assert.ok(games >= 1, `${unit.id} should have at least one game`);
    assert.equal(kinds.filter((k) => k === 'review').length, 1, `${unit.id} review`);
    assert.equal(kinds.filter((k) => k === 'test').length, 1, `${unit.id} test`);
    assert.equal(unit.lessons.length, 9 + games, `${unit.id} node count`);

    // The test must be the last node — it is what gates the next unit.
    assert.equal(unit.lessons[unit.lessons.length - 1].kind, 'test', `${unit.id} ends with test`);

    for (const lesson of unit.lessons) {
      assert.ok(lesson.title.length > 0, `${lesson.id} title`);
      assert.ok(lesson.subtitle.length > 0, `${lesson.id} subtitle`);
      if (lesson.kind === 'game') {
        assert.ok(lesson.game, `${lesson.id} is a game node with no game kind`);
      }
    }

    // Every game in a unit drills something different — four copies of Berry
    // Drop would be four nodes and one activity.
    const gameKinds = unit.lessons.filter((l) => l.kind === 'game').map((l) => l.game);
    assert.equal(new Set(gameKinds).size, gameKinds.length, `${unit.id} repeats a game`);
  }
});

test('content: taught lessons all carry exercises; game and test do not', () => {
  for (const { lesson } of everyLesson()) {
    if (lesson.kind === 'game' || lesson.kind === 'test') {
      assert.equal(lesson.exercises.length, 0, `${lesson.id} should be authored empty`);
    } else {
      assert.ok(lesson.exercises.length > 0, `${lesson.id} has no exercises`);
    }
  }
});

test('content: EVERY lesson contains all eight exercise types', () => {
  for (const { lesson } of everyTaughtLesson()) {
    const types = new Set(lesson.exercises.map((e) => e.type));
    for (const t of ALL_TYPES) {
      assert.ok(types.has(t), `${lesson.id} has no "${t}" exercise`);
    }
  }
});

test('content: every unit has a story lesson', () => {
  for (const unit of everyUnit()) {
    assert.ok(unit.lessons.some((l) => l.kind === 'story'), `${unit.id} has no story lesson`);
  }
});

test('content: every taught lesson except reviews has a grammar or culture note', () => {
  for (const { lesson } of everyTaughtLesson()) {
    if (lesson.kind === 'review') continue;
    assert.ok(
      lesson.grammar || lesson.culture,
      `${lesson.id} has neither a grammar note nor a culture tip`,
    );
  }
});

test('content: no exercise answer is accidentally listed as its own distractor', () => {
  // Covered by validateCourse, asserted separately so a regression names itself.
  for (const { lesson } of everyTaughtLesson()) {
    for (const ex of lesson.exercises) {
      if (ex.type === 'multipleChoice') {
        assert.ok(!ex.distractors.includes(ex.answer), `${ex.id}`);
      }
    }
  }
});

/* ========================================================================== */
/* Lesson parts                                                                */

/** Only taught lessons and stories are split into parts. */
const multiPart = () =>
  taughtLessons(COURSES[0]).filter(({ lesson }) => lesson.kind !== 'review');

test('parts: every taught lesson splits into three non-empty parts', () => {
  for (const { lesson } of multiPart()) {
    const parts = buildAllParts(lesson);
    assert.equal(parts.length, PARTS_PER_LESSON, lesson.id);
    for (const p of parts) {
      // Short story lessons legitimately yield shorter parts.
      const floor = lesson.exercises.length >= 16 ? 8 : 4;
      assert.ok(
        p.exercises.length >= floor,
        `${lesson.id} ${p.title} only has ${p.exercises.length} (floor ${floor})`,
      );
    }
  }
});

test('parts: each part mixes at least four exercise types', () => {
  // Every *lesson* has all eight types; a single part draws a varied subset
  // rather than being forced to replay the thin ones every time.
  for (const { lesson } of everyTaughtLesson()) {
    for (const part of buildAllParts(lesson)) {
      const types = new Set(part.exercises.map((e) => e.type));
      assert.ok(
        types.size >= 4,
        `${lesson.id} ${part.title} only has ${types.size} type(s): ${[...types].join(', ')}`,
      );
    }
  }
});

test('parts: across the three parts, every exercise gets played', () => {
  for (const { lesson } of everyTaughtLesson()) {
    const seen = new Set(buildAllParts(lesson).flatMap((p) => p.exercises.map((e) => e.id)));
    for (const ex of lesson.exercises) {
      assert.ok(seen.has(ex.id), `${lesson.id}: ${ex.id} is never used by any part`);
    }
  }
});

test('parts: the dialogue is the final part\'s capstone', () => {
  for (const { lesson } of multiPart()) {
    const parts = buildAllParts(lesson);
    const hasDialogue = parts.map((p) => p.exercises.some((e) => e.type === 'dialogue'));
    assert.deepEqual(hasDialogue, [false, false, true], lesson.id);
  }
});

test('parts: reviews, games and tests are single sittings', () => {
  for (const { lesson } of everyLesson()) {
    if (lesson.kind === 'lesson' || lesson.kind === 'story') continue;
    assert.equal(buildAllParts(lesson).length, 1, `${lesson.id} should be one sitting`);
  }
});

test('parts: parts are meaningfully different from one another', () => {
  for (const { lesson } of everyTaughtLesson()) {
    const parts = buildAllParts(lesson);

    for (let a = 0; a < parts.length; a++) {
      for (let b = a + 1; b < parts.length; b++) {
        const idsA = new Set(parts[a].exercises.map((e) => e.id));
        const shared = parts[b].exercises.filter((e) => idsA.has(e.id)).length;
        const ratio = shared / Math.min(parts[a].exercises.length, parts[b].exercises.length);

        // Short lessons (the story scenes) genuinely can't field three
        // disjoint parts, so they get more latitude than the full ones.
        const limit = lesson.exercises.length >= 12 ? 0.45 : 0.75;

        assert.ok(
          ratio < limit,
          `${lesson.id} (${lesson.exercises.length} exercises): ${parts[a].title} and ` +
            `${parts[b].title} overlap ${Math.round(ratio * 100)}% (limit ${limit * 100}%)`,
        );
      }
    }
  }
});

test('parts: building the same part twice gives the same exercises', () => {
  const lesson = COURSES[0].units[0].lessons[0];
  for (let i = 0; i < PARTS_PER_LESSON; i++) {
    const a = buildLessonPart(lesson, i).exercises.map((e) => e.id);
    const b = buildLessonPart(lesson, i).exercises.map((e) => e.id);
    assert.deepEqual(a, b, `part ${i} is not deterministic`);
  }
});

test('parts: no exercise repeats inside a single part', () => {
  for (const { lesson } of everyTaughtLesson()) {
    for (const part of buildAllParts(lesson)) {
      const ids = part.exercises.map((e) => e.id);
      assert.equal(new Set(ids).size, ids.length, `${lesson.id} ${part.title} has a duplicate`);
    }
  }
});

test('parts: an out-of-range index is clamped rather than returning nothing', () => {
  const lesson = COURSES[0].units[0].lessons[0];
  assert.ok(buildLessonPart(lesson, 99).exercises.length > 0);
  assert.ok(buildLessonPart(lesson, -5).exercises.length > 0);
});

/* ========================================================================== */
/* Glossary                                                                    */

const glossary = new Glossary(COURSES[0], frFunctionWords);

test('glossary: resolves a plain word', () => {
  const hit = glossary.lookup('bonjour');
  assert.ok(hit);
  assert.match(hit.meaning, /hello/i);
});

test('glossary: resolves a noun without its article', () => {
  // vocab stores "une pomme"; tapping just "pomme" must still work.
  const hit = glossary.lookup('pomme');
  assert.ok(hit, 'bare noun should resolve');
  assert.equal(hit.gender, 'f');
});

test('glossary: segments a sentence and marks tappable words', () => {
  const segs = glossary.segment('Je vais au marché.');
  const words = segs.filter((s) => s.kind === 'word');

  // "je vais" is itself a taught item, so it resolves as one unit.
  assert.ok(words.length >= 3, JSON.stringify(words));
  assert.ok(
    words.every((w) => w.kind === 'word' && w.hit),
    'every word in this sentence should resolve: ' +
      JSON.stringify(words.filter((w) => w.kind === 'word' && !w.hit)),
  );
  // The trailing full stop survives as plain text.
  assert.ok(segs.some((s) => s.kind === 'text' && s.text.includes('.')));
});

test('glossary: a taught contraction stays whole', () => {
  // "j'ai" is itself a vocabulary item, so it should not be torn in half.
  const words = glossary
    .segment("J'ai faim")
    .filter((s) => s.kind === 'word') as { text: string; hit?: { meaning: string } }[];

  assert.deepEqual(words.map((w) => w.text), ["J'ai", 'faim']);
  assert.match(words[0].hit!.meaning, /have/i);
});

test('glossary: splits an untaught elision so both halves resolve', () => {
  const words = glossary
    .segment("t'appelles")
    .filter((s) => s.kind === 'word') as { text: string; hit?: unknown }[];

  assert.deepEqual(words.map((w) => w.text), ["t'", 'appelles']);
  assert.ok(words.every((w) => w.hit), "both t' and appelles should resolve");
});

test('glossary: matches a multi-word idiom as one unit', () => {
  const segs = glossary.segment("s'il vous plaît");
  const words = segs.filter((s) => s.kind === 'word');
  assert.equal(words.length, 1, 'should be one idiom, not three fragments');
  assert.match((words[0] as { hit: { meaning: string } }).hit.meaning, /please/i);
});

test('glossary: reassembles to the original text', () => {
  for (const text of [
    'Bonjour, madame !',
    "Qu'est-ce que tu fais ?",
    'Ça va bien, et toi ?',
    "Un kilo de pommes, s'il vous plaît.",
  ]) {
    const joined = glossary.segment(text).map((s) => s.text).join('');
    assert.equal(joined, text, 'segmentation must be lossless');
  }
});

/** People and places used in the content. They have no gloss by design — they
 *  render as plain, non-tappable text rather than promising an explanation. */
const PROPER_NAMES = new Set([
  // people
  'Léa', 'Alex', 'Claire', 'Marie', 'Lucas', 'Paul', 'Sophie', 'Julien',
  'Camille', 'Élise', 'Thomas', 'Chloé', 'Karim', 'Yasmine', 'Nadia', 'Hugo',
  // places
  'Paris', 'Londres', 'Lyon', 'Montréal', 'New', 'York',
  // German cast and places
  'Weber', 'Bauer', 'Jonas', 'Lena', 'Schmidt', 'Anna',
  'Berlin', 'Hamburg', 'München', 'Deutschland', 'Amerika', 'England',
]);

test('glossary: covers every word of every exercise, in every language', () => {
  // A learner tapping a word and getting nothing is the failure mode here.
  const misses = new Map<string, number>();

  for (const course of COURSES) {
    const g = new Glossary(course, course.functionWords);

    for (const { lesson } of taughtLessons(course)) {
    for (const ex of lesson.exercises) {
      const texts: string[] = [];
      if (ex.type === 'dialogue') texts.push(...ex.turns.map((t) => t.target));
      else if (ex.type === 'speaking') texts.push(ex.phrase);
      else if (ex.type === 'listening') texts.push(ex.audio);
      else if (ex.type === 'fillBlank') {
        // Skip gaps that sit inside a word ("Je parl___ français") — removing
        // the blank leaves a stem that is not a word and never will be.
        if (!/\p{L}___|___\p{L}/u.test(ex.sentence)) {
          texts.push(ex.sentence.replace('___', ''));
        }
      }
      else if (ex.type === 'wordBank') texts.push(ex.answer);
      else if (ex.type === 'matchPairs') texts.push(...ex.pairs.map((p) => p.target));

      for (const text of texts) {
        for (const seg of g.segment(text)) {
          if (
            seg.kind === 'word' &&
            !seg.hit &&
            !PROPER_NAMES.has(seg.text) &&
            !/^\d+$/.test(seg.text)
          ) {
            misses.set(`${course.id}:${seg.text}`, (misses.get(`${course.id}:${seg.text}`) ?? 0) + 1);
          }
        }
      }
    }
    }
  }

  assert.deepEqual(
    [...misses.keys()],
    [],
    'these words have no glossary entry, so tapping them would do nothing',
  );
});

/* ========================================================================== */
/* Unit test generation                                                        */

test('unit test: draws a paper from across the whole unit', () => {
  for (const unit of everyUnit()) {
    const paper = buildUnitTest(unit);
    assert.ok(paper.exercises.length >= 12, `${unit.id}: only ${paper.exercises.length} questions`);
    assert.equal(paper.kind, 'test');

    // No duplicate questions.
    const ids = paper.exercises.map((e) => e.id);
    assert.equal(new Set(ids).size, ids.length, `${unit.id} has a repeated question`);

    // Every question came from this unit's taught lessons.
    const owned = new Set(
      unit.lessons.flatMap((l) => l.exercises.map((e) => e.id)),
    );
    for (const ex of paper.exercises) {
      assert.ok(owned.has(ex.id), `${unit.id}: ${ex.id} is not from this unit`);
    }
  }
});

test('unit test: covers a broad spread of exercise types', () => {
  for (const unit of everyUnit()) {
    const types = new Set(buildUnitTest(unit).exercises.map((e) => e.type));
    assert.ok(types.size >= 6, `${unit.id} only tests ${types.size} type(s)`);
  }
});

test('unit test: strips hints — it is an exam, not a lesson', () => {
  for (const unit of everyUnit()) {
    for (const ex of buildUnitTest(unit).exercises) {
      assert.ok(!('hint' in ex && ex.hint), `${ex.id} still carries a hint`);
    }
  }
});

test('unit test: the same attempt is stable, a retake differs', () => {
  const unit = COURSES[0].units[0];
  const first = buildUnitTest(unit, 0).exercises.map((e) => e.id);
  const firstAgain = buildUnitTest(unit, 0).exercises.map((e) => e.id);
  const retake = buildUnitTest(unit, 1).exercises.map((e) => e.id);

  assert.deepEqual(first, firstAgain, 'the same attempt must be reproducible');
  assert.notDeepEqual(first, retake, 'a retake should draw a different paper');
});

test('unit test: never includes questions from a later unit', () => {
  const [u1, u2] = COURSES[0].units;
  const u2Ids = new Set(u2.lessons.flatMap((l) => l.exercises.map((e) => e.id)));
  for (const ex of buildUnitTest(u1).exercises) {
    assert.ok(!u2Ids.has(ex.id), `Unit 1's test leaked ${ex.id} from Unit 2`);
  }
});

/* ========================================================================== */
/* Berry Drop                                                                  */

const GAME_PAIRS: WordPair[] = [
  { vocabId: 'a', target: 'bonjour', native: 'hello' },
  { vocabId: 'b', target: 'merci', native: 'thank you' },
  { vocabId: 'c', target: 'oui', native: 'yes' },
  { vocabId: 'd', target: 'non', native: 'no' },
];

/** Deterministic rng so the game is reproducible in tests. */
function fixedRng(seq: number[]) {
  let i = 0;
  return () => seq[i++ % seq.length];
}

test('game: starts idle and only runs once started', () => {
  const game = createGame(GAME_PAIRS);
  assert.equal(game.phase, 'ready');
  assert.equal(game.lives, 3);

  // Stepping a game that hasn't started must not change anything.
  assert.deepEqual(step(game, 0.5, GAME_PAIRS), game);
});

test('game: spawns berries and moves them down', () => {
  let game = startGame(createGame(GAME_PAIRS), GAME_PAIRS, fixedRng([0.5]));
  for (let i = 0; i < 20; i++) game = step(game, 0.05, GAME_PAIRS, { rng: fixedRng([0.5]) });

  assert.ok(game.berries.length > 0, 'expected berries in play');
  assert.ok(game.berries.every((b) => b.y > -0.1), 'berries should have fallen');
});

test('game: always keeps a catchable correct berry in play', () => {
  let game = startGame(createGame(GAME_PAIRS), GAME_PAIRS, fixedRng([0.1]));
  // rng 0.9 makes the "spawn a correct one anyway" roll fail, so the only
  // correct berries are the guaranteed ones.
  for (let i = 0; i < 40; i++) game = step(game, 0.05, GAME_PAIRS, { rng: fixedRng([0.9]) });

  assert.ok(
    game.berries.some((b) => b.correct && !b.outcome),
    'the round must always be winnable',
  );
});

test('game: catching the right berry scores and builds the combo', () => {
  let game = startGame(createGame(GAME_PAIRS), GAME_PAIRS, fixedRng([0.5]));

  const wanted = game.goal!.vocabId;

  // Place one correct berry just above the catch line, basket underneath.
  game = {
    ...game,
    basketX: 0.5,
    berries: [
      { id: 1, pair: game.goal!, x: 0.5, y: 0.84, speed: 1, correct: true, fade: 0 },
    ],
  };
  game = step(game, 0.05, GAME_PAIRS, { rng: fixedRng([0.5]) });

  assert.equal(game.score, 10);
  assert.equal(game.combo, 1);
  assert.equal(game.lives, 3);
  assert.ok(game.events.some((e) => e.kind === 'caught'));
  assert.deepEqual(game.results, [{ vocabId: wanted, correct: true }]);
  // A new goal is set so the round keeps moving.
  assert.ok(game.events.some((e) => e.kind === 'goal'));
});

test('game: catching a wrong berry costs a life and resets the combo', () => {
  let game = startGame(createGame(GAME_PAIRS), GAME_PAIRS, fixedRng([0.5]));
  const decoy = GAME_PAIRS.find((p) => p.vocabId !== game.goal!.vocabId)!;

  game = {
    ...game,
    combo: 4,
    basketX: 0.5,
    berries: [{ id: 1, pair: decoy, x: 0.5, y: 0.84, speed: 1, correct: false, fade: 0 }],
  };
  game = step(game, 0.05, GAME_PAIRS, { rng: fixedRng([0.5]) });

  assert.equal(game.lives, 2);
  assert.equal(game.combo, 0);
  assert.equal(game.score, 0);
  assert.ok(game.events.some((e) => e.kind === 'wrong'));
});

test('game: letting a wrong berry fall is free', () => {
  let game = startGame(createGame(GAME_PAIRS), GAME_PAIRS, fixedRng([0.5]));
  const decoy = GAME_PAIRS.find((p) => p.vocabId !== game.goal!.vocabId)!;

  game = {
    ...game,
    basketX: 0.1, // nowhere near it
    berries: [{ id: 1, pair: decoy, x: 0.9, y: 0.84, speed: 1, correct: false, fade: 0 }],
  };
  game = step(game, 0.05, GAME_PAIRS, { rng: fixedRng([0.5]) });

  assert.equal(game.lives, 3, 'dodging a wrong berry must not be punished');
  assert.deepEqual(game.results, []);
});

test('game: missing the right berry breaks the combo but costs no life', () => {
  let game = startGame(createGame(GAME_PAIRS), GAME_PAIRS, fixedRng([0.5]));

  game = {
    ...game,
    combo: 3,
    basketX: 0.1,
    berries: [{ id: 1, pair: game.goal!, x: 0.9, y: 0.84, speed: 1, correct: true, fade: 0 }],
  };
  game = step(game, 0.05, GAME_PAIRS, { rng: fixedRng([0.5]) });

  assert.equal(game.lives, 3);
  assert.equal(game.combo, 0);
  assert.ok(game.events.some((e) => e.kind === 'missed'));
});

test('game: the combo multiplier is capped', () => {
  let game = startGame(createGame(GAME_PAIRS), GAME_PAIRS, fixedRng([0.5]));
  game = { ...game, combo: 40, basketX: 0.5 };
  game = {
    ...game,
    berries: [{ id: 1, pair: game.goal!, x: 0.5, y: 0.84, speed: 1, correct: true, fade: 0 }],
  };
  game = step(game, 0.05, GAME_PAIRS, { rng: fixedRng([0.5]) });

  assert.equal(game.score, 50, 'multiplier should cap at 5x');
});

test('game: ends when lives run out', () => {
  let game = startGame(createGame(GAME_PAIRS), GAME_PAIRS, fixedRng([0.5]));
  const decoy = GAME_PAIRS.find((p) => p.vocabId !== game.goal!.vocabId)!;
  game = { ...game, lives: 1, basketX: 0.5 };
  game = {
    ...game,
    berries: [{ id: 1, pair: decoy, x: 0.5, y: 0.84, speed: 1, correct: false, fade: 0 }],
  };
  game = step(game, 0.05, GAME_PAIRS, { rng: fixedRng([0.5]) });

  assert.equal(game.phase, 'over');
  assert.ok(game.events.some((e) => e.kind === 'over'));
});

test('game: ends when the clock runs out', () => {
  let game = startGame(createGame(GAME_PAIRS, { duration: 0.1 }), GAME_PAIRS, fixedRng([0.5]));
  game = { ...game, timeLeft: 0.02 };
  game = step(game, 0.05, GAME_PAIRS, { rng: fixedRng([0.5]) });
  assert.equal(game.phase, 'over');
});

test('game: a huge frame delta cannot teleport berries past the basket', () => {
  let game = startGame(createGame(GAME_PAIRS), GAME_PAIRS, fixedRng([0.5]));
  game = {
    ...game,
    basketX: 0.5,
    berries: [{ id: 1, pair: game.goal!, x: 0.5, y: 0.1, speed: 1, correct: true, fade: 0 }],
  };
  // Simulates returning to a backgrounded tab after 10 seconds.
  game = step(game, 10, GAME_PAIRS, { rng: fixedRng([0.5]) });

  assert.ok(game.berries[0].y < 0.2, 'delta should be clamped');
  assert.equal(game.score, 0);
});

test('game: the basket stays on the field', () => {
  const game = createGame(GAME_PAIRS);
  assert.ok(moveBasket(game, -5).basketX >= 0);
  assert.ok(moveBasket(game, 5).basketX <= 1);
});

test('game: accuracy and XP are derived from real results', () => {
  const game = createGame(GAME_PAIRS);
  assert.equal(accuracyOf(game), 0, 'no results yet');

  const played = {
    ...game,
    score: 240,
    bestCombo: 6,
    results: [
      { vocabId: 'a', correct: true },
      { vocabId: 'b', correct: true },
      { vocabId: 'c', correct: false },
      { vocabId: 'd', correct: true },
    ],
  };
  assert.equal(accuracyOf(played), 0.75);
  assert.ok(xpFor(played) > 0);
  assert.ok(xpFor(played) <= 60, 'the game must not out-earn actual lessons');
});

/* ========================================================================== */
/* Conversation matching                                                       */

const REPLIES = [
  {
    patterns: ['ça va bien merci', 'ça va bien', 'je vais bien'],
    native: "I'm well",
    reply: 'Super !',
    replyNative: 'Great!',
    vocab: ['ca-va'],
  },
  {
    patterns: ['comme ci comme ça', 'bof'],
    native: 'So-so',
    reply: 'Ah bon.',
    replyNative: 'I see.',
    vocab: ['comme-ci-comme-ca'],
  },
];

test('chat: matches the model answer', () => {
  const m = matchReply('ça va bien merci', REPLIES);
  assert.ok(m);
  assert.equal(m.option.reply, 'Super !');
});

test('chat: forgives missing accents and punctuation', () => {
  // This is what speech recognition and a US keyboard actually produce.
  const m = matchReply('ca va bien, merci!', REPLIES);
  assert.ok(m, 'unaccented input must still land');
  assert.equal(m.option.reply, 'Super !');
});

test('chat: accepts a longer sentence containing the answer', () => {
  const m = matchReply('oui ça va bien merci et toi', REPLIES);
  assert.ok(m, 'extra words around the answer must not break it');
  assert.equal(m.option.reply, 'Super !');
});

test('chat: tells two different replies apart', () => {
  assert.equal(matchReply('comme ci comme ça', REPLIES)?.option.reply, 'Ah bon.');
  assert.equal(matchReply('je vais bien', REPLIES)?.option.reply, 'Super !');
});

test('chat: rejects something unrelated', () => {
  assert.equal(matchReply('je voudrais un croissant', REPLIES), null);
  assert.equal(matchReply('', REPLIES), null);
});

test('chat: a filler-only pattern does not match everything', () => {
  // "bof" is all filler-ish; it must not swallow unrelated sentences.
  const m = matchReply('je vais au marché demain', REPLIES);
  assert.equal(m, null, 'filler patterns must not match arbitrary input');
});

test('chat: keywords ignore grammatical filler and common verbs', () => {
  assert.deepEqual(keywords("je m'appelle Dan"), ["m'appelle", 'dan']);
  assert.deepEqual(keywords('ça va'), [], 'all filler');
  assert.deepEqual(keywords('je vais bien'), [], 'aller forms are too common to identify anything');
  assert.deepEqual(keywords('je vais au marché'), ['marche']);
});

/* -------------------------------------------------------------------------
   The same matcher has to serve German, whose filler words are different but
   just as common. Without them, "ich bin" would count as identifying content
   and every self-introduction would score against every other one.
   ------------------------------------------------------------------------- */

const DE_REPLIES = [
  {
    patterns: ['mir geht es gut', 'gut danke', 'es geht mir gut'],
    native: "I'm well",
    reply: 'Das freut mich!',
    replyNative: 'Glad to hear it!',
    vocab: ['de-gut'],
  },
  {
    patterns: ['ich hätte gern einen Kaffee', 'einen Kaffee bitte'],
    native: "I'd like a coffee",
    reply: 'Kommt sofort.',
    replyNative: 'Coming right up.',
    vocab: ['de-kaffee'],
  },
];

test('chat (de): matches the model answer', () => {
  assert.equal(matchReply('mir geht es gut', DE_REPLIES)?.option.reply, 'Das freut mich!');
});

test('chat (de): forgives missing umlauts and ß', () => {
  // A US keyboard produces exactly this.
  const m = matchReply('ich hatte gern einen Kaffee', DE_REPLIES);
  assert.ok(m, 'unumlauted input must still land');
  assert.equal(m.option.reply, 'Kommt sofort.');
});

test('chat (de): tells two different replies apart', () => {
  assert.equal(matchReply('einen Kaffee bitte', DE_REPLIES)?.option.reply, 'Kommt sofort.');
  assert.equal(matchReply('gut danke', DE_REPLIES)?.option.reply, 'Das freut mich!');
});

test('chat (de): rejects something unrelated', () => {
  assert.equal(matchReply('ich wohne in Berlin', DE_REPLIES), null);
});

test('chat (de): keywords ignore German grammatical filler', () => {
  assert.deepEqual(keywords('ich bin müde'), ['mude']);
  assert.deepEqual(keywords('mir geht es gut'), [], 'all filler');
  assert.deepEqual(keywords('ich habe einen Hund'), ['hund']);
  assert.deepEqual(keywords('wie geht es dir'), [], 'the stock greeting identifies nothing on its own');
});

test('chat: an answer with extra detail still lands', () => {
  const named = [
    { patterns: ["je m'appelle"], native: 'My name is', reply: 'Enchanté !', replyNative: 'Nice to meet you!' },
  ];
  assert.ok(matchReply("je m'appelle Daniel", named), 'adding your actual name must not break it');
});

/* ========================================================================== */
/* Conversation engine                                                         */

const CONVO = frConversations[0];

test('convo: opens with their first line and waits', () => {
  const s = startConversation(CONVO);
  assert.equal(s.turns.length, 1);
  assert.equal(s.turns[0].from, 'them');
  assert.equal(s.phase, 'awaiting');
});

test('convo: a good answer gets a reply and moves to the next beat', () => {
  const start = startConversation(CONVO);
  const next = respond(start, CONVO, 'ça va bien merci');

  assert.equal(next.beatIndex, 1);
  assert.equal(next.landed, 1);
  assert.equal(next.asked, 1);

  const mine = next.turns.find((t) => t.from === 'me');
  assert.equal(mine?.status, 'good');
  // their reply, then the next question
  assert.ok(next.turns.filter((t) => t.from === 'them').length >= 3);
});

test('convo: a miss nudges and stays on the same beat', () => {
  const start = startConversation(CONVO);
  const next = respond(start, CONVO, 'banana pancakes');

  assert.equal(next.beatIndex, 0, 'should not advance');
  assert.equal(next.attempts, 1);
  assert.equal(next.landed, 0);
  assert.equal(next.turns.find((t) => t.from === 'me')?.status, 'missed');
});

test('convo: two misses show the answer and move on anyway', () => {
  let s = startConversation(CONVO);
  s = respond(s, CONVO, 'banana pancakes');
  s = respond(s, CONVO, 'more nonsense');

  assert.equal(s.beatIndex, 1, 'the conversation must never get stuck');
  assert.equal(s.attempts, 0, 'attempts reset on the new beat');
  assert.equal(s.landed, 0);
  assert.equal(s.asked, 1);
});

test('convo: skipping moves on and models the answer', () => {
  const s = skipBeat(startConversation(CONVO), CONVO);
  assert.equal(s.beatIndex, 1);
  assert.ok(s.turns.some((t) => t.text.includes(CONVO.beats[0].accept[0].patterns[0])));
});

test('convo: playing it through reaches the farewell', () => {
  let s = startConversation(CONVO);
  for (const beat of CONVO.beats) {
    s = respond(s, CONVO, beat.accept[0].patterns[0]);
  }

  assert.equal(s.phase, 'done');
  assert.equal(s.landed, CONVO.beats.length);
  assert.equal(accuracyOfConvo(s), 1);
  assert.equal(s.turns[s.turns.length - 1].text, CONVO.farewell);
});

test('convo: credits the vocabulary the learner produced', () => {
  const start = startConversation(CONVO);
  const next = respond(start, CONVO, 'ça va bien merci');
  assert.ok(next.vocabUsed.includes('ca-va'), 'should credit words used in a real sentence');
});

test('convo: ignores empty input and anything after it ends', () => {
  const start = startConversation(CONVO);
  assert.deepEqual(respond(start, CONVO, '   '), start);

  let s = start;
  for (const beat of CONVO.beats) s = respond(s, CONVO, beat.accept[0].patterns[0]);
  assert.deepEqual(respond(s, CONVO, 'bonjour'), s, 'a finished conversation is inert');
});

test('convo: every conversation is playable start to finish', () => {
  for (const c of allConversations) {
    let s = startConversation(c);
    for (const beat of c.beats) s = respond(s, c, beat.accept[0].patterns[0]);

    assert.equal(s.phase, 'done', `${c.id} did not finish`);
    assert.equal(s.landed, c.beats.length, `${c.id}: a model answer failed to match its own beat`);
  }
});

test('convo: content is well formed and gated on real vocabulary', () => {
  const vocabIds = new Set(COURSES.flatMap((c) => c.vocab).map((v) => v.id));
  const seen = new Set<string>();

  for (const c of allConversations) {
    assert.ok(!seen.has(c.id), `duplicate conversation id ${c.id}`);
    seen.add(c.id);
    assert.ok(c.beats.length >= 3, `${c.id} is too short`);

    for (const v of c.requires) {
      assert.ok(vocabIds.has(v), `${c.id} requires unknown vocab "${v}"`);
    }

    for (const beat of c.beats) {
      assert.ok(beat.accept.length >= 1, `${c.id}/${beat.id} has no accepted replies`);
      assert.ok(beat.nudge.length > 0, `${c.id}/${beat.id} has no nudge`);

      for (const option of beat.accept) {
        assert.ok(option.patterns.length >= 1, `${c.id}/${beat.id} option has no patterns`);
        assert.ok(option.reply.length > 0, `${c.id}/${beat.id} option has no reply`);
        for (const v of option.vocab ?? []) {
          assert.ok(vocabIds.has(v), `${c.id}/${beat.id} references unknown vocab "${v}"`);
        }
      }
    }
  }
});

test('convo: gating hides conversations whose words you have not met', () => {
  assert.deepEqual(availableConversations(new Set(), 'fr'), [], 'a new learner sees none');

  const first = frConversations[0];
  const open = availableConversations(new Set(first.requires), 'fr');
  assert.ok(open.some((c) => c.id === first.id));
  assert.equal(readiness(first, new Set(first.requires)), 1);
  assert.ok(readiness(first, new Set()) < 1);
});

test('convo: every course has its own cast', () => {
  for (const course of COURSES) {
    const list = conversationsFor(course.id);
    assert.ok(list.length >= 3, `${course.id} has only ${list.length} conversation(s)`);

    // A conversation must only require vocabulary from its own course.
    const own = new Set(course.vocab.map((v) => v.id));
    for (const c of list) {
      for (const v of c.requires) {
        assert.ok(own.has(v), `${c.id} requires "${v}", which is not in ${course.id}`);
      }
    }
  }
});

/* ========================================================================== */
test('practice: returns null when nothing has been studied', () => {
  const plan = buildPracticeSession(COURSES[0], {}, new Set());
  assert.equal(plan, null);
});

test('practice: builds a session from completed lessons only', () => {
  const now = Date.now();
  const fr = COURSES[0];
  const firstLesson = fr.units[0].lessons[0];

  // Study every word in lesson 1, all overdue.
  const cards: Record<string, ReturnType<typeof newCard>> = {};
  for (const ex of firstLesson.exercises) {
    for (const v of ex.vocab ?? []) {
      cards[v] = { ...newCard(v, now), total: 3, correct: 1, dueAt: now - 86_400_000, lastSeenAt: now - 2 * 86_400_000 };
    }
  }

  const plan = buildPracticeSession(fr, cards, new Set([firstLesson.id]), now);
  assert.ok(plan, 'expected a practice plan');
  assert.ok(plan.lesson.exercises.length > 0);
  assert.ok(plan.dueCount > 0);

  // Nothing from a lesson the learner has not completed.
  const allowed = new Set(firstLesson.exercises.map((e) => e.id));
  for (const ex of plan.lesson.exercises) {
    assert.ok(allowed.has(ex.id), `${ex.id} came from an uncompleted lesson`);
  }
  // Dialogues are too long for a quick drill.
  assert.ok(plan.lesson.exercises.every((e) => e.type !== 'dialogue'));
});
