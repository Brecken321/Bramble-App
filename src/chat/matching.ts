import { normalize, similarity, words } from '@/lib/text';
import type { ReplyOption } from './types';

/* ============================================================================
   REPLY MATCHING
   ----------------------------------------------------------------------------
   The learner types or says whatever they want; this works out which expected
   reply they meant.

   Exercise grading is strict on purpose — there, a wrong word is a wrong
   answer. A conversation is the opposite: being told "not quite" for saying
   something perfectly reasonable is what makes chatbot practice feel hostile.
   So matching here is deliberately generous, and works two ways:

   1. **Whole-sentence similarity** — for when they say the model answer.
   2. **Keyword coverage** — the content words of the pattern, ignoring
      grammatical filler. "je m'appelle Dan" matches the pattern
      "je m'appelle…" because the content words are all there, and so does
      "moi c'est Dan" via that pattern's own keywords.

   Speech recognition also drops accents and punctuation unpredictably, which
   `normalize` already handles.
   ========================================================================== */

/**
 * Words that carry no identifying weight. If a pattern were matched on these
 * alone, almost any sentence would match almost any reply. Both courses'
 * fillers live in one set: they don't collide, and a shared set means the
 * matcher needs no per-language branch.
 */
const FILLER = new Set([
  // pronouns, articles, prepositions, connectors
  'je', 'tu', 'il', 'elle', 'on', 'nous', 'vous', 'ils', 'elles',
  'le', 'la', 'les', 'un', 'une', 'des', 'du', 'de', 'a', 'au', 'aux',
  'et', 'ou', 'mais', 'que', 'qui', 'ce', 'ca', 'cest', 'cette', 'mon', 'ma', 'mes',
  'me', 'te', 'se', 'ton', 'ta', 'votre', 'en', 'y', 'pas', 'ne', 'dans', 'pour',
  'oui', 'non', 'tres', 'bien', 'plus', 'moi', 'toi', 'aussi', 'alors',
  's', 'd', 'l', 'j', 'n', 'm', 't', 'c', 'qu',

  // Forms of être / avoir / aller / faire. These appear in so many sentences
  // that treating them as identifying content makes almost anything match
  // almost anything: "je vais au marché" would otherwise land on "je vais bien"
  // purely because both contain "vais".
  'etre', 'suis', 'es', 'est', 'sommes', 'etes', 'sont',
  'avoir', 'ai', 'as', 'avons', 'avez', 'ont',
  'aller', 'vais', 'vas', 'va', 'allons', 'allez', 'vont',
  'faire', 'fais', 'fait', 'faisons', 'faites', 'font',

  // --- German ------------------------------------------------------------
  // Written accent-free because `normalize` strips umlauts before matching
  // ("für" arrives here as "fur"), exactly as the French entries above are.
  'ich', 'du', 'er', 'sie', 'es', 'wir', 'ihr', 'man',
  'mich', 'dich', 'sich', 'uns', 'euch', 'mir', 'dir', 'ihm', 'ihn', 'ihnen',
  'der', 'die', 'das', 'den', 'dem', 'des',
  'ein', 'eine', 'einen', 'einem', 'einer', 'eines',
  'mein', 'meine', 'meinen', 'dein', 'deine', 'sein', 'seine', 'unser', 'unsere',
  'kein', 'keine', 'keinen',
  'in', 'im', 'ins', 'an', 'am', 'ans', 'auf', 'aus', 'bei', 'beim', 'mit',
  'nach', 'von', 'vom', 'zu', 'zum', 'zur', 'fur', 'um', 'uber', 'unter', 'vor',
  'seit', 'bis', 'ohne', 'durch', 'gegen',
  'und', 'oder', 'aber', 'denn', 'dass', 'weil', 'wenn', 'als', 'wie', 'wo',
  'doch', 'auch', 'noch', 'schon', 'nur', 'mal', 'dann', 'so', 'sehr', 'gut',
  'ja', 'nein', 'nicht',

  // Forms of sein / haben / werden / gehen / machen — the German equivalent of
  // the être/avoir trap above.
  'bin', 'bist', 'ist', 'sind', 'seid', 'war', 'warst', 'waren',
  'haben', 'habe', 'hast', 'hat', 'habt', 'hatte',
  'werden', 'werde', 'wirst', 'wird', 'werdet',
  'gehen', 'gehe', 'gehst', 'geht',
  'machen', 'mache', 'machst', 'macht',

  // --- Menari ------------------------------------------------------------
  // The constructed language's entire grammatical apparatus, which is small
  // enough to list in full: pronouns, the three particles, and the handful of
  // words that hold a sentence together. Without these, "ren feska gorlu" and
  // "ren feska telbu" would score as near-identical on their shared glue.
  'ren', 'tal', 'kim', 'reni', 'tali', 'kimi',
  'rena', 'tala', 'kima', 'renia', 'talia', 'kimia',
  'ika', 'ra', 'mo', 'fa', 'ta',
  'os', 'nu', 'dral', 'mel', 'da', 'nir', 'lat', 'tir', 'tek',
  'chal', 'kel', 'sim', 'dif', 'dof', 'kri', 'tel',
  'nek', 'fal', 'prel',
]);

/** Content words of a phrase — the bits that actually identify it. */
export function keywords(phrase: string): string[] {
  return words(phrase).filter((w) => w.length > 1 && !FILLER.has(w));
}

export interface MatchResult {
  option: ReplyOption;
  /** 0..1 confidence. */
  score: number;
  /** Which of the option's patterns it matched against. */
  pattern: string;
}

/** Below this, we treat the answer as "didn't land". */
export const MATCH_THRESHOLD = 0.55;

/**
 * Scores one utterance against one pattern.
 * Returns the better of whole-sentence similarity and keyword coverage.
 */
export function scoreAgainst(input: string, pattern: string): number {
  const a = normalize(input);
  const b = normalize(pattern);
  if (!a || !b) return 0;

  const whole = similarity(a, b);

  const keys = keywords(pattern);
  if (!keys.length) {
    // A pattern made entirely of filler ("oui", "ça va") can only be matched
    // as a whole, otherwise it would match everything.
    return whole;
  }

  const said = new Set(words(input));
  const hits = keys.filter((k) =>
    // Allow a near-miss on each keyword — speech recognition mangles endings.
    said.has(k) || [...said].some((s) => s.length > 3 && similarity(s, k) >= 0.8),
  ).length;

  const coverage = hits / keys.length;

  // Extra content words in the answer count against it a little, so a sentence
  // that happens to share one word doesn't score as highly as one that is
  // actually about the same thing. The floor keeps it forgiving: answering
  // "je m'appelle Daniel" to a "je m'appelle" pattern is still a clear match
  // even though the name is an extra word.
  const inputKeys = keywords(input);
  const precision = inputKeys.length ? hits / inputKeys.length : 1;
  const keywordScore = coverage * (0.55 + 0.45 * precision);

  return Math.max(whole, keywordScore);
}

/**
 * Finds which expected reply the learner meant, or null if nothing landed.
 * Ties break towards the option declared first, which is the model answer.
 */
export function matchReply(input: string, options: ReplyOption[]): MatchResult | null {
  if (!input.trim() || !options.length) return null;

  let best: MatchResult | null = null;

  for (const option of options) {
    for (const pattern of option.patterns) {
      const score = scoreAgainst(input, pattern);
      if (score > (best?.score ?? 0)) best = { option, score, pattern };
    }
  }

  if (!best || best.score < MATCH_THRESHOLD) return null;
  return best;
}

/**
 * Which of the learner's known words they actually used. Drives the "words you
 * practised" list at the end of a conversation, and feeds the SRS — using a
 * word in a real sentence is a stronger signal than picking it off a list.
 */
export function wordsUsed(input: string, vocabTargets: Map<string, string>): string[] {
  const said = words(input);
  if (!said.length) return [];

  const used: string[] = [];
  for (const [vocabId, target] of vocabTargets) {
    const keys = keywords(target);
    if (!keys.length) {
      // Single filler-ish item like "oui" — match it as a whole word instead.
      if (said.includes(normalize(target))) used.push(vocabId);
      continue;
    }
    if (keys.every((k) => said.includes(k))) used.push(vocabId);
  }
  return used;
}
