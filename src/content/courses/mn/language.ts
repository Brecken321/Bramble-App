/* ============================================================================
   MENARI — the constructed language
   ----------------------------------------------------------------------------
   Menari is invented for this app. Nothing in it is borrowed from English,
   French or Spanish: it is designed to *sound* like a blend of the three while
   being impossible to guess. An English speaker overhearing "Ren mo puna tir
   medra" gets nothing.

   The name is the only word with a story: `mena` "to share" + `-ri` "the thing
   that is", so Menari is roughly "the thing we share".

   ── SOUND ─────────────────────────────────────────────────────────────────
   Eighteen letters and one digraph:

       a b ch d e f g i k l m n o p r s t u y

   Deliberately missing: c, h, j, q, v, w, x, z. That is not decoration. The app
   speaks Menari with a Spanish voice (see `speech` in index.ts), and those are
   exactly the letters a Spanish engine reads unpredictably — c is /k/ or /θ/,
   j is a harsh /x/, v collapses into b, z lisps, h goes silent. Removing them
   means every Menari word is read aloud correctly by a voice that has never
   heard of Menari.

   One letter, one sound, always:

       a  father      b  bed        n  net
       e  bed         d  dog        p  pen
       i  see         f  fun        r  a light tap, as in Spanish "pero"
       o  go          g  go (always hard)     s  sun
       u  food        k  kite       t  top
                      l  let        y  yes
                      m  man        ch chair

   Four diphthongs: ai (eye), au (how), ei (day), oi (boy).

   STRESS IS ALWAYS ON THE FIRST SYLLABLE. No exceptions, no accent marks,
   nothing to memorise.

   ── GRAMMAR: ten rules, and that is the whole language ────────────────────
   1.  Word order is English word order. Subject, verb, object.
         Ren malu tirel.            I see bird.
   2.  Adjectives come before the noun, like English.
         toran tirel                big bird
   3.  There is no gender. No der/die/das, no le/la.
   4.  There are no words for "a" or "the". Context does that work.
   5.  Plural adds -i.            tirel → tireli
   6.  Verbs never change. Ren lera, tal lera, kimi lera — one form, always.
   7.  Tense is one small word before the verb: ra (past), mo (future),
       nothing at all for the present.
         Ren ra lera.  I spoke.     Ren mo lera.  I will speak.
   8.  Negative is fa before the verb.        Ren fa lera.  I do not speak.
   9.  A yes/no question starts with ta.      Ta tal lera?   Do you speak?
   10. Possessive adds -a to a pronoun.       ren → rena (my)

   ── BUILDING WORDS ────────────────────────────────────────────────────────
   Menari keeps words short by building them out of each other. Five endings do
   most of the work, and knowing them means a learner can read words they have
   never been taught — which is the point of the dictionary screen.

       -i    plural                 tirel  bird     → tireli   birds
       -a    possessive (pronouns)  ren    I        → rena     my
       -al   the thing              kopa   to eat   → kopal    food
       -un   the person who         barka  to work  → barkun   worker
       -il   the place where        pilka  to buy   → pilkil   shop
       na-   the opposite of        bora   good     → nabora   bad

   For -al, -un and -il, drop the verb's final vowel first: kopa → kopil
   (eat-place = restaurant), seri → seril (read-place = library), malu → malun
   (see-thing = eye).

   ── WHY IT LOOKS LIKE THIS ────────────────────────────────────────────────
   Every design choice above is in service of two people learning it together
   from nothing: short words, no irregular forms, no agreement, no gender, no
   spelling traps, and word order they already know. What is left to learn is
   vocabulary, which is the fun part.

   ⚠️ Menari has no native speakers, so nothing here needs a native-speaker
   review the way the French and German courses do. What it *does* need is
   internal consistency — a word must mean the same thing everywhere it appears.
   `tests/logic.test.ts` enforces that, along with a guard that no Menari word
   has drifted close enough to an English, French or Spanish word to be
   guessable.
   ========================================================================== */

/** Letters Menari uses. Anything outside this set is a typo. */
export const MENARI_LETTERS = 'abdefgiklmnoprstuy'.split('');

/** The five derivational affixes, surfaced in the dictionary screen. */
export const DERIVATIONS = [
  { affix: '-i', means: 'more than one', example: 'tirel → tireli', gloss: 'bird → birds' },
  { affix: '-a', means: 'belonging to', example: 'ren → rena', gloss: 'I → my' },
  { affix: '-al', means: 'the thing', example: 'kopa → kopal', gloss: 'to eat → food' },
  { affix: '-un', means: 'the person who', example: 'barka → barkun', gloss: 'to work → worker' },
  { affix: '-il', means: 'the place where', example: 'pilka → pilkil', gloss: 'to buy → shop' },
  { affix: '-esa', means: 'more', example: 'bora → boresa', gloss: 'good → better' },
  { affix: '-osa', means: 'most', example: 'bora → borosa', gloss: 'good → best' },
  { affix: '-u', means: 'what causes the feeling', example: 'lemta → lemtu', gloss: 'bored → boring' },
  { affix: 'na-', means: 'the opposite', example: 'bora → nabora', gloss: 'good → bad' },
] as const;

/** The ten rules, shown on the dictionary screen's grammar tab. */
export const GRAMMAR_RULES = [
  { rule: 'Word order is English word order.', example: 'Ren malu tirel.', gloss: 'I see a bird.' },
  { rule: 'Adjectives come before the noun.', example: 'toran tirel', gloss: 'a big bird' },
  { rule: 'There is no gender.', example: 'bora tuko · bora nesa', gloss: 'a good man · a good woman' },
  { rule: 'There is no "a" or "the".', example: 'Ren balo burek.', gloss: 'I have a dog.' },
  { rule: 'Plural adds -i.', example: 'tirel → tireli', gloss: 'bird → birds' },
  { rule: 'Verbs never change for who is doing them.', example: 'ren lera · kimi lera', gloss: 'I speak · they speak' },
  { rule: 'ra = past, mo = future, nothing = now.', example: 'Ren ra lera.', gloss: 'I spoke.' },
  { rule: 'fa before the verb makes it negative.', example: 'Ren fa gimo.', gloss: "I don't know." },
  { rule: 'ta at the start makes a yes/no question.', example: 'Ta tal gimo?', gloss: 'Do you know?' },
  { rule: 'Add -a to a pronoun to make it possessive.', example: 'ren → rena lenka', gloss: 'I → my sister' },
] as const;
