import type { Course } from '../../types';
import { deUnit1 } from './unit1';
import { deUnit2 } from './unit2';
import { deUnit3 } from './unit3';
import { deVocab } from './vocab';
import { deFunctionWords } from './functionWords';

/**
 * The German course.
 *
 * Same shape as French: three units, each seven teaching lessons plus a game, a
 * review and a unit test. Nothing about the engine changes to support it — this
 * file and its folder are the whole language.
 */
export const germanCourse: Course = {
  id: 'de',
  code: 'de-DE',
  name: 'German',
  nativeName: 'Deutsch',
  flag: '🇩🇪',
  blurb: 'Start with the phrases you would actually use on day one in Berlin.',
  accents: ['ä', 'ö', 'ü', 'ß', 'Ä', 'Ö', 'Ü'],
  praise: ['Klasse!', 'Genau!'],
  units: [deUnit1, deUnit2, deUnit3],
  vocab: deVocab,
  functionWords: deFunctionWords,
  upcoming: [
    { title: 'Family & People', icon: '👨‍👩‍👧' },
    { title: 'Food & Ordering', icon: '🍽️' },
    { title: 'Cases: der, den, dem', icon: '🧩' },
    { title: 'Separable Verbs', icon: '✂️' },
    { title: 'Adjectives & Descriptions', icon: '🎨' },
    { title: 'Past Tense Basics', icon: '⏪' },
    { title: 'Everyday Survival Phrases', icon: '🧳' },
  ],
};
