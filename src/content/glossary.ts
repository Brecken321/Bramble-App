import type { Course, GlossEntry, VocabEntry } from './types';
import { normalize } from '@/lib/text';

/* ============================================================================
   GLOSSARY
   ----------------------------------------------------------------------------
   Turns a sentence of target-language text into segments, marking which ones
   the learner can tap for a meaning.

   Two sources feed the index, in priority order:
     1. Real vocabulary entries (tracked by the SRS, carry gender + usage notes)
     2. Function words and inflected forms (not taught, not tracked, but a
        learner tapping "vous" still deserves an answer)

   Matching is longest-phrase-first, so "s'il vous plaît" resolves as one idiom
   rather than three confusing fragments.
   ========================================================================== */

export interface GlossaryHit {
  /** Canonical dictionary form, e.g. "une pomme". */
  target: string;
  meaning: string;
  pos?: VocabEntry['pos'];
  gender?: VocabEntry['gender'];
  note?: string;
  /** Present when this is a tracked vocabulary item. */
  vocabId?: string;
  /** Text to speak — the phrase without its article gloss. */
  speak: string;
}

export type Segment =
  | { kind: 'text'; text: string }
  | { kind: 'word'; text: string; hit?: GlossaryHit };

/**
 * Articles stripped when indexing, so "une pomme" also resolves from "pomme"
 * and "die Stadt" from "Stadt". Vocabulary is stored with its article because
 * that is how it should be learned — but a learner tapping the bare noun in a
 * sentence still needs an answer.
 */
const ARTICLES = new Set([
  // French
  'le', 'la', 'les', 'un', 'une', 'des', 'du', "l'", 'mon', 'ma',
  // German
  'der', 'die', 'das', 'den', 'dem', 'ein', 'eine', 'einen', 'einem',
]);

const MAX_PHRASE_WORDS = 4;

export class Glossary {
  private byWord = new Map<string, GlossaryHit>();
  /** Normalised multi-word phrases, for the longest-match pass. */
  private phrases = new Map<string, GlossaryHit>();

  constructor(course: Course, extras: GlossEntry[] = []) {
    // Function words first, so real vocabulary entries overwrite them.
    for (const e of extras) {
      this.add(e.word, {
        target: e.word,
        meaning: e.gloss,
        note: e.note,
        speak: e.word,
      });
    }

    for (const v of course.vocab) {
      const hit: GlossaryHit = {
        target: v.target,
        meaning: v.native,
        pos: v.pos,
        gender: v.gender,
        note: v.note,
        vocabId: v.id,
        speak: stripParenthetical(v.target),
      };

      this.add(v.target, hit);

      // "une pomme" should also resolve from the bare noun.
      const words = normalize(v.target).split(' ');
      if (words.length > 1 && ARTICLES.has(words[0])) {
        this.add(words.slice(1).join(' '), hit);
      }

      // "fatigué(e)" -> index both fatigué and fatiguée.
      const paren = v.target.match(/^(.+?)\((.+?)\)$/);
      if (paren) {
        this.add(paren[1], hit);
        this.add(paren[1] + paren[2], hit);
      }

      // "ils / elles sont" -> index each alternative.
      if (v.target.includes(' / ')) {
        for (const alt of v.target.split(' / ')) this.add(alt.trim(), hit);
      }
    }
  }

  private add(surface: string, hit: GlossaryHit) {
    const key = normalize(surface);
    if (!key) return;

    if (key.includes(' ')) {
      if (key.split(' ').length <= MAX_PHRASE_WORDS) this.phrases.set(key, hit);
    } else {
      this.byWord.set(key, hit);
    }
  }

  lookup(word: string): GlossaryHit | undefined {
    return this.byWord.get(normalize(word));
  }

  /**
   * Splits target-language text into segments. Punctuation and whitespace come
   * back as plain text so the sentence renders exactly as authored.
   */
  segment(text: string): Segment[] {
    const chunks = chunkify(text);
    const out: Segment[] = [];

    let i = 0;
    while (i < chunks.length) {
      const chunk = chunks[i];

      if (chunk.kind === 'text') {
        out.push({ kind: 'text', text: chunk.text });
        i++;
        continue;
      }

      // --- longest phrase match, e.g. "s'il vous plaît" ---
      const matched = this.matchPhrase(chunks, i);
      if (matched) {
        out.push({ kind: 'word', text: matched.text, hit: matched.hit });
        i = matched.nextIndex;
        continue;
      }

      // --- whole chunk, e.g. "aujourd'hui" ---
      const whole = this.lookup(chunk.text);
      if (whole) {
        out.push({ kind: 'word', text: chunk.text, hit: whole });
        i++;
        continue;
      }

      // --- elision: "j'ai" -> "j'" + "ai" ---
      const elision = chunk.text.match(/^([\p{L}\p{M}]{1,3}['’])(.+)$/u);
      if (elision) {
        out.push({ kind: 'word', text: elision[1], hit: this.lookup(elision[1]) });
        out.push({ kind: 'word', text: elision[2], hit: this.lookup(elision[2]) });
        i++;
        continue;
      }

      out.push({ kind: 'word', text: chunk.text, hit: undefined });
      i++;
    }

    return out;
  }

  private matchPhrase(
    chunks: Chunk[],
    start: number,
  ): { text: string; hit: GlossaryHit; nextIndex: number } | null {
    for (let span = MAX_PHRASE_WORDS; span >= 2; span--) {
      const slice: string[] = [];
      const raw: string[] = [];
      let j = start;
      let words = 0;

      while (j < chunks.length && words < span) {
        const c = chunks[j];
        if (c.kind === 'word') {
          slice.push(c.text);
          words++;
        } else if (!/^[\s,]+$/.test(c.text)) {
          // Punctuation other than a comma or space breaks the phrase.
          break;
        }
        raw.push(c.text);
        j++;
      }

      if (words < span) continue;

      const hit = this.phrases.get(normalize(slice.join(' ')));
      if (hit) return { text: raw.join('').trimEnd(), hit, nextIndex: j };
    }
    return null;
  }
}

/* -------------------------------------------------------------------------- */

interface Chunk {
  kind: 'word' | 'text';
  text: string;
}

/** Splits raw text into word chunks and everything-else chunks. */
function chunkify(text: string): Chunk[] {
  const out: Chunk[] = [];
  // A word is letters/marks, optionally containing apostrophes or hyphens.
  const re = /[\p{L}\p{M}]+(?:['’-][\p{L}\p{M}]+)*['’]?/gu;

  let last = 0;
  let m: RegExpExecArray | null;

  while ((m = re.exec(text))) {
    if (m.index > last) out.push({ kind: 'text', text: text.slice(last, m.index) });
    out.push({ kind: 'word', text: m[0] });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ kind: 'text', text: text.slice(last) });

  return out;
}

function stripParenthetical(s: string): string {
  return s.replace(/\(.*?\)/g, '').replace(/\s*\/.*$/, '').replace(/…/g, '').trim();
}

/* -------------------------------------------------------------------------- */

const cache = new Map<string, Glossary>();

/** Glossaries are built once per course and reused. */
export function getGlossary(course: Course): Glossary {
  const existing = cache.get(course.id);
  if (existing) return existing;

  const glossary = new Glossary(course, course.functionWords);
  cache.set(course.id, glossary);
  return glossary;
}
