import type { Course } from '../../types';
import { unit1 } from './unit1-greetings';
import { unit2 } from './unit2-numbers';
import { unit3 } from './unit3-verbs';
import { frVocab } from './vocab';
import { frFunctionWords } from './functionWords';

/**
 * The French course.
 *
 * v1 ships Units 1–3 as a complete, polished vertical slice. `upcoming` lists
 * the authored-but-not-yet-written units so the path screen can show the road
 * ahead honestly instead of pretending the course ends at Unit 3.
 */
export const frenchCourse: Course = {
  id: 'fr',
  code: 'fr-FR',
  name: 'French',
  nativeName: 'Français',
  flag: '🇫🇷',
  blurb: 'Start with the phrases you would actually use on day one in Paris.',
  accents: ['à', 'â', 'ç', 'é', 'è', 'ê', 'ë', 'î', 'ï', 'ô', 'ù', 'û', 'œ'],
  praise: ['Bravo !', 'Parfait !'],
  units: [unit1, unit2, unit3],
  vocab: frVocab,
  functionWords: frFunctionWords,
  upcoming: [
    { title: 'Family & People', icon: '👨‍👩‍👧' },
    { title: 'Food & Ordering', icon: '🍽️' },
    { title: 'Time, Days & Dates', icon: '🕰️' },
    { title: 'Directions & Getting Around', icon: '🧭' },
    { title: 'Adjectives & Descriptions', icon: '🎨' },
    { title: 'Past Tense Basics', icon: '⏪' },
    { title: 'Everyday Survival Phrases', icon: '🧳' },
  ],
};
