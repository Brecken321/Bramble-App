import type { VocabEntry } from '../../types';

/* ============================================================================
   THE MENARI LEXICON
   ----------------------------------------------------------------------------
   Every word in the language lives here — the ones the course teaches and the
   ones it doesn't yet. The dictionary screen reads this whole file, which is
   what makes "look through all of the words we've learned and haven't" work.

   Rules this file has to keep:
     • Only the letters a b ch d e f g i k l m n o p r s t u y.
     • One or two syllables. Three only for transparent compounds.
     • No word may be guessable from English, French or Spanish. A test in
       tests/logic.test.ts checks every entry against a cognate list, so
       "kasa" or "luna" would fail the build rather than quietly ship.
     • A word means exactly one thing, everywhere.

   `unitId` empty means the course does not teach it yet: it shows in the
   dictionary greyed out, as something still to come. Those words are real
   Menari and can be used freely — they just aren't drilled.
   ========================================================================== */

export const U1 = 'mn-u1';
export const U2 = 'mn-u2';
export const U3 = 'mn-u3';
export const U4 = 'mn-u4';
export const U5 = 'mn-u5';

/** Not taught by any unit yet — dictionary only. */
const X = '';

export const mnVocab: VocabEntry[] = [
  /* ======================================================================
     UNIT 1 — Telu! Greetings, people, family, and being
     ==================================================================== */

  /* --- greetings and courtesy --- */
  { id: 'mn-telu', target: 'telu', native: 'hello', pos: 'phrase', unitId: U1, note: 'Any time of day, anyone. Menari has no formal/informal split.' },
  { id: 'mn-telfa', target: 'telfa', native: 'goodbye', pos: 'phrase', unitId: U1, note: 'telu + fa — literally "not-hello". The negative particle fa turns up everywhere.' },
  { id: 'mn-pendi', target: 'pendi', native: 'thank you', pos: 'phrase', unitId: U1 },
  { id: 'mn-prel', target: 'prel', native: 'please', pos: 'phrase', unitId: U1 },
  { id: 'mn-nemor', target: 'nemor', native: 'sorry', pos: 'phrase', unitId: U1 },
  { id: 'mn-belka', target: 'belka', native: 'welcome', pos: 'phrase', unitId: U1 },
  { id: 'mn-nek', target: 'nek', native: 'yes', pos: 'adv', unitId: U1 },
  { id: 'mn-fal', target: 'fal', native: 'no', pos: 'adv', unitId: U1, note: 'The answer "no". To say "not" inside a sentence, use fa.' },

  /* --- pronouns --- */
  { id: 'mn-ren', target: 'ren', native: 'I', pos: 'pronoun', unitId: U1 },
  { id: 'mn-tal', target: 'tal', native: 'you', pos: 'pronoun', unitId: U1, note: 'One word for one person. For a group, tali.' },
  { id: 'mn-kim', target: 'kim', native: 'he / she / it', pos: 'pronoun', unitId: U1, note: 'Menari has one third-person word and does not mark gender.' },
  { id: 'mn-reni', target: 'reni', native: 'we', pos: 'pronoun', unitId: U1, note: 'ren + the plural -i. The pronouns pluralise like any other word.' },
  { id: 'mn-tali', target: 'tali', native: 'you (plural)', pos: 'pronoun', unitId: U1 },
  { id: 'mn-kimi', target: 'kimi', native: 'they', pos: 'pronoun', unitId: U1 },
  { id: 'mn-rena', target: 'rena', native: 'my', pos: 'pronoun', unitId: U1, note: 'ren + the possessive -a.' },
  { id: 'mn-tala', target: 'tala', native: 'your', pos: 'pronoun', unitId: U1 },
  { id: 'mn-kima', target: 'kima', native: 'his / her / its', pos: 'pronoun', unitId: U1 },

  /* --- people and family --- */
  { id: 'mn-sela', target: 'sela', native: 'person', pos: 'noun', unitId: U1 },
  { id: 'mn-tuko', target: 'tuko', native: 'man', pos: 'noun', unitId: U1 },
  { id: 'mn-nesa', target: 'nesa', native: 'woman', pos: 'noun', unitId: U1 },
  { id: 'mn-miku', target: 'miku', native: 'child', pos: 'noun', unitId: U1 },
  { id: 'mn-drun', target: 'drun', native: 'friend', pos: 'noun', unitId: U1 },
  { id: 'mn-len', target: 'len', native: 'sibling', pos: 'noun', unitId: U1, note: 'The root behind lenka and lendo. Useful when the gender does not matter.' },
  { id: 'mn-lenka', target: 'lenka', native: 'sister', pos: 'noun', unitId: U1 },
  { id: 'mn-lendo', target: 'lendo', native: 'brother', pos: 'noun', unitId: U1 },
  { id: 'mn-ordu', target: 'ordu', native: 'mother', pos: 'noun', unitId: U1 },
  { id: 'mn-eslo', target: 'eslo', native: 'father', pos: 'noun', unitId: U1 },
  { id: 'mn-kirel', target: 'kirel', native: 'family', pos: 'noun', unitId: U1 },
  { id: 'mn-tepa', target: 'tepa', native: 'name', pos: 'noun', unitId: U1 },

  /* --- the first verbs --- */
  { id: 'mn-ika', target: 'ika', native: 'to be', pos: 'verb', unitId: U1, note: 'Never changes. Ren ika, tal ika, kimi ika.' },
  { id: 'mn-balo', target: 'balo', native: 'to have', pos: 'verb', unitId: U1 },
  { id: 'mn-gimo', target: 'gimo', native: 'to know', pos: 'verb', unitId: U1 },
  { id: 'mn-lera', target: 'lera', native: 'to speak', pos: 'verb', unitId: U1 },
  { id: 'mn-noli', target: 'noli', native: 'to like / to love', pos: 'verb', unitId: U1 },
  { id: 'mn-malu', target: 'malu', native: 'to see', pos: 'verb', unitId: U1 },
  { id: 'mn-soki', target: 'soki', native: 'to hear', pos: 'verb', unitId: U1 },
  { id: 'mn-mepa', target: 'mepa', native: 'to learn', pos: 'verb', unitId: U1 },

  /* --- the grammar words --- */
  { id: 'mn-ra', target: 'ra', native: '(past)', pos: 'adv', unitId: U1, note: 'Goes before the verb: Ren ra lera — I spoke.' },
  { id: 'mn-mo', target: 'mo', native: '(future)', pos: 'adv', unitId: U1, note: 'Goes before the verb: Ren mo lera — I will speak.' },
  { id: 'mn-fa', target: 'fa', native: 'not', pos: 'adv', unitId: U1, note: 'Goes before the verb: Ren fa gimo — I do not know.' },
  { id: 'mn-ta', target: 'ta', native: '(question)', pos: 'question', unitId: U1, note: 'Starts a yes/no question: Ta tal gimo? — Do you know?' },
  { id: 'mn-os', target: 'os', native: 'and', pos: 'prep', unitId: U1 },
  { id: 'mn-nu', target: 'nu', native: 'or', pos: 'prep', unitId: U1 },
  { id: 'mn-dral', target: 'dral', native: 'but', pos: 'prep', unitId: U1 },
  { id: 'mn-mel', target: 'mel', native: 'with', pos: 'prep', unitId: U1 },
  { id: 'mn-chal', target: 'chal', native: 'very', pos: 'adv', unitId: U1 },
  { id: 'mn-kel', target: 'kel', native: 'also', pos: 'adv', unitId: U1 },

  /* --- question words: they all start with mi- --- */
  { id: 'mn-mip', target: 'mip', native: 'what', pos: 'question', unitId: U1, note: 'Every question word starts with mi-. Learn one, recognise all seven.' },
  { id: 'mn-mir', target: 'mir', native: 'who', pos: 'question', unitId: U1 },
  { id: 'mn-mid', target: 'mid', native: 'where', pos: 'question', unitId: U1 },
  { id: 'mn-mit', target: 'mit', native: 'when', pos: 'question', unitId: U1 },
  { id: 'mn-mik', target: 'mik', native: 'why', pos: 'question', unitId: U1 },
  { id: 'mn-mis', target: 'mis', native: 'how', pos: 'question', unitId: U1 },

  /* --- first adjectives --- */
  { id: 'mn-bora', target: 'bora', native: 'good', pos: 'adj', unitId: U1 },
  { id: 'mn-nabora', target: 'nabora', native: 'bad', pos: 'adj', unitId: U1, note: 'na- + bora. The prefix na- flips any word to its opposite.' },
  { id: 'mn-toran', target: 'toran', native: 'big', pos: 'adj', unitId: U1 },
  { id: 'mn-nedo', target: 'nedo', native: 'small', pos: 'adj', unitId: U1 },
  { id: 'mn-sunta', target: 'sunta', native: 'happy', pos: 'adj', unitId: U1 },
  { id: 'mn-nasunta', target: 'nasunta', native: 'sad', pos: 'adj', unitId: U1 },
  { id: 'mn-selma', target: 'selma', native: 'beautiful', pos: 'adj', unitId: U1 },
  { id: 'mn-dif', target: 'dif', native: 'here', pos: 'adv', unitId: U1 },
  { id: 'mn-dof', target: 'dof', native: 'there', pos: 'adv', unitId: U1 },

  /* ======================================================================
     UNIT 2 — Misa? Numbers, things, colours and describing
     ==================================================================== */

  /* --- numbers --- */
  { id: 'mn-lek', target: 'lek', native: 'one', pos: 'number', unitId: U2 },
  { id: 'mn-tam', target: 'tam', native: 'two', pos: 'number', unitId: U2 },
  { id: 'mn-ker', target: 'ker', native: 'three', pos: 'number', unitId: U2 },
  { id: 'mn-nolt', target: 'nolt', native: 'four', pos: 'number', unitId: U2 },
  { id: 'mn-lut', target: 'lut', native: 'five', pos: 'number', unitId: U2 },
  { id: 'mn-gol', target: 'gol', native: 'six', pos: 'number', unitId: U2 },
  { id: 'mn-nep', target: 'nep', native: 'seven', pos: 'number', unitId: U2 },
  { id: 'mn-rud', target: 'rud', native: 'eight', pos: 'number', unitId: U2 },
  { id: 'mn-bem', target: 'bem', native: 'nine', pos: 'number', unitId: U2 },
  { id: 'mn-tos', target: 'tos', native: 'ten', pos: 'number', unitId: U2 },
  { id: 'mn-seng', target: 'seng', native: 'hundred', pos: 'number', unitId: U2 },
  { id: 'mn-misa', target: 'misa', native: 'how many', pos: 'question', unitId: U2, note: 'mis (how) + -a. Another mi- question word.' },

  /* --- things around you --- */
  { id: 'mn-gilba', target: 'gilba', native: 'house', pos: 'noun', unitId: U2 },
  { id: 'mn-lodam', target: 'lodam', native: 'room', pos: 'noun', unitId: U2 },
  { id: 'mn-sekna', target: 'sekna', native: 'door', pos: 'noun', unitId: U2 },
  { id: 'mn-faska', target: 'faska', native: 'window', pos: 'noun', unitId: U2 },
  { id: 'mn-drupa', target: 'drupa', native: 'table', pos: 'noun', unitId: U2 },
  { id: 'mn-gemla', target: 'gemla', native: 'chair', pos: 'noun', unitId: U2 },
  { id: 'mn-seral', target: 'seral', native: 'book', pos: 'noun', unitId: U2, note: 'seri (to read) + -al, the thing. A book is a read-thing.' },
  { id: 'mn-pelku', target: 'pelku', native: 'money', pos: 'noun', unitId: U2 },
  { id: 'mn-tulan', target: 'tulan', native: 'water', pos: 'noun', unitId: U2 },
  { id: 'mn-kopal', target: 'kopal', native: 'food', pos: 'noun', unitId: U2, note: 'kopa (to eat) + -al. Food is an eat-thing.' },

  /* --- living things --- */
  { id: 'mn-nokra', target: 'nokra', native: 'animal', pos: 'noun', unitId: U2 },
  { id: 'mn-burek', target: 'burek', native: 'dog', pos: 'noun', unitId: U2 },
  { id: 'mn-nimla', target: 'nimla', native: 'cat', pos: 'noun', unitId: U2 },
  { id: 'mn-tirel', target: 'tirel', native: 'bird', pos: 'noun', unitId: U2 },
  { id: 'mn-skelu', target: 'skelu', native: 'fish', pos: 'noun', unitId: U2 },
  { id: 'mn-pindu', target: 'pindu', native: 'tree', pos: 'noun', unitId: U2 },
  { id: 'mn-tenki', target: 'tenki', native: 'flower', pos: 'noun', unitId: U2 },

  /* --- colours --- */
  { id: 'mn-gadin', target: 'gadin', native: 'red', pos: 'adj', unitId: U2 },
  { id: 'mn-nelfi', target: 'nelfi', native: 'blue', pos: 'adj', unitId: U2 },
  { id: 'mn-pormu', target: 'pormu', native: 'green', pos: 'adj', unitId: U2 },
  { id: 'mn-tesku', target: 'tesku', native: 'yellow', pos: 'adj', unitId: U2 },
  { id: 'mn-korim', target: 'korim', native: 'black', pos: 'adj', unitId: U2 },
  { id: 'mn-sedal', target: 'sedal', native: 'white', pos: 'adj', unitId: U2 },

  /* --- describing --- */
  { id: 'mn-tegra', target: 'tegra', native: 'new', pos: 'adj', unitId: U2 },
  { id: 'mn-prusa', target: 'prusa', native: 'old', pos: 'adj', unitId: U2 },
  { id: 'mn-fenda', target: 'fenda', native: 'hot', pos: 'adj', unitId: U2 },
  { id: 'mn-lomka', target: 'lomka', native: 'cold', pos: 'adj', unitId: U2 },
  { id: 'mn-bilta', target: 'bilta', native: 'fast', pos: 'adj', unitId: U2 },
  { id: 'mn-nabilta', target: 'nabilta', native: 'slow', pos: 'adj', unitId: U2 },
  { id: 'mn-dunta', target: 'dunta', native: 'long', pos: 'adj', unitId: U2 },
  { id: 'mn-nadunta', target: 'nadunta', native: 'short', pos: 'adj', unitId: U2 },

  /* --- the sky --- */
  { id: 'mn-biska', target: 'biska', native: 'sun', pos: 'noun', unitId: U2 },
  { id: 'mn-nelam', target: 'nelam', native: 'moon', pos: 'noun', unitId: U2 },
  { id: 'mn-filan', target: 'filan', native: 'sky', pos: 'noun', unitId: U2 },
  { id: 'mn-sindo', target: 'sindo', native: 'rain', pos: 'noun', unitId: U2 },

  /* --- prepositions of place --- */
  { id: 'mn-nir', target: 'nir', native: 'in', pos: 'prep', unitId: U2 },
  { id: 'mn-lat', target: 'lat', native: 'on', pos: 'prep', unitId: U2 },
  { id: 'mn-tir', target: 'tir', native: 'at', pos: 'prep', unitId: U2 },
  { id: 'mn-tek', target: 'tek', native: 'from', pos: 'prep', unitId: U2 },
  { id: 'mn-da', target: 'da', native: 'to / for', pos: 'prep', unitId: U2 },

  /* --- more verbs --- */
  { id: 'mn-feska', target: 'feska', native: 'to want', pos: 'verb', unitId: U2 },
  { id: 'mn-morna', target: 'morna', native: 'to need', pos: 'verb', unitId: U2 },
  { id: 'mn-pilka', target: 'pilka', native: 'to buy', pos: 'verb', unitId: U2 },
  { id: 'mn-soma', target: 'soma', native: 'to give', pos: 'verb', unitId: U2 },
  { id: 'mn-rulka', target: 'rulka', native: 'to take', pos: 'verb', unitId: U2 },
  { id: 'mn-kenta', target: 'kenta', native: 'to think', pos: 'verb', unitId: U2 },

  /* ======================================================================
     UNIT 3 — Reni tapa. Doing things, places and time
     ==================================================================== */

  /* --- everyday verbs --- */
  { id: 'mn-tapa', target: 'tapa', native: 'to do / to make', pos: 'verb', unitId: U3 },
  { id: 'mn-puna', target: 'puna', native: 'to go', pos: 'verb', unitId: U3 },
  { id: 'mn-tarba', target: 'tarba', native: 'to come', pos: 'verb', unitId: U3 },
  { id: 'mn-kopa', target: 'kopa', native: 'to eat', pos: 'verb', unitId: U3 },
  { id: 'mn-bilu', target: 'bilu', native: 'to drink', pos: 'verb', unitId: U3 },
  { id: 'mn-seri', target: 'seri', native: 'to read', pos: 'verb', unitId: U3 },
  { id: 'mn-tinka', target: 'tinka', native: 'to write', pos: 'verb', unitId: U3 },
  { id: 'mn-barka', target: 'barka', native: 'to work', pos: 'verb', unitId: U3 },
  { id: 'mn-lipa', target: 'lipa', native: 'to play', pos: 'verb', unitId: U3 },
  { id: 'mn-denu', target: 'denu', native: 'to live (somewhere)', pos: 'verb', unitId: U3 },
  { id: 'mn-nusa', target: 'nusa', native: 'to sleep', pos: 'verb', unitId: U3 },
  { id: 'mn-gorna', target: 'gorna', native: 'to walk', pos: 'verb', unitId: U3 },
  { id: 'mn-chiba', target: 'chiba', native: 'to run', pos: 'verb', unitId: U3 },
  { id: 'mn-folma', target: 'folma', native: 'to help', pos: 'verb', unitId: U3 },
  { id: 'mn-bosa', target: 'bosa', native: 'to ask', pos: 'verb', unitId: U3 },
  { id: 'mn-telka', target: 'telka', native: 'to answer', pos: 'verb', unitId: U3 },
  { id: 'mn-ospa', target: 'ospa', native: 'to open', pos: 'verb', unitId: U3 },
  { id: 'mn-drema', target: 'drema', native: 'to close', pos: 'verb', unitId: U3 },

  /* --- places, most of them built with -il --- */
  { id: 'mn-kopil', target: 'kopil', native: 'restaurant', pos: 'noun', unitId: U3, note: 'kopa (eat) + -il, the place. An eat-place.' },
  { id: 'mn-pilkil', target: 'pilkil', native: 'shop', pos: 'noun', unitId: U3, note: 'pilka (buy) + -il. A buy-place.' },
  { id: 'mn-mepil', target: 'mepil', native: 'school', pos: 'noun', unitId: U3, note: 'mepa (learn) + -il. A learn-place.' },
  { id: 'mn-seril', target: 'seril', native: 'library', pos: 'noun', unitId: U3, note: 'seri (read) + -il. A read-place.' },
  { id: 'mn-barkil', target: 'barkil', native: 'workplace / office', pos: 'noun', unitId: U3 },
  { id: 'mn-nusil', target: 'nusil', native: 'bedroom', pos: 'noun', unitId: U3 },
  { id: 'mn-medol', target: 'medol', native: 'city', pos: 'noun', unitId: U3 },
  { id: 'mn-randa', target: 'randa', native: 'street', pos: 'noun', unitId: U3 },
  { id: 'mn-medra', target: 'medra', native: 'market', pos: 'noun', unitId: U3 },
  { id: 'mn-lundar', target: 'lundar', native: 'park', pos: 'noun', unitId: U3 },

  /* --- the people who do things, built with -un --- */
  { id: 'mn-barkun', target: 'barkun', native: 'worker', pos: 'noun', unitId: U3, note: 'barka (work) + -un, the person who. Any verb can do this.' },
  { id: 'mn-lerun', target: 'lerun', native: 'speaker', pos: 'noun', unitId: U3 },
  { id: 'mn-mepun', target: 'mepun', native: 'student', pos: 'noun', unitId: U3 },

  /* --- time --- */
  // dem is also the ending on aldem/tordem/kildem — those are early-day,
  // mid-day and late-day, and the family is meant to be visible.
  { id: 'mn-dem', target: 'dem', native: 'day', pos: 'noun', unitId: U3 },
  { id: 'mn-kridem', target: 'kridem', native: 'today', pos: 'noun', unitId: U3, note: 'kri (now) + dem (day).' },
  { id: 'mn-kri', target: 'kri', native: 'now', pos: 'adv', unitId: U3 },
  { id: 'mn-aldem', target: 'aldem', native: 'morning', pos: 'noun', unitId: U3 },
  { id: 'mn-tordem', target: 'tordem', native: 'afternoon', pos: 'noun', unitId: U3 },
  { id: 'mn-kildem', target: 'kildem', native: 'evening', pos: 'noun', unitId: U3 },
  { id: 'mn-selun', target: 'selun', native: 'night', pos: 'noun', unitId: U3 },
  { id: 'mn-gelto', target: 'gelto', native: 'week', pos: 'noun', unitId: U3 },
  { id: 'mn-kruna', target: 'kruna', native: 'month', pos: 'noun', unitId: U3 },
  { id: 'mn-bendar', target: 'bendar', native: 'year', pos: 'noun', unitId: U3 },
  { id: 'mn-tikal', target: 'tikal', native: 'hour', pos: 'noun', unitId: U3 },
  { id: 'mn-marol', target: 'marol', native: 'time', pos: 'noun', unitId: U3 },
  { id: 'mn-sim', target: 'sim', native: 'again', pos: 'adv', unitId: U3 },

  /* --- food and drink --- */
  { id: 'mn-gorlu', target: 'gorlu', native: 'bread', pos: 'noun', unitId: U3 },
  { id: 'mn-tarnu', target: 'tarnu', native: 'milk', pos: 'noun', unitId: U3 },
  { id: 'mn-nirbu', target: 'nirbu', native: 'coffee', pos: 'noun', unitId: U3 },
  { id: 'mn-salku', target: 'salku', native: 'tea', pos: 'noun', unitId: U3 },
  { id: 'mn-pelmo', target: 'pelmo', native: 'apple', pos: 'noun', unitId: U3 },
  { id: 'mn-telbu', target: 'telbu', native: 'fruit', pos: 'noun', unitId: U3 },
  { id: 'mn-drasu', target: 'drasu', native: 'meat', pos: 'noun', unitId: U3 },
  { id: 'mn-kelma', target: 'kelma', native: 'egg', pos: 'noun', unitId: U3 },

  /* --- getting around --- */
  // A matched pair sharing the root lor-, rather than na-/da-, because na- is
  // already the prefix that means "the opposite of" and "left" is not the
  // opposite of anything.
  { id: 'mn-lorka', target: 'lorka', native: 'left', pos: 'adv', unitId: U3 },
  { id: 'mn-lorda', target: 'lorda', native: 'right', pos: 'adv', unitId: U3 },
  { id: 'mn-tonda', target: 'tonda', native: 'straight ahead', pos: 'adv', unitId: U3 },
  { id: 'mn-kelda', target: 'kelda', native: 'near', pos: 'adj', unitId: U3 },
  { id: 'mn-nakelda', target: 'nakelda', native: 'far', pos: 'adj', unitId: U3 },
  { id: 'mn-broka', target: 'broka', native: 'car', pos: 'noun', unitId: U3 },
  { id: 'mn-punil', target: 'punil', native: 'station', pos: 'noun', unitId: U3, note: 'puna (go) + -il. A go-place.' },

  /* ======================================================================
     UNITS 4 & 5 — the words two people actually use on each other
     ----------------------------------------------------------------------
     Written for siblings learning this together, which is a different word
     list from a tourist phrasebook. Nothing here is about ordering coffee.
     It is about being annoyed, taking turns, having an opinion, calling
     something unfair, and making up afterwards.
     ==================================================================== */

  /* --- how you feel --- */
  { id: 'mn-nurma', target: 'nurma', native: 'to feel', pos: 'verb', unitId: X },
  { id: 'mn-lemta', target: 'lemta', native: 'bored', pos: 'adj', unitId: X },
  { id: 'mn-driska', target: 'driska', native: 'scared', pos: 'adj', unitId: X },
  { id: 'mn-tulba', target: 'tulba', native: 'excited', pos: 'adj', unitId: X },
  { id: 'mn-kroma', target: 'kroma', native: 'worried', pos: 'adj', unitId: X },
  { id: 'mn-stapu', target: 'stapu', native: 'surprised', pos: 'adj', unitId: X },
  { id: 'mn-pemsu', target: 'pemsu', native: 'calm', pos: 'adj', unitId: X },

  /* --- saying what you think --- */
  { id: 'mn-pluska', target: 'pluska', native: 'to agree', pos: 'verb', unitId: X },
  { id: 'mn-napluska', target: 'napluska', native: 'to disagree', pos: 'verb', unitId: X },
  { id: 'mn-drefu', target: 'drefu', native: 'right / correct', pos: 'adj', unitId: X },
  { id: 'mn-nadrefu', target: 'nadrefu', native: 'wrong', pos: 'adj', unitId: X },
  { id: 'mn-prostu', target: 'prostu', native: 'maybe', pos: 'adv', unitId: X },
  { id: 'mn-felsa', target: 'felsa', native: 'of course', pos: 'adv', unitId: X },
  { id: 'mn-kental', target: 'kental', native: 'opinion', pos: 'noun', unitId: X, note: 'kenta (to think) + -al. The thing you think.' },

  /* --- comparing, and having a favourite --- */
  { id: 'mn-kra', target: 'kra', native: 'than', pos: 'prep', unitId: X },
  { id: 'mn-boresa', target: 'boresa', native: 'better', pos: 'adj', unitId: X, note: 'bora + -esa, the "more" ending.' },
  { id: 'mn-borosa', target: 'borosa', native: 'best', pos: 'adj', unitId: X, note: 'bora + -osa, the "most" ending.' },
  { id: 'mn-pramu', target: 'pramu', native: 'favourite', pos: 'adj', unitId: X },
  { id: 'mn-nomka', target: 'nomka', native: 'to prefer', pos: 'verb', unitId: X },
  { id: 'mn-gruska', target: 'gruska', native: 'to hate', pos: 'verb', unitId: X },
  { id: 'mn-nanoli', target: 'nanoli', native: 'to dislike', pos: 'verb', unitId: X, note: 'Softer than gruska — na- + noli.' },

  /* --- telling, joking, keeping secrets --- */
  { id: 'mn-raska', target: 'raska', native: 'to tell', pos: 'verb', unitId: X },
  { id: 'mn-raskal', target: 'raskal', native: 'story', pos: 'noun', unitId: X, note: 'raska (to tell) + -al.' },
  { id: 'mn-leral', target: 'leral', native: 'word', pos: 'noun', unitId: X, note: 'lera (to speak) + -al.' },
  { id: 'mn-skunda', target: 'skunda', native: 'secret', pos: 'noun', unitId: X },
  { id: 'mn-prilka', target: 'prilka', native: 'joke', pos: 'noun', unitId: X },
  { id: 'mn-felka', target: 'felka', native: 'to lie', pos: 'verb', unitId: X },
  { id: 'mn-branda', target: 'branda', native: 'to shout', pos: 'verb', unitId: X },

  /* --- the argument, and the making up --- */
  { id: 'mn-grentu', target: 'grentu', native: 'annoying', pos: 'adj', unitId: X },
  { id: 'mn-grenta', target: 'grenta', native: 'to annoy', pos: 'verb', unitId: X },
  { id: 'mn-stroma', target: 'stroma', native: 'to stop', pos: 'verb', unitId: X },
  { id: 'mn-lomsa', target: 'lomsa', native: 'to leave alone', pos: 'verb', unitId: X },
  { id: 'mn-pardu', target: 'pardu', native: 'fair', pos: 'adj', unitId: X },
  { id: 'mn-napardu', target: 'napardu', native: 'unfair', pos: 'adj', unitId: X },
  { id: 'mn-grelka', target: 'grelka', native: 'to argue', pos: 'verb', unitId: X },
  { id: 'mn-solmu', target: 'solmu', native: 'to forgive', pos: 'verb', unitId: X },

  /* --- wondering and promising --- */
  { id: 'mn-mirska', target: 'mirska', native: 'to wonder', pos: 'verb', unitId: X, note: 'Starts mi-, like every question word.' },
  { id: 'mn-prumka', target: 'prumka', native: 'to promise', pos: 'verb', unitId: X },

  /* --- let's, can, must --- */
  { id: 'mn-lem', target: 'lem', native: "let's", pos: 'adv', unitId: X, note: 'Goes at the front: Lem lipa! — Let’s play!' },
  { id: 'mn-dulka', target: 'dulka', native: 'can / to be able', pos: 'verb', unitId: X },
  { id: 'mn-stulka', target: 'stulka', native: 'must / to have to', pos: 'verb', unitId: X },
  { id: 'mn-drusa', target: 'drusa', native: 'allowed', pos: 'adj', unitId: X },
  { id: 'mn-nadrusa', target: 'nadrusa', native: 'not allowed', pos: 'adj', unitId: X },

  /* --- when, and whether you are free --- */
  { id: 'mn-brisu', target: 'brisu', native: 'soon', pos: 'adv', unitId: X },
  { id: 'mn-pastu', target: 'pastu', native: 'later', pos: 'adv', unitId: X },
  { id: 'mn-felnu', target: 'felnu', native: 'free (not busy)', pos: 'adj', unitId: X },
  { id: 'mn-nafelnu', target: 'nafelnu', native: 'busy', pos: 'adj', unitId: X },

  /* --- games --- */
  { id: 'mn-grasta', target: 'grasta', native: 'to win', pos: 'verb', unitId: X },
  { id: 'mn-nagrasta', target: 'nagrasta', native: 'to lose (a game)', pos: 'verb', unitId: X },
  { id: 'mn-tolna', target: 'tolna', native: 'a turn', pos: 'noun', unitId: X, note: 'Rena tolna! — My turn!' },
  { id: 'mn-skelma', target: 'skelma', native: 'to hide', pos: 'verb', unitId: X },
  { id: 'mn-paska', target: 'paska', native: 'to chase', pos: 'verb', unitId: X },
  { id: 'mn-brenka', target: 'brenka', native: 'to jump', pos: 'verb', unitId: X },
  { id: 'mn-gomba', target: 'gomba', native: 'ball', pos: 'noun', unitId: X },
  { id: 'mn-grepa', target: 'grepa', native: 'team', pos: 'noun', unitId: X },
  { id: 'mn-nolma', target: 'nolma', native: 'rule', pos: 'noun', unitId: X },
  { id: 'mn-fraska', target: 'fraska', native: 'to cheat', pos: 'verb', unitId: X },

  /* --- together or on your own --- */
  { id: 'mn-melki', target: 'melki', native: 'together', pos: 'adv', unitId: X, note: 'From mel (with).' },
  { id: 'mn-namelki', target: 'namelki', native: 'alone', pos: 'adv', unitId: X },

  /* --- the jobs nobody wants --- */
  { id: 'mn-sortu', target: 'sortu', native: 'to tidy', pos: 'verb', unitId: X },
  { id: 'mn-gremba', target: 'gremba', native: 'rubbish', pos: 'noun', unitId: X },
  { id: 'mn-nabriska', target: 'nabriska', native: 'to fix', pos: 'verb', unitId: X, note: 'na- + briska. To un-break something.' },

  /* --- screens, songs and messages --- */
  { id: 'mn-plikal', target: 'plikal', native: 'phone', pos: 'noun', unitId: X, note: 'plika (to send) + -al.' },
  { id: 'mn-tersa', target: 'tersa', native: 'message', pos: 'noun', unitId: X },
  { id: 'mn-krenal', target: 'krenal', native: 'song', pos: 'noun', unitId: X, note: 'krena (to sing) + -al.' },
  { id: 'mn-krendu', target: 'krendu', native: 'music', pos: 'noun', unitId: X },
  { id: 'mn-molsa', target: 'molsa', native: 'to watch', pos: 'verb', unitId: X },
  { id: 'mn-molsal', target: 'molsal', native: 'video', pos: 'noun', unitId: X, note: 'molsa (to watch) + -al.' },
  { id: 'mn-maldra', target: 'maldra', native: 'screen', pos: 'noun', unitId: X },
  { id: 'mn-lomba', target: 'lomba', native: 'picture', pos: 'noun', unitId: X },
  { id: 'mn-gilsu', target: 'gilsu', native: 'funny', pos: 'adj', unitId: X, note: 'From gilsa (to laugh).' },
  { id: 'mn-lemtu', target: 'lemtu', native: 'boring', pos: 'adj', unitId: X, note: 'From lemta (bored).' },

  /* --- outdoors --- */
  { id: 'mn-foran', target: 'foran', native: 'outside', pos: 'adv', unitId: X },
  { id: 'mn-nirdo', target: 'nirdo', native: 'inside', pos: 'adv', unitId: X, note: 'From nir (in).' },
  { id: 'mn-filsa', target: 'filsa', native: 'weather', pos: 'noun', unitId: X, note: 'From filan (sky).' },
  { id: 'mn-rolba', target: 'rolba', native: 'bike', pos: 'noun', unitId: X },

  /* ======================================================================
     NOT TAUGHT YET — real Menari, waiting in the dictionary
     ==================================================================== */

  /* ----------------------------------------------------------------------
     THE EVERYDAY GLUE
     ----------------------------------------------------------------------
     High-frequency words the first five units never needed but a real
     conversation does within about a minute: thing, something, okay, only,
     already, to understand, to mean, to bring, to hurt, a problem, an idea.

     None of these are taught by a lesson yet. They are still fully usable —
     they are in the dictionary with audio, and tapping them anywhere in the
     app works — which is the point of having a dictionary bigger than the
     syllabus.
     -------------------------------------------------------------------- */

  /* --- the most-used nouns in any language --- */
  { id: 'mn-tobra', target: 'tobra', native: 'thing', pos: 'noun', unitId: X },
  { id: 'mn-eldu', target: 'eldu', native: 'something', pos: 'pronoun', unitId: X },
  { id: 'mn-eldun', target: 'eldun', native: 'someone', pos: 'pronoun', unitId: X, note: 'eldu (something) + -un, the person ending.' },
  { id: 'mn-nikta', target: 'nikta', native: 'nothing', pos: 'pronoun', unitId: X },
  { id: 'mn-pensel', target: 'pensel', native: 'everyone', pos: 'pronoun', unitId: X, note: 'From pendal (all) + sela (person).' },
  { id: 'mn-stendu', target: 'stendu', native: 'place', pos: 'noun', unitId: X },
  { id: 'mn-flandu', target: 'flandu', native: 'side', pos: 'noun', unitId: X },
  { id: 'mn-stanka', target: 'stanka', native: 'problem', pos: 'noun', unitId: X },
  { id: 'mn-tromba', target: 'tromba', native: 'idea', pos: 'noun', unitId: X },
  { id: 'mn-skalpa', target: 'skalpa', native: 'mistake', pos: 'noun', unitId: X },
  { id: 'mn-groskal', target: 'groskal', native: 'reason', pos: 'noun', unitId: X, note: 'groska (because) + -al. The because-thing.' },
  { id: 'mn-misal', target: 'misal', native: 'way / method', pos: 'noun', unitId: X, note: 'mis (how) + -al. The how-thing.' },
  { id: 'mn-finkal', target: 'finkal', native: 'the end', pos: 'noun', unitId: X, note: 'finka (to finish) + -al.' },
  { id: 'mn-soldal', target: 'soldal', native: 'the beginning', pos: 'noun', unitId: X, note: 'solda (to begin) + -al.' },

  /* --- how much, how often, when --- */
  { id: 'mn-drina', target: 'drina', native: 'a little', pos: 'adv', unitId: X },
  { id: 'mn-morgu', target: 'morgu', native: 'too much', pos: 'adv', unitId: X },
  { id: 'mn-dolmu', target: 'dolmu', native: 'enough', pos: 'adv', unitId: X },
  { id: 'mn-binku', target: 'binku', native: 'only', pos: 'adv', unitId: X },
  { id: 'mn-stemu', target: 'stemu', native: 'still', pos: 'adv', unitId: X },
  { id: 'mn-ambu', target: 'ambu', native: 'already', pos: 'adv', unitId: X },
  { id: 'mn-pronda', target: 'pronda', native: 'almost', pos: 'adv', unitId: X },
  { id: 'mn-emsa', target: 'emsa', native: 'each / every', pos: 'adj', unitId: X },
  { id: 'mn-tamli', target: 'tamli', native: 'both', pos: 'adj', unitId: X, note: 'From tam (two).' },

  /* --- the verbs a conversation cannot do without --- */
  { id: 'mn-gramsa', target: 'gramsa', native: 'to understand', pos: 'verb', unitId: X },
  { id: 'mn-gimsa', target: 'gimsa', native: 'to mean', pos: 'verb', unitId: X, note: 'From gimo (to know). Mip kim gimsa? — What does it mean?' },
  { id: 'mn-detra', target: 'detra', native: 'to explain', pos: 'verb', unitId: X },
  { id: 'mn-malka', target: 'malka', native: 'to show', pos: 'verb', unitId: X, note: 'From malu (to see). To make someone see.' },
  { id: 'mn-tramsa', target: 'tramsa', native: 'to bring', pos: 'verb', unitId: X },
  { id: 'mn-blira', target: 'blira', native: 'to stay', pos: 'verb', unitId: X },
  { id: 'mn-skoda', target: 'skoda', native: 'to leave / go away', pos: 'verb', unitId: X },
  { id: 'mn-klupa', target: 'klupa', native: 'to hold', pos: 'verb', unitId: X },
  { id: 'mn-tirska', target: 'tirska', native: 'to throw', pos: 'verb', unitId: X },
  { id: 'mn-snelka', target: 'snelka', native: 'to catch', pos: 'verb', unitId: X },
  { id: 'mn-bunda', target: 'bunda', native: 'to push', pos: 'verb', unitId: X },
  { id: 'mn-nabunda', target: 'nabunda', native: 'to pull', pos: 'verb', unitId: X, note: 'na- + bunda. To un-push.' },
  { id: 'mn-topsa', target: 'topsa', native: 'to touch', pos: 'verb', unitId: X },
  { id: 'mn-skrupa', target: 'skrupa', native: 'to hurt', pos: 'verb', unitId: X },
  { id: 'mn-gundra', target: 'gundra', native: 'to happen', pos: 'verb', unitId: X },
  { id: 'mn-kramsa', target: 'kramsa', native: 'to become', pos: 'verb', unitId: X },
  { id: 'mn-skambu', target: 'skambu', native: 'to change', pos: 'verb', unitId: X },
  { id: 'mn-nafinka', target: 'nafinka', native: 'to keep going', pos: 'verb', unitId: X, note: 'na- + finka. To not-finish.' },
  { id: 'mn-bensa', target: 'bensa', native: 'to visit', pos: 'verb', unitId: X },
  { id: 'mn-drolsa', target: 'drolsa', native: 'to invite', pos: 'verb', unitId: X },
  { id: 'mn-lunsa', target: 'lunsa', native: 'to hope', pos: 'verb', unitId: X },
  { id: 'mn-biltra', target: 'biltra', native: 'to hurry', pos: 'verb', unitId: X, note: 'From bilta (fast).' },
  { id: 'mn-pastra', target: 'pastra', native: 'to look after', pos: 'verb', unitId: X },

  /* --- describing --- */
  { id: 'mn-trundu', target: 'trundu', native: 'sick / ill', pos: 'adj', unitId: X },
  { id: 'mn-prombu', target: 'prombu', native: 'late', pos: 'adj', unitId: X },
  { id: 'mn-naprombu', target: 'naprombu', native: 'early', pos: 'adj', unitId: X },
  { id: 'mn-grumda', target: 'grumda', native: 'wet', pos: 'adj', unitId: X },
  { id: 'mn-nagrumda', target: 'nagrumda', native: 'dry', pos: 'adj', unitId: X },
  { id: 'mn-pesnu', target: 'pesnu', native: 'heavy', pos: 'adj', unitId: X },
  { id: 'mn-napesnu', target: 'napesnu', native: 'light (in weight)', pos: 'adj', unitId: X },
  { id: 'mn-molfu', target: 'molfu', native: 'soft', pos: 'adj', unitId: X },
  { id: 'mn-namolfu', target: 'namolfu', native: 'hard (to the touch)', pos: 'adj', unitId: X },

  /* --- the noises people actually make at each other --- */
  { id: 'mn-bendo', target: 'bendo', native: 'okay / fine', pos: 'phrase', unitId: X },
  { id: 'mn-yeka', target: 'yeka', native: 'hey!', pos: 'phrase', unitId: X },
  { id: 'mn-pilbo', target: 'pilbo', native: 'wow!', pos: 'phrase', unitId: X },
  { id: 'mn-stelka', target: 'stelka', native: 'oh no', pos: 'phrase', unitId: X },
  { id: 'mn-drosku', target: 'drosku', native: 'never mind', pos: 'phrase', unitId: X },
  { id: 'mn-tunki', target: 'tunki', native: 'really?', pos: 'phrase', unitId: X, note: 'From tunda (true).' },

  /* --- more of the sibling register --- */
  { id: 'mn-trolka', target: 'trolka', native: 'to swap', pos: 'verb', unitId: X },
  { id: 'mn-kestra', target: 'kestra', native: 'to borrow', pos: 'verb', unitId: X },
  { id: 'mn-delka', target: 'delka', native: 'to tell on someone', pos: 'verb', unitId: X },
  { id: 'mn-pinka', target: 'pinka', native: 'to tease', pos: 'verb', unitId: X },
  { id: 'mn-remka', target: 'remka', native: 'to copy', pos: 'verb', unitId: X },
  { id: 'mn-nirla', target: 'nirla', native: 'to whisper', pos: 'verb', unitId: X },
  { id: 'mn-bramsa', target: 'bramsa', native: 'to hug', pos: 'verb', unitId: X },
  { id: 'mn-kortra', target: 'kortra', native: 'to miss someone', pos: 'verb', unitId: X, note: 'From korsa, the heart.' },
  { id: 'mn-nanusa', target: 'nanusa', native: 'to wake up', pos: 'verb', unitId: X, note: 'na- + nusa. To un-sleep.' },
  { id: 'mn-solmi', target: 'solmi', native: 'dream', pos: 'noun', unitId: X },
  { id: 'mn-tepal', target: 'tepal', native: 'nickname', pos: 'noun', unitId: X, note: 'tepa (name) + -al.' },
  { id: 'mn-sordem', target: 'sordem', native: 'birthday', pos: 'noun', unitId: X },
  { id: 'mn-grolda', target: 'grolda', native: 'party', pos: 'noun', unitId: X },
  { id: 'mn-loldem', target: 'loldem', native: 'holiday', pos: 'noun', unitId: X },
  { id: 'mn-mepal', target: 'mepal', native: 'homework', pos: 'noun', unitId: X, note: 'mepa (to learn) + -al.' },
  { id: 'mn-gimun', target: 'gimun', native: 'teacher', pos: 'noun', unitId: X, note: 'gimo (to know) + -un.' },
  { id: 'mn-tramel', target: 'tramel', native: 'test / exam', pos: 'noun', unitId: X },

  /* --- describing each other --- */
  { id: 'mn-tresku', target: 'tresku', native: 'cool / great', pos: 'adj', unitId: X },
  { id: 'mn-pilsu', target: 'pilsu', native: 'silly', pos: 'adj', unitId: X },
  { id: 'mn-kelsu', target: 'kelsu', native: 'clever', pos: 'adj', unitId: X },
  { id: 'mn-dolku', target: 'dolku', native: 'kind', pos: 'adj', unitId: X },
  { id: 'mn-nadolku', target: 'nadolku', native: 'unkind / mean', pos: 'adj', unitId: X },
  { id: 'mn-frenda', target: 'frenda', native: 'brave', pos: 'adj', unitId: X },
  { id: 'mn-nafrenda', target: 'nafrenda', native: 'shy', pos: 'adj', unitId: X },
  { id: 'mn-gantu', target: 'gantu', native: 'lucky', pos: 'adj', unitId: X },
  { id: 'mn-nagantu', target: 'nagantu', native: 'unlucky', pos: 'adj', unitId: X },
  { id: 'mn-stroku', target: 'stroku', native: 'weird', pos: 'adj', unitId: X },
  { id: 'mn-plamu', target: 'plamu', native: 'normal', pos: 'adj', unitId: X },
  { id: 'mn-solku', target: 'solku', native: 'the same', pos: 'adj', unitId: X },
  { id: 'mn-nasolku', target: 'nasolku', native: 'different', pos: 'adj', unitId: X },
  { id: 'mn-ostru', target: 'ostru', native: 'another', pos: 'adj', unitId: X },


  /* --- more people --- */
  { id: 'mn-kunda', target: 'kunda', native: 'grandmother', pos: 'noun', unitId: X },
  { id: 'mn-kundo', target: 'kundo', native: 'grandfather', pos: 'noun', unitId: X },
  { id: 'mn-nedul', target: 'nedul', native: 'baby', pos: 'noun', unitId: X },
  { id: 'mn-preska', target: 'preska', native: 'neighbour', pos: 'noun', unitId: X },
  { id: 'mn-gontar', target: 'gontar', native: 'stranger', pos: 'noun', unitId: X },
  { id: 'mn-tolba', target: 'tolba', native: 'guest', pos: 'noun', unitId: X },
  { id: 'mn-kopun', target: 'kopun', native: 'cook', pos: 'noun', unitId: X, note: 'kopa (eat) + -un.' },
  { id: 'mn-folmun', target: 'folmun', native: 'helper', pos: 'noun', unitId: X },
  { id: 'mn-tinkun', target: 'tinkun', native: 'writer', pos: 'noun', unitId: X },
  { id: 'mn-lipun', target: 'lipun', native: 'player', pos: 'noun', unitId: X },

  /* --- the body --- */
  { id: 'mn-solim', target: 'solim', native: 'head', pos: 'noun', unitId: X },
  { id: 'mn-malun', target: 'malun', native: 'eye', pos: 'noun', unitId: X, note: 'malu (see) + -al worn down to -un. A see-thing.' },
  { id: 'mn-sokun', target: 'sokun', native: 'ear', pos: 'noun', unitId: X },
  { id: 'mn-lerpa', target: 'lerpa', native: 'mouth', pos: 'noun', unitId: X },
  { id: 'mn-gelra', target: 'gelra', native: 'hand', pos: 'noun', unitId: X },
  { id: 'mn-tirpa', target: 'tirpa', native: 'foot', pos: 'noun', unitId: X },
  { id: 'mn-korsa', target: 'korsa', native: 'heart', pos: 'noun', unitId: X },
  { id: 'mn-dremba', target: 'dremba', native: 'arm', pos: 'noun', unitId: X },
  { id: 'mn-gelpa', target: 'gelpa', native: 'leg', pos: 'noun', unitId: X, note: 'Pairs with gelra, the hand.' },
  { id: 'mn-silka', target: 'silka', native: 'hair', pos: 'noun', unitId: X },

  /* --- more things --- */
  { id: 'mn-tinkal', target: 'tinkal', native: 'pen', pos: 'noun', unitId: X, note: 'tinka (write) + -al.' },
  { id: 'mn-bilal', target: 'bilal', native: 'a drink', pos: 'noun', unitId: X },
  { id: 'mn-lipal', target: 'lipal', native: 'toy / game', pos: 'noun', unitId: X },
  { id: 'mn-nusal', target: 'nusal', native: 'bed', pos: 'noun', unitId: X },
  { id: 'mn-somal', target: 'somal', native: 'gift', pos: 'noun', unitId: X },
  { id: 'mn-grondu', target: 'grondu', native: 'bag', pos: 'noun', unitId: X },
  { id: 'mn-pelta', target: 'pelta', native: 'clothes', pos: 'noun', unitId: X },
  { id: 'mn-sundra', target: 'sundra', native: 'shoe', pos: 'noun', unitId: X },
  { id: 'mn-koldar', target: 'koldar', native: 'key', pos: 'noun', unitId: X },
  { id: 'mn-plesa', target: 'plesa', native: 'plate', pos: 'noun', unitId: X },
  { id: 'mn-tanku', target: 'tanku', native: 'cup', pos: 'noun', unitId: X },
  { id: 'mn-gebra', target: 'gebra', native: 'stone', pos: 'noun', unitId: X },
  { id: 'mn-rimel', target: 'rimel', native: 'river', pos: 'noun', unitId: X },
  { id: 'mn-borsa', target: 'borsa', native: 'mountain', pos: 'noun', unitId: X },
  { id: 'mn-plendu', target: 'plendu', native: 'sea', pos: 'noun', unitId: X },
  { id: 'mn-torla', target: 'torla', native: 'field', pos: 'noun', unitId: X },
  { id: 'mn-fintu', target: 'fintu', native: 'fire', pos: 'noun', unitId: X },
  { id: 'mn-grisal', target: 'grisal', native: 'wind', pos: 'noun', unitId: X },
  { id: 'mn-nulka', target: 'nulka', native: 'snow', pos: 'noun', unitId: X },
  { id: 'mn-osmar', target: 'osmar', native: 'star', pos: 'noun', unitId: X },

  /* --- more animals --- */
  { id: 'mn-krondu', target: 'krondu', native: 'horse', pos: 'noun', unitId: X },
  { id: 'mn-belnu', target: 'belnu', native: 'cow', pos: 'noun', unitId: X },
  { id: 'mn-pirka', target: 'pirka', native: 'mouse', pos: 'noun', unitId: X },
  { id: 'mn-glonta', target: 'glonta', native: 'bear', pos: 'noun', unitId: X },
  { id: 'mn-samek', target: 'samek', native: 'hedgehog', pos: 'noun', unitId: X, note: 'Pim is a samek.' },
  { id: 'mn-brendu', target: 'brendu', native: 'insect', pos: 'noun', unitId: X },

  /* --- more verbs --- */
  { id: 'mn-mena', target: 'mena', native: 'to share', pos: 'verb', unitId: X, note: 'The root the language is named after.' },
  { id: 'mn-golta', target: 'golta', native: 'to find', pos: 'verb', unitId: X },
  { id: 'mn-nedra', target: 'nedra', native: 'to lose', pos: 'verb', unitId: X },
  { id: 'mn-praska', target: 'praska', native: 'to wait', pos: 'verb', unitId: X },
  { id: 'mn-solda', target: 'solda', native: 'to begin', pos: 'verb', unitId: X },
  { id: 'mn-finka', target: 'finka', native: 'to finish', pos: 'verb', unitId: X },
  { id: 'mn-krena', target: 'krena', native: 'to sing', pos: 'verb', unitId: X },
  { id: 'mn-plora', target: 'plora', native: 'to dance', pos: 'verb', unitId: X },
  { id: 'mn-gilsa', target: 'gilsa', native: 'to laugh', pos: 'verb', unitId: X },
  { id: 'mn-nombra', target: 'nombra', native: 'to cry', pos: 'verb', unitId: X },
  { id: 'mn-tresa', target: 'tresa', native: 'to carry', pos: 'verb', unitId: X },
  { id: 'mn-doska', target: 'doska', native: 'to put', pos: 'verb', unitId: X },
  { id: 'mn-kalba', target: 'kalba', native: 'to build', pos: 'verb', unitId: X },
  { id: 'mn-briska', target: 'briska', native: 'to break', pos: 'verb', unitId: X },
  { id: 'mn-sompa', target: 'sompa', native: 'to remember', pos: 'verb', unitId: X },
  { id: 'mn-nasompa', target: 'nasompa', native: 'to forget', pos: 'verb', unitId: X },
  { id: 'mn-dranka', target: 'dranka', native: 'to try', pos: 'verb', unitId: X },
  { id: 'mn-pelsa', target: 'pelsa', native: 'to choose', pos: 'verb', unitId: X },
  { id: 'mn-turba', target: 'turba', native: 'to turn', pos: 'verb', unitId: X },
  { id: 'mn-glida', target: 'glida', native: 'to swim', pos: 'verb', unitId: X },
  { id: 'mn-frunta', target: 'frunta', native: 'to fly', pos: 'verb', unitId: X },
  { id: 'mn-skanda', target: 'skanda', native: 'to climb', pos: 'verb', unitId: X },
  { id: 'mn-porsa', target: 'porsa', native: 'to sit', pos: 'verb', unitId: X },
  { id: 'mn-naporsa', target: 'naporsa', native: 'to stand', pos: 'verb', unitId: X },
  { id: 'mn-tolka', target: 'tolka', native: 'to cook', pos: 'verb', unitId: X },
  { id: 'mn-blenka', target: 'blenka', native: 'to wash', pos: 'verb', unitId: X },
  { id: 'mn-serpa', target: 'serpa', native: 'to sell', pos: 'verb', unitId: X },
  { id: 'mn-gremda', target: 'gremda', native: 'to grow', pos: 'verb', unitId: X },
  { id: 'mn-plika', target: 'plika', native: 'to send', pos: 'verb', unitId: X },
  { id: 'mn-nolba', target: 'nolba', native: 'to meet', pos: 'verb', unitId: X },

  /* --- more describing words --- */
  { id: 'mn-dolsa', target: 'dolsa', native: 'sweet', pos: 'adj', unitId: X },
  { id: 'mn-nadolsa', target: 'nadolsa', native: 'bitter', pos: 'adj', unitId: X },
  { id: 'mn-frelu', target: 'frelu', native: 'strong', pos: 'adj', unitId: X },
  { id: 'mn-nafrelu', target: 'nafrelu', native: 'weak', pos: 'adj', unitId: X },
  { id: 'mn-sanka', target: 'sanka', native: 'clean', pos: 'adj', unitId: X },
  { id: 'mn-nasanka', target: 'nasanka', native: 'dirty', pos: 'adj', unitId: X },
  { id: 'mn-brimu', target: 'brimu', native: 'full', pos: 'adj', unitId: X },
  { id: 'mn-nabrimu', target: 'nabrimu', native: 'empty', pos: 'adj', unitId: X },
  { id: 'mn-terga', target: 'terga', native: 'easy', pos: 'adj', unitId: X },
  { id: 'mn-naterga', target: 'naterga', native: 'hard / difficult', pos: 'adj', unitId: X },
  { id: 'mn-bruna', target: 'bruna', native: 'brown', pos: 'adj', unitId: X },
  { id: 'mn-goldra', target: 'goldra', native: 'grey', pos: 'adj', unitId: X },
  { id: 'mn-nirsa', target: 'nirsa', native: 'quiet', pos: 'adj', unitId: X },
  { id: 'mn-nanirsa', target: 'nanirsa', native: 'loud', pos: 'adj', unitId: X },
  { id: 'mn-frila', target: 'frila', native: 'tired', pos: 'adj', unitId: X },
  { id: 'mn-gorem', target: 'gorem', native: 'angry', pos: 'adj', unitId: X },
  { id: 'mn-krula', target: 'krula', native: 'hungry', pos: 'adj', unitId: X },
  { id: 'mn-soldra', target: 'soldra', native: 'thirsty', pos: 'adj', unitId: X },
  { id: 'mn-perna', target: 'perna', native: 'ready', pos: 'adj', unitId: X },
  { id: 'mn-tunda', target: 'tunda', native: 'true', pos: 'adj', unitId: X },
  { id: 'mn-natunda', target: 'natunda', native: 'false', pos: 'adj', unitId: X },

  /* --- more time and glue --- */
  { id: 'mn-predem', target: 'predem', native: 'yesterday', pos: 'noun', unitId: X },
  { id: 'mn-mondem', target: 'mondem', native: 'tomorrow', pos: 'noun', unitId: X, note: 'mo (future) + dem (day).' },
  { id: 'mn-solmar', target: 'solmar', native: 'always', pos: 'adv', unitId: X },
  { id: 'mn-nasolmar', target: 'nasolmar', native: 'never', pos: 'adv', unitId: X },
  { id: 'mn-gunta', target: 'gunta', native: 'often', pos: 'adv', unitId: X },
  { id: 'mn-pelin', target: 'pelin', native: 'sometimes', pos: 'adv', unitId: X },
  { id: 'mn-sardu', target: 'sardu', native: 'before', pos: 'prep', unitId: X },
  { id: 'mn-nasardu', target: 'nasardu', native: 'after', pos: 'prep', unitId: X },
  { id: 'mn-treska', target: 'treska', native: 'between', pos: 'prep', unitId: X },
  { id: 'mn-omba', target: 'omba', native: 'under', pos: 'prep', unitId: X },
  { id: 'mn-anta', target: 'anta', native: 'above', pos: 'prep', unitId: X },
  { id: 'mn-groska', target: 'groska', native: 'because', pos: 'prep', unitId: X },
  { id: 'mn-silda', target: 'silda', native: 'if', pos: 'prep', unitId: X },
  { id: 'mn-grum', target: 'grum', native: 'thousand', pos: 'number', unitId: X },
  { id: 'mn-melda', target: 'melda', native: 'half', pos: 'number', unitId: X },
  { id: 'mn-pendal', target: 'pendal', native: 'all', pos: 'adj', unitId: X },
  { id: 'mn-napendal', target: 'napendal', native: 'none', pos: 'adj', unitId: X },
  { id: 'mn-morska', target: 'morska', native: 'many', pos: 'adj', unitId: X },
  { id: 'mn-namorska', target: 'namorska', native: 'few', pos: 'adj', unitId: X },
];

/* ----------------------------------------------------------------------------
   The `unitId` above is NOT authoritative and is only a hint for reading this
   file. Which unit teaches a word is decided by the unit specs — a word is
   taught by whichever lesson lists it — and `index.ts` stamps the real unit id
   on each entry when it builds the course.

   That indirection exists because the alternative is stating the same fact in
   two places: a word would have to be listed in a lesson AND carry a matching
   unitId here, and the two would drift the first time a lesson moved a word.
   -------------------------------------------------------------------------- */
