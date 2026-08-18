/* ============================================================================
   Text normalisation + fuzzy answer grading.
   ----------------------------------------------------------------------------
   Learners type on keyboards without easy access to é/è/ç, and they typo. We
   accept those, but we do NOT silently accept genuinely wrong words. The rule:
   accents and punctuation are forgiven outright; letter-level typos are
   forgiven only up to a distance that scales with word length.
   ========================================================================== */

/** Strips diacritics: "élève" -> "eleve", "ça" -> "ca". */
export function stripAccents(s: string): string {
  // NFD splits "é" into "e" + a combining mark, which we then drop.
  // \p{M} (any combining mark) keeps this source ASCII-safe.
  return s.normalize('NFD').replace(/\p{M}/gu, '');
}

/**
 * Canonical form for comparison: lowercase, no accents, no punctuation,
 * collapsed whitespace, and curly quotes folded to straight ones.
 */
export function normalize(s: string): string {
  return stripAccents(
    s
      .toLowerCase()
      .replace(/[’‘`]/g, "'")
      .replace(/[“”]/g, '"')
      .trim(),
  )
    .replace(/[.,!?;:¡¿"()]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Levenshtein edit distance, iterative with a rolling row (O(min) memory). */
export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;

  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  const curr = new Array<number>(b.length + 1);

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    prev = curr.slice();
  }
  return prev[b.length];
}

/** 0..1 similarity derived from edit distance. */
export function similarity(a: string, b: string): number {
  const max = Math.max(a.length, b.length);
  if (max === 0) return 1;
  return 1 - levenshtein(a, b) / max;
}

/** How many single-character typos we forgive for a string of this length. */
function typoBudget(len: number): number {
  if (len <= 4) return 0; // "sur" vs "sud" must not pass
  if (len <= 7) return 1;
  if (len <= 14) return 2;
  return 3;
}

export type GradeVerdict = 'correct' | 'almost' | 'wrong';

export interface GradeResult {
  verdict: GradeVerdict;
  /** Set when the answer was accepted but the accents were missing/wrong. */
  accentHint?: string;
  /** The accepted answer that matched most closely — used in feedback. */
  matched?: string;
}

/**
 * Grades free text against a set of acceptable answers.
 *
 * - Exact match (after normalisation)              -> correct
 * - Correct but missing accents                    -> correct, with a gentle hint
 * - Within the typo budget                         -> correct, with a hint
 * - Just outside the budget                        -> "almost" (shown as a nudge)
 * - Otherwise                                      -> wrong
 */
export function gradeText(input: string, accepted: string[]): GradeResult {
  const raw = input.trim();
  if (!raw) return { verdict: 'wrong' };

  const normInput = normalize(raw);
  let best: GradeResult = { verdict: 'wrong' };
  let bestScore = -1;

  for (const answer of accepted) {
    const normAnswer = normalize(answer);

    if (normInput === normAnswer) {
      // Accent-perfect? Compare with accents preserved (case/punct still folded).
      const withAccents = (s: string) =>
        s
          .toLowerCase()
          .replace(/[’‘`]/g, "'")
          .replace(/[.,!?;:"()]/g, '')
          .replace(/\s+/g, ' ')
          .trim();

      if (withAccents(raw) !== withAccents(answer)) {
        return {
          verdict: 'correct',
          matched: answer,
          accentHint: `Watch the accents — it's “${answer}”.`,
        };
      }
      return { verdict: 'correct', matched: answer };
    }

    const dist = levenshtein(normInput, normAnswer);
    const budget = typoBudget(normAnswer.length);
    const score = similarity(normInput, normAnswer);

    if (dist <= budget && score > bestScore) {
      bestScore = score;
      best = {
        verdict: 'correct',
        matched: answer,
        accentHint: `Almost perfect — the spelling is “${answer}”.`,
      };
    } else if (dist <= budget + 2 && score > bestScore && best.verdict !== 'correct') {
      bestScore = score;
      best = { verdict: 'almost', matched: answer };
    }
  }

  return best;
}

/** Splits a sentence into comparable word tokens. */
export function words(s: string): string[] {
  return normalize(s).split(' ').filter(Boolean);
}

/* ==========================================================================
   Pronunciation scoring
   ========================================================================== */

export interface WordScore {
  /** The expected word, with original accents/case for display. */
  word: string;
  /** 0..1 — how closely the recognised transcript matched this word. */
  score: number;
  status: 'good' | 'close' | 'missed';
}

export interface PronunciationResult {
  /** 0..1 overall. */
  overall: number;
  perWord: WordScore[];
  transcript: string;
  passed: boolean;
}

/**
 * Compares what SpeechRecognition heard against the target phrase and reports
 * which specific words were off — not just a pass/fail.
 *
 * Alignment is done with a Needleman–Wunsch style pass over normalised tokens
 * so that an inserted or dropped word doesn't cascade and mark everything after
 * it wrong (which a naive index-by-index comparison would do).
 *
 * Caveat worth knowing: the browser's recogniser returns *its best guess at
 * valid words in the target language*, so it silently corrects some
 * mispronunciations. This
 * scores "was the phrase recognisable" rather than true phoneme accuracy. Real
 * phoneme-level scoring would need a dedicated pronunciation-assessment API —
 * flagged here as the natural v2 upgrade.
 */
export function scorePronunciation(target: string, transcript: string, threshold = 0.7): PronunciationResult {
  const targetDisplay = target.replace(/[.,!?;:¡¿"()]/g, '').split(/\s+/).filter(Boolean);
  const targetNorm = words(target);
  const heardNorm = words(transcript);

  if (!targetNorm.length) {
    return { overall: 0, perWord: [], transcript, passed: false };
  }

  // --- Align heard tokens to target tokens ---
  const n = targetNorm.length;
  const m = heardNorm.length;
  const GAP = -0.6;

  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = 1; i <= n; i++) dp[i][0] = dp[i - 1][0] + GAP;
  for (let j = 1; j <= m; j++) dp[0][j] = dp[0][j - 1] + GAP;

  for (let i = 1; i <= n; i++) {
    for (let j = 1; j <= m; j++) {
      const sim = similarity(targetNorm[i - 1], heardNorm[j - 1]);
      // Reward is centred so a poor match is worse than paying the gap cost.
      const match = dp[i - 1][j - 1] + (sim * 2 - 1);
      dp[i][j] = Math.max(match, dp[i - 1][j] + GAP, dp[i][j - 1] + GAP);
    }
  }

  // --- Traceback to collect per-target-word scores ---
  const scores = new Array<number>(n).fill(0);
  let i = n;
  let j = m;
  while (i > 0 && j > 0) {
    const sim = similarity(targetNorm[i - 1], heardNorm[j - 1]);
    if (Math.abs(dp[i][j] - (dp[i - 1][j - 1] + (sim * 2 - 1))) < 1e-9) {
      scores[i - 1] = sim;
      i--;
      j--;
    } else if (Math.abs(dp[i][j] - (dp[i - 1][j] + GAP)) < 1e-9) {
      scores[i - 1] = 0; // target word never heard
      i--;
    } else {
      j--; // extra word in the transcript
    }
  }
  while (i > 0) {
    scores[i - 1] = 0;
    i--;
  }

  const perWord: WordScore[] = targetNorm.map((_, idx) => {
    const s = scores[idx];
    return {
      word: targetDisplay[idx] ?? targetNorm[idx],
      score: s,
      status: s >= 0.82 ? 'good' : s >= 0.5 ? 'close' : 'missed',
    };
  });

  const overall = perWord.reduce((sum, w) => sum + w.score, 0) / perWord.length;

  return { overall, perWord, transcript, passed: overall >= threshold };
}
