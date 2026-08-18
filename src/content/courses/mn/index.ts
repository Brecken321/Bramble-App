import type { Course, GlossEntry, Lesson, Unit, VocabEntry } from '../../types';
import { mnVocab, U1, U2, U3, U4, U5 } from './lexicon';
import { buildMenariLesson, menariNodes, type LessonSpec, type Line } from './build';
import { mnUnit1, mnUnit1Review } from './unit1';
import { mnUnit2, mnUnit2Review } from './unit2';
import { mnUnit3, mnUnit3Review } from './unit3';
import { mnUnit4, mnUnit4Review } from './unit4';
import { mnUnit5, mnUnit5Review } from './unit5';
import { DERIVATIONS, GRAMMAR_RULES } from './language';

/* ============================================================================
   MENARI — the course
   ----------------------------------------------------------------------------
   A constructed language, designed for this app. See `language.ts` for the
   sound system and the ten grammar rules.

   Three things here are unlike the French and German courses:

   1. The lessons are GENERATED. Each is authored as words + sentences + one
      scene, and `build.ts` expands that into 26 exercises. Menari's grammar has
      no exceptions, so a generated distractor is wrong in exactly the way that
      teaches something — which is not true of a natural language.

   2. Each unit carries FOUR game nodes rather than one, each drilling a
      different skill. Thirteen nodes per unit instead of ten.

   3. The voice is BORROWED. No browser ships a Menari voice, so the course
      speaks with a Spanish one — which works because the alphabet was chosen so
      that a Spanish engine reads every Menari word correctly. See `voiceProxy`.
   ========================================================================== */

const lexiconById = new Map(mnVocab.map((v) => [v.id, v]));

/* ----------------------------------------------------------------------------
   Which unit teaches which word is derived from the lesson specs, not declared
   twice. A word is taught by whichever lesson lists it; everything else is
   dictionary-only. Moving a word between units is therefore a one-line change
   in one file, and the two facts cannot drift apart.
   -------------------------------------------------------------------------- */

const SPECS: [string, LessonSpec[]][] = [
  [U1, mnUnit1],
  [U2, mnUnit2],
  [U3, mnUnit3],
  [U4, mnUnit4],
  [U5, mnUnit5],
];

const taughtBy = new Map<string, string>();
for (const [unitId, specs] of SPECS) {
  for (const spec of specs) {
    for (const id of spec.words) {
      if (!taughtBy.has(id)) taughtBy.set(id, unitId);
    }
  }
}

/** Words a unit teaches, stamped with the unit that got there first. */
const mnTaught: VocabEntry[] = mnVocab
  .filter((v) => taughtBy.has(v.id))
  .map((v) => ({ ...v, unitId: taughtBy.get(v.id)! }));

/** Real Menari no lesson has reached — the greyed-out half of the dictionary. */
const mnExtra: VocabEntry[] = mnVocab
  .filter((v) => !taughtBy.has(v.id))
  .map((v) => ({ ...v, unitId: '' }));

function buildUnit(
  id: string,
  index: number,
  title: string,
  nativeTitle: string,
  description: string,
  icon: string,
  color: string,
  specs: LessonSpec[],
  reviewLines: Line[],
): Unit {
  const lessons: Lesson[] = specs.map((spec) => buildMenariLesson(spec, lexiconById, mnTaught));
  const unitWords = mnTaught.filter((v) => v.unitId === id);

  return {
    id,
    index,
    title: `${nativeTitle} · ${title}`,
    description,
    icon,
    color,
    lessons: [...lessons, ...menariNodes(id, index, unitWords, mnTaught, reviewLines)],
  };
}

const unit1 = buildUnit(
  U1,
  1,
  'Hello and Who You Are',
  'Telu!',
  'Greet people, say your name, and talk about your family.',
  '👋',
  '#ffb84d',
  mnUnit1,
  mnUnit1Review,
);

const unit2 = buildUnit(
  U2,
  2,
  'Counting and Describing',
  'Misa?',
  'Numbers, the things around you, and the words that describe them.',
  '🔢',
  '#5ac8fa',
  mnUnit2,
  mnUnit2Review,
);

const unit3 = buildUnit(
  U3,
  3,
  'Doing Things',
  'Reni tapa',
  'Everyday verbs, the places built from them, food, directions and time.',
  '⚙️',
  '#a78bfa',
  mnUnit3,
  mnUnit3Review,
);

const unit4 = buildUnit(
  U4,
  4,
  'Feelings and Opinions',
  'Mis tal nurma?',
  'Say how you feel, say what you think, and argue properly.',
  '💭',
  '#f472b6',
  mnUnit4,
  mnUnit4Review,
);

const unit5 = buildUnit(
  U5,
  5,
  'Doing Things Together',
  'Lem lipa!',
  'Plans, permission, games, chores and screens.',
  '🎲',
  '#34d399',
  mnUnit5,
  mnUnit5Review,
);

/* -------------------------------------------------------------------------- */

/**
 * The tap-a-word glossary.
 *
 * The French and German courses hand-write this list, because their inflected
 * forms are irregular and a human has to say what "hätte" is. Menari has one
 * plural rule and one possessive rule, so the whole glossary — including every
 * plural of every noun — is computed from the lexicon. Nothing can drift out of
 * sync with the words themselves.
 */
function buildGlossary(): GlossEntry[] {
  const out: GlossEntry[] = [];
  const seen = new Set<string>();

  const add = (word: string, gloss: string, note?: string) => {
    const key = word.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    out.push({ word: key, gloss, note });
  };

  for (const v of mnVocab) {
    add(v.target, v.native, v.note);

    // A word ending in a vowel drops it before any ending: sela → seli.
    const stem = /[aeiou]$/.test(v.target) ? v.target.slice(0, -1) : v.target;

    // Plurals.
    if (v.pos === 'noun' || v.pos === 'pronoun') {
      add(`${stem}i`, `${v.native} (more than one)`, 'The plural ending -i.');
    }

    // Comparatives. Every adjective has them, so generating them here means a
    // learner can tap "toranesa" without anyone having written it down.
    if (v.pos === 'adj') {
      add(`${stem}esa`, `more ${v.native}`, `${v.target} + -esa, the "more" ending.`);
      add(`${stem}osa`, `most ${v.native}`, `${v.target} + -osa, the "most" ending.`);
    }
  }

  // Words used in dialogue that no unit formally teaches.
  add('tel', 'then', 'Links one step to the next.');
  add('menari', 'Menari', 'The language itself: mena (to share) + -ri.');

  // Names. They are not Menari words, but they appear in scenes, and a learner
  // tapping one should get an answer rather than nothing.
  add('pim', 'Pim', 'The hedgehog. A samek.');
  add('lena', 'Lena', 'A name.');
  add('dan', 'Dan', 'A name.');
  add('mira', 'Mira', 'A name.');

  return out;
}

/* -------------------------------------------------------------------------- */

export const menariCourse: Course = {
  id: 'mn',
  // Not a real BCP-47 tag for Menari — there isn't one. This is the voice the
  // course borrows; see voiceProxy below for why it is Spanish.
  code: 'es-ES',
  name: 'Menari',
  nativeName: 'Menari',
  flag: '🌿',
  blurb: 'A language invented for this app. Ten rules, short words, and nothing you can guess.',
  voiceProxy: {
    language: 'Spanish',
    why:
      'Menari has no speakers, so no browser ships a voice for it. Its alphabet was chosen so that a Spanish voice reads every Menari word correctly — that is why the language has no c, h, j, q, v, w, x or z.',
  },
  // Nothing to add above the keyboard: Menari uses plain English letters, which
  // is the point of the eighteen-letter alphabet.
  accents: [],
  praise: ['Chal bora!', 'Nek!'],
  reference: { rules: GRAMMAR_RULES, affixes: DERIVATIONS },
  units: [unit1, unit2, unit3, unit4, unit5],
  vocab: mnTaught,
  extraWords: mnExtra,
  functionWords: buildGlossary(),
  upcoming: [
    { title: 'The Body & Health', icon: '🫀' },
    { title: 'School & Learning', icon: '🎒' },
    { title: 'Travel & Distance', icon: '🧳' },
    { title: 'Making & Fixing', icon: '🔨' },
    { title: 'Seasons & The Year', icon: '🍂' },
  ],
};

/** Everything in the language, taught or not — the dictionary screen's source. */
export const menariLexicon: VocabEntry[] = mnVocab;
