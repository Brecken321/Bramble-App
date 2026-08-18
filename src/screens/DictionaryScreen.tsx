import { motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import type { Course, VocabEntry } from '@/content/types';
import { dictionaryFor } from '@/content';
import { useStore } from '@/store/useStore';
import { masteryLevel, type MasteryLevel } from '@/lib/srs';
import { speak } from '@/audio/tts';
import { sfx } from '@/audio/sfx';
import { Button, IconButton } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Bits';

/* ============================================================================
   DICTIONARY
   ----------------------------------------------------------------------------
   Every word in the language, whether or not the course has taught it.

   The point is the words you have NOT met. A vocabulary list that only shows
   what you already know tells you nothing about the size of the thing you are
   learning; showing the whole lexicon, with the unmet words present but quiet,
   turns it into a map. Tap any of them and you still get the meaning and the
   audio — nothing is locked, it is just not on the syllabus yet.

   Mastery comes from the same SRS cards the review sessions use, so a word's
   dot here and its scheduling are never out of step.
   ========================================================================== */

type Filter = 'all' | 'learned' | 'new' | 'notyet';

/** Which SRS buckets count as "you own this word". */
const MASTERED = new Set<MasteryLevel>(['strong', 'mastered']);

const POS_LABEL: Record<string, string> = {
  noun: 'noun',
  verb: 'verb',
  adj: 'adjective',
  adv: 'adverb',
  phrase: 'phrase',
  pronoun: 'pronoun',
  number: 'number',
  prep: 'preposition',
  question: 'question word',
};

export function DictionaryScreen({ course, onBack }: { course: Course; onBack: () => void }) {
  const cards = useStore((s) => s.cards);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [pos, setPos] = useState<string | null>(null);
  const [showGrammar, setShowGrammar] = useState(false);

  const all = useMemo(() => dictionaryFor(course), [course]);

  const counts = useMemo(() => {
    let learned = 0;
    let started = 0;
    for (const { entry, taught } of all) {
      if (!taught) continue;
      const card = cards[entry.id];
      if (!card || card.total === 0) continue;
      started++;
      if (MASTERED.has(masteryLevel(card))) learned++;
    }
    return { learned, started, taught: all.filter((x) => x.taught).length, total: all.length };
  }, [all, cards]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return all.filter(({ entry, taught }) => {
      if (q && !entry.target.toLowerCase().includes(q) && !entry.native.toLowerCase().includes(q)) {
        return false;
      }
      if (pos && entry.pos !== pos) return false;

      if (filter === 'notyet') return !taught;
      if (filter === 'learned') {
        const card = cards[entry.id];
        return taught && !!card && card.total > 0 && MASTERED.has(masteryLevel(card));
      }
      if (filter === 'new') {
        const card = cards[entry.id];
        return taught && (!card || card.total === 0);
      }
      return true;
    });
  }, [all, query, filter, pos, cards]);

  const posOptions = useMemo(
    () => [...new Set(all.map(({ entry }) => entry.pos).filter(Boolean))] as string[],
    [all],
  );

  return (
    <div className="min-h-dvh pb-16">
      {/* ---------------------------------------------------------- header */}
      <header className="sticky top-0 z-20 glass border-b border-surface-2">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
          <IconButton label="Back to the path" onClick={onBack}>
            <BackIcon />
          </IconButton>
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-xl font-extrabold text-cream">
              {course.flag} {course.name} words
            </h1>
            <p className="text-xs text-lilac-dim">
              {counts.total} words · {counts.taught} taught by this course
            </p>
          </div>
          {course.reference && (
            <Button variant="ghost" onClick={() => setShowGrammar((v) => !v)} className="shrink-0">
              {showGrammar ? 'Words' : 'Rules'}
            </Button>
          )}
        </div>
      </header>

      {showGrammar && course.reference ? (
        <GrammarReference course={course} />
      ) : (
        <main className="mx-auto w-full max-w-3xl px-4 pt-5">
          {/* ------------------------------------------------------ progress */}
          <div className="mb-4 grid grid-cols-3 gap-2">
            <Tally label="Mastered" value={counts.learned} tone="text-mint-300" />
            <Tally label="Started" value={counts.started} tone="text-honey-400" />
            <Tally label="Still ahead" value={counts.total - counts.started} tone="text-lilac-dim" />
          </div>

          {/* -------------------------------------------------------- search */}
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={`Search ${course.name} or English…`}
            autoComplete="off"
            className="w-full rounded-2xl border-2 border-surface-3 bg-surface px-4 py-3 font-semibold
                       text-cream placeholder:text-lilac-dim/60 focus:border-honey-500 focus:outline-none"
          />

          {/* ------------------------------------------------------- filters */}
          <div className="mt-3 flex flex-wrap gap-1.5">
            <FilterChip active={filter === 'all'} onClick={() => setFilter('all')}>
              All
            </FilterChip>
            <FilterChip active={filter === 'learned'} onClick={() => setFilter('learned')}>
              Mastered
            </FilterChip>
            <FilterChip active={filter === 'new'} onClick={() => setFilter('new')}>
              Not started
            </FilterChip>
            <FilterChip active={filter === 'notyet'} onClick={() => setFilter('notyet')}>
              Not taught yet
            </FilterChip>
          </div>

          <div className="mt-2 flex flex-wrap gap-1.5">
            <FilterChip active={pos === null} onClick={() => setPos(null)} small>
              Any type
            </FilterChip>
            {posOptions.map((p) => (
              <FilterChip key={p} active={pos === p} onClick={() => setPos(p)} small>
                {POS_LABEL[p] ?? p}
              </FilterChip>
            ))}
          </div>

          {/* ---------------------------------------------------------- list */}
          <p className="mt-4 text-xs font-bold uppercase tracking-wide text-lilac-dim">
            {rows.length} {rows.length === 1 ? 'word' : 'words'}
          </p>

          <div className="mt-2 space-y-1.5">
            {rows.map(({ entry, taught }, i) => (
              <WordRow
                key={entry.id}
                entry={entry}
                taught={taught}
                mastery={cards[entry.id] ? masteryLevel(cards[entry.id]) : null}
                index={i}
              />
            ))}
          </div>

          {rows.length === 0 && (
            <p className="mt-10 text-center text-lilac-dim">
              Nothing matches that. Try a shorter search.
            </p>
          )}
        </main>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */

function WordRow({
  entry,
  taught,
  mastery,
  index,
}: {
  entry: VocabEntry;
  taught: boolean;
  mastery: MasteryLevel | null;
  index: number;
}) {
  const [open, setOpen] = useState(false);

  return (
    <motion.div
      // Enter-only: a list this long must never wait on an exit animation to
      // let you tap the next row.
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.18, delay: Math.min(index, 12) * 0.012 }}
    >
      <button
        type="button"
        onClick={() => {
          sfx.tap();
          setOpen((v) => !v);
          void speak(entry.target, { rate: 0.9 });
        }}
        className={[
          'w-full rounded-2xl border-2 px-4 py-3 text-left transition-colors',
          taught
            ? 'border-surface-3 bg-surface-2 hover:border-honey-600/60'
            : 'border-dashed border-surface-3 bg-surface/40 hover:border-lilac-dim/50',
        ].join(' ')}
      >
        <div className="flex items-center gap-3">
          <MasteryDot taught={taught} mastery={mastery} />

          <div className="min-w-0 flex-1">
            <p className={`font-display text-lg font-extrabold ${taught ? 'text-cream' : 'text-lilac-dim'}`}>
              {entry.target}
            </p>
            <p className="truncate text-sm text-lilac">{entry.native}</p>
          </div>

          {entry.pos && (
            <Chip className="shrink-0 text-[10px]">{POS_LABEL[entry.pos] ?? entry.pos}</Chip>
          )}
          <span aria-hidden="true" className="shrink-0 text-lilac-dim">
            🔊
          </span>
        </div>

        {open && (entry.note || !taught) && (
          <div className="mt-2 border-t border-surface-3 pt-2">
            {entry.note && <p className="text-sm text-lilac">{entry.note}</p>}
            {!taught && (
              <p className="mt-1 text-xs text-lilac-dim">
                A real word — no lesson teaches it yet. You can still use it.
              </p>
            )}
          </div>
        )}
      </button>
    </motion.div>
  );
}

/**
 * Four states at a glance: not taught, not started, in progress, owned.
 *
 * Colour is never the only signal — each dot carries an aria-label, and the
 * untaught rows are also dashed and dimmed.
 */
function MasteryDot({ taught, mastery }: { taught: boolean; mastery: MasteryLevel | null }) {
  if (!taught) {
    return <span className="h-2.5 w-2.5 shrink-0 rounded-full border border-surface-3" aria-label="not taught yet" />;
  }
  if (!mastery || mastery === 'new') {
    return <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-surface-3" aria-label="not started" />;
  }
  const tone = MASTERED.has(mastery) ? 'bg-mint-400' : mastery === 'familiar' ? 'bg-honey-500' : 'bg-coral-500';
  return <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${tone}`} aria-label={mastery} />;
}

function Tally({ label, value, tone }: { label: string; value: number; tone: string }) {
  return (
    <div className="rounded-2xl border-2 border-surface-3 bg-surface-2 px-3 py-2.5 text-center">
      <p className={`font-display text-xl font-extrabold tabular-nums ${tone}`}>{value}</p>
      <p className="text-[11px] font-bold uppercase tracking-wide text-lilac-dim">{label}</p>
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
  small,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  small?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={() => {
        sfx.tap();
        onClick();
      }}
      className={[
        'rounded-full border-2 font-bold transition-colors',
        small ? 'px-2.5 py-1 text-[11px]' : 'px-3 py-1.5 text-xs',
        active
          ? 'border-honey-500 bg-honey-500/20 text-honey-300'
          : 'border-surface-3 bg-surface-2 text-lilac-dim hover:text-lilac',
      ].join(' ')}
    >
      {children}
    </button>
  );
}

/* -------------------------------------------------------------------------- */

/**
 * The whole grammar, on one screen.
 *
 * Only courses that ship a `reference` get this tab — it exists because Menari's
 * grammar genuinely fits on a page, which is not something you could honestly
 * claim about French.
 */
function GrammarReference({ course }: { course: Course }) {
  const ref = course.reference!;

  return (
    <main className="mx-auto w-full max-w-3xl px-4 pt-5">
      <section>
        <h2 className="font-display text-lg font-extrabold text-honey-400">
          The whole grammar, {ref.rules.length} rules
        </h2>
        <p className="mt-1 text-sm text-lilac-dim">
          There is no second page. Everything else is vocabulary.
        </p>

        <ol className="mt-3 space-y-2">
          {ref.rules.map((r, i) => (
            <li
              key={r.rule}
              className="rounded-2xl border-2 border-surface-3 bg-surface-2 px-4 py-3"
            >
              <div className="flex gap-3">
                <span className="font-display text-sm font-extrabold text-lilac-dim tabular-nums">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <p className="font-bold text-cream">{r.rule}</p>
                  <p className="mt-1">
                    <button
                      type="button"
                      onClick={() => void speak(r.example, { rate: 0.85 })}
                      className="font-display font-extrabold text-honey-300 underline decoration-dotted underline-offset-4"
                    >
                      {r.example}
                    </button>
                    <span className="ml-2 text-sm text-lilac">{r.gloss}</span>
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-8">
        <h2 className="font-display text-lg font-extrabold text-mint-300">Building words</h2>
        <p className="mt-1 text-sm text-lilac-dim">
          {ref.affixes.length} endings. Knowing them lets you read words no lesson has taught you.
        </p>

        <div className="mt-3 space-y-2">
          {ref.affixes.map((a) => (
            <div
              key={a.affix}
              className="flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-2xl border-2 border-surface-3 bg-surface-2 px-4 py-3"
            >
              <span className="font-display text-lg font-extrabold text-mint-300">{a.affix}</span>
              <span className="font-bold text-cream">{a.means}</span>
              <span className="ml-auto text-sm text-lilac">
                <span className="font-display font-extrabold text-honey-300">{a.example}</span>
                <span className="ml-2 text-lilac-dim">{a.gloss}</span>
              </span>
            </div>
          ))}
        </div>
      </section>

      {course.voiceProxy && (
        <section className="mt-8 rounded-2xl border-2 border-dashed border-surface-3 p-4">
          <h3 className="font-display font-extrabold text-lilac">
            Why it is read aloud by a {course.voiceProxy.language} voice
          </h3>
          <p className="mt-1 text-sm text-lilac-dim">{course.voiceProxy.why}</p>
        </section>
      )}
    </main>
  );
}

function BackIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M15 5l-7 7 7 7"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
