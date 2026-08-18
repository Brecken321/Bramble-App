import { motion } from 'framer-motion';
import { useMemo } from 'react';
import type { Course, Lesson } from '@/content/types';
import { vocabIndex } from '@/content';
import { Mascot } from '@/components/mascot/Mascot';
import { Button, IconButton } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Bits';
import { useStore } from '@/store/useStore';
import { buildPracticeSession, weakestCards } from '@/lesson/practice';
import { formatDue, masteryLevel, MASTERY_META, strength } from '@/lib/srs';

/* ============================================================================
   PRACTICE / REVIEW SCREEN
   ----------------------------------------------------------------------------
   Shows what the scheduler thinks is weak and what's due, then builds a session
   targeting exactly those items.
   ========================================================================== */

export function PracticeScreen({
  course,
  onBack,
  onStart,
}: {
  course: Course;
  onBack: () => void;
  onStart: (lesson: Lesson) => void;
}) {
  const cards = useStore((s) => s.cards);
  const lessons = useStore((s) => s.lessons);

  const vocab = useMemo(() => vocabIndex(course), [course]);
  const now = Date.now();

  const plan = useMemo(
    () => buildPracticeSession(course, cards, new Set(Object.keys(lessons)), now),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [course, cards, lessons],
  );

  const weakest = useMemo(() => weakestCards(cards, 10, now), [cards]);
  const cardList = Object.values(cards).filter((c) => c.total > 0);
  const dueNow = cardList.filter((c) => c.dueAt <= now).length;

  const counts = useMemo(() => {
    const acc: Record<string, number> = {};
    for (const c of cardList) {
      const level = masteryLevel(c, now);
      acc[level] = (acc[level] ?? 0) + 1;
    }
    return acc;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cards]);

  return (
    <div className="mx-auto min-h-dvh w-full max-w-2xl px-5 py-6">
      <header className="flex items-center gap-3">
        <IconButton label="Back to path" onClick={onBack}>
          <BackIcon />
        </IconButton>
        <h1 className="font-display text-2xl font-extrabold">Review</h1>
      </header>

      {cardList.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-16 text-center"
        >
          <Mascot mood="thinking" size={150} className="mx-auto" />
          <h2 className="mt-4 font-display text-2xl font-extrabold">Nothing to review yet</h2>
          <p className="mx-auto mt-2 max-w-sm text-lilac">
            Finish a lesson first. Every word you meet gets its own review schedule, and Pim will
            bring it back right before you'd forget it.
          </p>
          <Button className="mt-6" onClick={onBack}>
            Back to the path
          </Button>
        </motion.div>
      ) : (
        <>
          {/* ------------------------------------------------------ hero */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="mt-5 overflow-hidden rounded-3xl border-2 border-honey-600/50
                       bg-gradient-to-br from-honey-500/20 to-berry-500/10 p-6"
          >
            <div className="flex items-center gap-4">
              <Mascot mood={dueNow > 0 ? 'thinking' : 'happy'} size={96} still />
              <div>
                <p className="font-display text-4xl font-extrabold text-honey-300 tabular-nums">
                  {dueNow}
                </p>
                <p className="text-sm font-bold text-lilac">
                  {dueNow === 1 ? 'word is due' : 'words are due'} for review
                </p>
                <p className="mt-1 text-xs text-lilac-dim">
                  {cardList.length} words tracked in total
                </p>
              </div>
            </div>

            <Button
              size="lg"
              fullWidth
              className="mt-5"
              disabled={!plan}
              onClick={() => plan && onStart(plan.lesson)}
            >
              {dueNow > 0 ? 'Start review' : 'Practise weak words'}
            </Button>
            {!plan && (
              <p className="mt-2 text-center text-xs text-lilac-dim">
                Complete a lesson to unlock review material.
              </p>
            )}
          </motion.div>

          {/* -------------------------------------------------- mastery */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08 }}
            className="mt-5 rounded-3xl border-2 border-surface-3 bg-surface p-5"
          >
            <h2 className="font-display text-lg font-extrabold">Your vocabulary</h2>

            <div className="mt-3 flex h-4 overflow-hidden rounded-full bg-surface-2">
              {(['learning', 'familiar', 'strong', 'mastered'] as const).map((level) => {
                const n = counts[level] ?? 0;
                if (!n) return null;
                return (
                  <motion.div
                    key={level}
                    initial={{ width: 0 }}
                    animate={{ width: `${(n / cardList.length) * 100}%` }}
                    transition={{ duration: 0.7, ease: 'easeOut' }}
                    style={{ background: MASTERY_META[level].color }}
                    title={`${MASTERY_META[level].label}: ${n}`}
                  />
                );
              })}
            </div>

            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs font-bold">
              {(['learning', 'familiar', 'strong', 'mastered'] as const).map((level) => (
                <span key={level} className="flex items-center gap-1.5 text-lilac-dim">
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{ background: MASTERY_META[level].color }}
                  />
                  {MASTERY_META[level].label} · {counts[level] ?? 0}
                </span>
              ))}
            </div>
          </motion.section>

          {/* ---------------------------------------------------- weakest */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.16 }}
            className="mt-5 mb-10 rounded-3xl border-2 border-surface-3 bg-surface p-5"
          >
            <h2 className="font-display text-lg font-extrabold">Needs the most work</h2>
            <p className="mb-3 text-xs text-lilac-dim">
              Ranked by how likely you are to have forgotten them right now.
            </p>

            <ul className="space-y-2">
              {weakest.map((card, i) => {
                const entry = vocab.get(card.vocabId);
                if (!entry) return null;
                const s = strength(card, now);

                return (
                  <motion.li
                    key={card.vocabId}
                    initial={{ opacity: 0, x: -14 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * i }}
                    className="rounded-2xl bg-surface-2 p-3"
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="font-display font-extrabold text-cream" lang="fr">
                        {entry.target}
                      </span>
                      <span className="shrink-0 text-xs text-lilac-dim">{formatDue(card, now)}</span>
                    </div>
                    <p className="text-sm text-lilac">{entry.native}</p>

                    <div className="mt-2 flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-ink-2">
                        <motion.div
                          className="h-full rounded-full"
                          style={{ background: MASTERY_META[masteryLevel(card, now)].color }}
                          initial={{ width: 0 }}
                          animate={{ width: `${s * 100}%` }}
                          transition={{ duration: 0.6, delay: 0.1 + i * 0.04 }}
                        />
                      </div>
                      <span className="w-20 shrink-0 text-right text-[10px] font-extrabold uppercase tracking-wider text-lilac-dim">
                        {card.correct}/{card.total} right
                      </span>
                    </div>

                    {entry.note && (
                      <p className="mt-2 border-l-2 border-surface-3 pl-2 text-xs text-lilac-dim">
                        {entry.note}
                      </p>
                    )}
                  </motion.li>
                );
              })}
            </ul>

            {weakest.length === 0 && (
              <div className="py-6 text-center">
                <Chip tone="mint">Everything is strong right now</Chip>
              </div>
            )}
          </motion.section>
        </>
      )}
    </div>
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
