import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Course, Lesson, Unit } from '@/content/types';
import { Mascot } from '@/components/mascot/Mascot';
import { Button } from '@/components/ui/Button';
import { BerryIcon, Chip, Hearts, ProgressBar, StreakFlame } from '@/components/ui/Bits';
import {
  useStore,
  MAX_HEARTS,
  levelProgress,
  isNodeComplete,
  nextPartIndex,
  DEFAULT_PASS_MARK,
} from '@/store/useStore';
import { buildAllParts, lessonTypes, partsFor } from '@/lesson/parts';
import { unitTestLength } from '@/lesson/unitTest';
import { sfx } from '@/audio/sfx';
import { useLanguageName } from '@/lib/useCourse';

/* ============================================================================
   PATH / MAP SCREEN
   ----------------------------------------------------------------------------
   A winding vertical trail of lesson nodes. Nodes are locked until the previous
   lesson is finished; when a new one unlocks it animates open. Pim stands on
   the trail beside whatever you should do next.
   ========================================================================== */

interface NodeInfo {
  lesson: Lesson;
  unit: Unit;
  index: number;
  /** `active` covers both "not started" and "partly done" — it's playable. */
  state: 'locked' | 'active' | 'complete';
  stars: number;
  /** How many of this lesson's parts are cleared. */
  partsDone: number;
  /** Total parts for this node — 3 for taught lessons, 1 otherwise. */
  partCount: number;
  /** The part that will open if you tap it, or null when finished. */
  nextPart: number | null;
  attempts: number;
  bestAccuracy: number;
}

/** Horizontal offset for node `i`, tracing a gentle S-curve down the page. */
function offsetFor(i: number): number {
  const pattern = [0, 46, 68, 46, 0, -46, -68, -46];
  return pattern[i % pattern.length];
}

export function PathScreen({
  course,
  onOpenLesson,
  onOpenProfile,
  onOpenPractice,
  onOpenTalk,
  onOpenDictionary,
  onOpenShop,
}: {
  course: Course;
  onOpenLesson: (lesson: Lesson, unit: Unit, partIndex: number) => void;
  onOpenProfile: () => void;
  onOpenPractice: () => void;
  onOpenTalk: () => void;
  onOpenDictionary: () => void;
  onOpenShop: () => void;
}) {
  const lessons = useStore((s) => s.lessons);
  const streak = useStore((s) => s.streak);
  const hearts = useStore((s) => s.hearts);
  const berries = useStore((s) => s.berries);
  const xp = useStore((s) => s.xp);
  const outfit = useStore((s) => s.outfit);

  const [selected, setSelected] = useState<NodeInfo | null>(null);
  const activeRef = useRef<HTMLDivElement>(null);

  /* Build the flat node list with unlock state. Each node unlocks the one after
     it once finished — and "finished" means something different per kind:
     every part cleared for a lesson, one play for a game or review, and a
     passing score for a unit test. Because the test is the last node in a unit,
     that's what gates the whole next unit. */
  const nodes = useMemo<NodeInfo[]>(() => {
    const out: NodeInfo[] = [];
    let unlockedNext = true;
    let i = 0;

    for (const unit of course.units) {
      for (const lesson of unit.lessons) {
        const record = lessons[lesson.id];
        const done = isNodeComplete(lesson, record);
        const state: NodeInfo['state'] = done ? 'complete' : unlockedNext ? 'active' : 'locked';

        out.push({
          lesson,
          unit,
          index: i++,
          state,
          stars: record?.stars ?? 0,
          partsDone: record?.partsDone?.length ?? 0,
          partCount: partsFor(lesson),
          nextPart: nextPartIndex(lesson, record),
          attempts: record?.timesCompleted ?? 0,
          bestAccuracy: record?.bestAccuracy ?? 0,
        });
        unlockedNext = done;
      }
    }
    return out;
  }, [course.units, lessons]);

  const firstActive = nodes.find((n) => n.state === 'active');

  // Scroll the next lesson into view on mount.
  useEffect(() => {
    const t = setTimeout(() => {
      activeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 350);
    return () => clearTimeout(t);
  }, []);

  const level = levelProgress(xp);

  return (
    <div className="relative min-h-dvh">
      {/* ------------------------------------------------------------ HUD */}
      <header className="sticky top-0 z-30 glass border-b border-surface-2">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-2 px-4 py-3">
          <button
            type="button"
            onClick={() => {
              sfx.tap();
              onOpenProfile();
            }}
            className="flex items-center gap-2 rounded-full px-2 py-1 hover:bg-surface-2"
            aria-label="Open profile and stats"
          >
            <StreakFlame streak={streak} />
            <span className="font-display text-lg font-extrabold tabular-nums">{streak}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              sfx.tap();
              onOpenShop();
            }}
            className="flex items-center gap-1.5 rounded-full px-2 py-1 hover:bg-surface-2"
            aria-label="Open shop"
          >
            <BerryIcon />
            <span className="font-display text-lg font-extrabold tabular-nums">{berries}</span>
          </button>

          <Hearts count={hearts} max={MAX_HEARTS} />

          <button
            type="button"
            onClick={() => {
              sfx.tap();
              onOpenProfile();
            }}
            className="flex items-center gap-2 rounded-full bg-surface-2 px-3 py-1.5 hover:bg-surface-3"
            aria-label={`Level ${level.level}, open profile`}
          >
            <span className="font-display text-sm font-extrabold text-honey-400">Lv {level.level}</span>
          </button>
        </div>

        <div className="mx-auto max-w-2xl px-4 pb-2.5">
          <ProgressBar value={level.pct} className="h-2" />
        </div>
      </header>

      {/* ----------------------------------------------------------- trail */}
      <main className="mx-auto w-full max-w-2xl px-4 pt-8 pb-40">
        {course.units.map((unit) => {
          const unitNodes = nodes.filter((n) => n.unit.id === unit.id);
          const unitDone = unitNodes.every((n) => n.state === 'complete');
          const unitStarted = unitNodes.some((n) => n.state !== 'locked');

          return (
            <section key={unit.id} className="mb-6">
              <UnitBanner unit={unit} done={unitDone} locked={!unitStarted} nodes={unitNodes} />

              <div className="relative pt-6">
                {unitNodes.map((node) => (
                  <div
                    key={node.lesson.id}
                    ref={node === firstActive ? activeRef : undefined}
                    className="relative flex justify-center py-3"
                    style={{ transform: `translateX(${offsetFor(node.index)}px)` }}
                  >
                    <PathNode
                      node={node}
                      isNext={node === firstActive}
                      outfit={outfit}
                      onClick={() => {
                        sfx.tap();
                        setSelected(node);
                      }}
                    />
                  </div>
                ))}
              </div>
            </section>
          );
        })}

        {/* ------------------------------------------------------- upcoming */}
        <section className="mt-10 rounded-3xl border-2 border-dashed border-surface-3 p-6">
          <h3 className="font-display text-lg font-extrabold text-lilac">Still to come</h3>
          <p className="mt-1 text-sm text-lilac-dim">
            Units 1–3 are complete and polished. These are next in line.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {course.upcoming.map((u) => (
              <span
                key={u.title}
                className="flex items-center gap-2 rounded-full bg-surface-2 px-3.5 py-2 text-sm font-bold text-lilac-dim"
              >
                <span aria-hidden="true">{u.icon}</span>
                {u.title}
              </span>
            ))}
          </div>
        </section>
      </main>

      {/* ------------------------------------------------- practice button */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-surface-2 glass">
        <div className="mx-auto flex max-w-2xl items-center gap-2 px-4 py-3">
          <Button variant="outline" onClick={onOpenPractice} className="flex-1">
            <span className="flex items-center justify-center gap-2">
              <RefreshIcon /> Review
            </span>
          </Button>
          <Button variant="secondary" onClick={onOpenTalk} className="flex-1">
            <span className="flex items-center justify-center gap-2">
              <ChatIcon /> Talk
            </span>
          </Button>
          <Button variant="outline" onClick={onOpenDictionary} className="flex-1">
            <span className="flex items-center justify-center gap-2">
              <BookIcon /> Words
            </span>
          </Button>
          <Button variant="ghost" onClick={onOpenProfile} className="shrink-0">
            Stats
          </Button>
        </div>
      </div>

      {/* ----------------------------------------------------- lesson sheet */}
      <AnimatePresence>
        {selected && (
          <LessonSheet
            node={selected}
            onClose={() => setSelected(null)}
            onStart={() => {
              const node = selected;
              setSelected(null);
              // A finished node replays its last part for extra practice.
              onOpenLesson(node.lesson, node.unit, node.nextPart ?? node.partCount - 1);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

/* -------------------------------------------------------------------------- */

function UnitBanner({
  unit,
  done,
  locked,
  nodes,
}: {
  unit: Unit;
  done: boolean;
  locked: boolean;
  nodes: NodeInfo[];
}) {
  const completed = nodes.filter((n) => n.state === 'complete').length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.4 }}
      className="relative overflow-hidden rounded-3xl border-2 p-5"
      style={{
        borderColor: locked ? 'var(--color-surface-3)' : `${unit.color}66`,
        background: locked
          ? 'var(--color-surface)'
          : `linear-gradient(135deg, ${unit.color}22, transparent 70%)`,
      }}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p
            className="text-xs font-extrabold uppercase tracking-wider"
            style={{ color: locked ? 'var(--color-lilac-dim)' : unit.color }}
          >
            Unit {unit.index}
          </p>
          <h2 className="mt-0.5 font-display text-2xl font-extrabold text-cream">{unit.title}</h2>
          <p className="mt-1 text-sm text-lilac">{unit.description}</p>
        </div>
        <span className="shrink-0 text-4xl" aria-hidden="true">
          {unit.icon}
        </span>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <ProgressBar
          value={completed / nodes.length}
          color={unit.color}
          className="h-2.5 flex-1"
          celebrate={done}
        />
        <span className="shrink-0 text-xs font-extrabold text-lilac-dim tabular-nums">
          {completed}/{nodes.length}
        </span>
        {done && <Chip tone="mint">Complete</Chip>}
      </div>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */

function PathNode({
  node,
  isNext,
  outfit,
  onClick,
}: {
  node: NodeInfo;
  isNext: boolean;
  outfit: ReturnType<typeof useStore.getState>['outfit'];
  onClick: () => void;
}) {
  const { lesson, unit, state, stars } = node;
  const locked = state === 'locked';
  const complete = state === 'complete';

  const kindRing =
    lesson.kind === 'review'
      ? '#ffcb6e'
      : lesson.kind === 'story'
        ? '#ff7ea8'
        : lesson.kind === 'game'
          ? '#7cc4ff'
          : lesson.kind === 'test'
            ? '#4fe0b5'
            : unit.color;

  return (
    <div className="relative flex flex-col items-center">
      {isNext && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="absolute -top-11 z-10 whitespace-nowrap rounded-full bg-honey-500 px-3.5 py-1.5
                     text-xs font-extrabold uppercase tracking-wider text-ink shadow-lg"
        >
          Start here
          <span className="absolute left-1/2 top-full -translate-x-1/2 border-6 border-transparent border-t-honey-500" />
        </motion.div>
      )}

      {/* Pim stands beside the next lesson */}
      {isNext && (
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4, type: 'spring', stiffness: 200, damping: 20 }}
          className="pointer-events-none absolute -left-24 top-1 hidden sm:block"
        >
          <Mascot mood="idle" outfit={outfit} size={82} />
        </motion.div>
      )}

      {/* Ring of part segments around the node. */}
      {!locked && node.partCount > 1 && (
        <PartRing done={node.partsDone} total={node.partCount} color={kindRing} />
      )}

      <motion.button
        type="button"
        onClick={onClick}
        initial={{ scale: 0.7, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true, margin: '-40px' }}
        transition={{ type: 'spring', stiffness: 320, damping: 20 }}
        whileTap={{ scale: 0.92, y: 3 }}
        whileHover={locked ? undefined : { scale: 1.06, y: -2 }}
        aria-label={
          locked
            ? `${lesson.title} (locked)`
            : node.partCount > 1
              ? `${lesson.title} — ${node.partsDone} of ${node.partCount} parts done`
              : `${lesson.title} — ${complete ? 'done' : 'not done'}`
        }
        className="relative grid h-[76px] w-[76px] place-items-center rounded-full border-b-[6px] transition-colors"
        style={{
          background: locked ? 'var(--color-surface)' : complete ? kindRing : 'var(--color-surface-2)',
          borderColor: locked ? 'var(--color-surface-2)' : shade(kindRing),
          boxShadow: isNext ? `0 0 0 5px ${kindRing}33, 0 0 28px ${kindRing}55` : 'none',
        }}
      >
        {/* pulsing halo on the next lesson */}
        {isNext && (
          <motion.span
            className="absolute inset-0 rounded-full"
            style={{ border: `3px solid ${kindRing}` }}
            initial={{ opacity: 0.7, scale: 1 }}
            animate={{ opacity: 0, scale: 1.45 }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
          />
        )}

        <span className={`text-3xl ${locked ? 'opacity-25 grayscale' : ''}`} aria-hidden="true">
          {locked ? '🔒' : lesson.icon}
        </span>

        {/* stars earned */}
        {complete && stars > 0 && (
          <span className="absolute -bottom-2.5 flex gap-0.5 rounded-full bg-ink px-1.5 py-0.5">
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.1 + i * 0.08, type: 'spring', stiffness: 500 }}
                className={`text-[9px] ${i < stars ? 'text-honey-400' : 'text-surface-3'}`}
              >
                ★
              </motion.span>
            ))}
          </span>
        )}
      </motion.button>

      <p
        className={`mt-3 max-w-[8.5rem] text-center text-xs font-extrabold ${
          locked ? 'text-lilac-dim/50' : 'text-lilac'
        }`}
      >
        {lesson.title}
      </p>

      {!locked && !complete && node.partCount > 1 && (
        <p className="text-[10px] font-extrabold uppercase tracking-wider text-lilac-dim">
          {node.partsDone}/{node.partCount} parts
        </p>
      )}
      {!locked && lesson.kind === 'test' && !complete && node.attempts > 0 && (
        <p className="text-[10px] font-extrabold uppercase tracking-wider text-coral-300">
          Best {Math.round(node.bestAccuracy * 100)}%
        </p>
      )}
    </div>
  );
}

/**
 * Segmented progress ring showing how many parts of a lesson are cleared.
 * Drawn as arcs with a gap between them so 1/3 and 2/3 are distinguishable at a
 * glance, rather than a continuous sweep that's hard to read at this size.
 */
function PartRing({ done, total, color }: { done: number; total: number; color: string }) {
  const size = 92;
  const r = 42;
  const c = 2 * Math.PI * r;
  const gap = 7;
  const seg = c / total - gap;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2"
      aria-hidden="true"
    >
      <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
        {Array.from({ length: total }, (_, i) => (
          <motion.circle
            key={i}
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={i < done ? color : 'var(--color-surface-3)'}
            strokeWidth={4}
            strokeLinecap="round"
            strokeDasharray={`${seg} ${c - seg}`}
            strokeDashoffset={-(i * (c / total)) - gap / 2}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 + i * 0.08 }}
          />
        ))}
      </g>
    </svg>
  );
}

/* -------------------------------------------------------------------------- */

function LessonSheet({
  node,
  onClose,
  onStart,
}: {
  node: NodeInfo;
  onClose: () => void;
  onStart: () => void;
}) {
  const { lesson, unit, state, stars } = node;
  const locked = state === 'locked';
  const record = useStore((s) => s.lessons[lesson.id]);
  const language = useLanguageName();

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="absolute inset-0 bg-ink/80 backdrop-blur-sm" onClick={onClose} />

      <motion.div
        role="dialog"
        aria-modal="true"
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', stiffness: 340, damping: 34 }}
        className="relative w-full max-w-md rounded-t-3xl border-t-2 border-surface-3 bg-surface p-6
                   sm:rounded-3xl sm:border-2"
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-surface-3 sm:hidden" />

        <div className="flex items-start gap-4">
          <div
            className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl text-3xl"
            style={{ background: `${unit.color}22`, border: `2px solid ${unit.color}55` }}
          >
            {locked ? '🔒' : lesson.icon}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <Chip tone={KIND_TONE[lesson.kind]}>
                {lesson.kind === 'lesson' ? `Unit ${unit.index}` : KIND_LABEL[lesson.kind]}
              </Chip>
              {stars > 0 && (
                <span className="text-sm text-honey-400">
                  {'★'.repeat(stars)}
                  <span className="text-surface-3">{'★'.repeat(3 - stars)}</span>
                </span>
              )}
            </div>
            <h3 className="mt-1.5 font-display text-2xl font-extrabold" lang="fr">
              {lesson.title}
            </h3>
            <p className="mt-0.5 text-sm text-lilac">{lesson.subtitle}</p>
          </div>
        </div>

        {locked ? (
          <p className="mt-5 rounded-2xl bg-surface-2 p-4 text-sm text-lilac">
            Finish the lesson before this one to unlock it.
          </p>
        ) : (
          <>
            {record && (
              <div className="mt-5 flex gap-4 rounded-2xl bg-surface-2 p-4 text-sm">
                <div>
                  <p className="text-lilac-dim">Best accuracy</p>
                  <p className="font-display text-xl font-extrabold text-mint-300">
                    {Math.round(record.bestAccuracy * 100)}%
                  </p>
                </div>
                <div>
                  <p className="text-lilac-dim">Completed</p>
                  <p className="font-display text-xl font-extrabold text-cream">
                    {record.timesCompleted}×
                  </p>
                </div>
              </div>
            )}

            {/* --- game and test get their own briefing --- */}
            {lesson.kind === 'game' && (
              <div className="mt-5 rounded-2xl border-2 border-berry-600/50 bg-berry-500/10 p-4">
                <p className="text-xs font-extrabold uppercase tracking-wider text-berry-300">
                  Arcade
                </p>
                <p className="mt-1 text-sm text-lilac">
                  Sixty seconds, three lives. Catch the berry carrying the {language} word that
                  matches the meaning at the top, and let the wrong ones fall. It pulls the words
                  you're weakest on, so it counts as real practice.
                </p>
              </div>
            )}

            {lesson.kind === 'test' && (
              <div className="mt-5 rounded-2xl border-2 border-honey-600/50 bg-honey-500/10 p-4">
                <p className="text-xs font-extrabold uppercase tracking-wider text-honey-400">
                  Unit test
                </p>
                <p className="mt-1 text-sm text-lilac">
                  {unitTestLength(unit)} questions drawn from the whole unit, with no hints. Score{' '}
                  <strong className="text-cream">
                    {Math.round((lesson.passMark ?? DEFAULT_PASS_MARK) * 100)}%
                  </strong>{' '}
                  or better to unlock Unit {unit.index + 1}. You can retake it as often as you like,
                  and each attempt draws a fresh paper.
                </p>
                {node.attempts > 0 && node.state !== 'complete' && (
                  <p className="mt-2 text-sm font-extrabold text-coral-300">
                    Best so far: {Math.round(node.bestAccuracy * 100)}% over {node.attempts}{' '}
                    {node.attempts === 1 ? 'attempt' : 'attempts'}
                  </p>
                )}
              </div>
            )}

            {/* --- parts --- */}
            <div className={`mt-5 space-y-2 ${node.partCount > 1 ? '' : 'hidden'}`}>
              {buildAllParts(lesson).map((p) => {
                const cleared = (record?.partsDone ?? []).includes(p.index);
                const isNext = node.nextPart === p.index;
                return (
                  <div
                    key={p.index}
                    className={`flex items-center gap-3 rounded-2xl border-2 px-4 py-3 ${
                      cleared
                        ? 'border-mint-600/50 bg-mint-400/10'
                        : isNext
                          ? 'border-honey-600/60 bg-honey-500/10'
                          : 'border-surface-3 bg-surface-2'
                    }`}
                  >
                    <span
                      className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-extrabold ${
                        cleared ? 'bg-mint-400 text-ink' : 'bg-surface-3 text-lilac'
                      }`}
                    >
                      {cleared ? '✓' : p.index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-extrabold text-cream">{p.title}</p>
                      <p className="text-xs text-lilac-dim">
                        {p.subtitle} · {p.exercises.length} exercises
                      </p>
                    </div>
                    {isNext && <Chip tone="honey">Next</Chip>}
                  </div>
                );
              })}
            </div>

            <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold text-lilac-dim">
              {lesson.grammar && <Chip tone="honey">Grammar note</Chip>}
              {lesson.culture && <Chip tone="berry">Culture tip</Chip>}
              {lesson.exercises.length > 0 && (
                <Chip>{lessonTypes(lesson).length} exercise types</Chip>
              )}
            </div>

            <Button size="lg" fullWidth className="mt-6" onClick={onStart}>
              {startLabel(lesson.kind, node)}
            </Button>
          </>
        )}

        <Button variant="ghost" fullWidth className="mt-2" onClick={onClose}>
          Close
        </Button>
      </motion.div>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */

const KIND_LABEL: Record<Lesson['kind'], string> = {
  lesson: 'Lesson',
  story: 'Story',
  review: 'Review',
  game: 'Game',
  test: 'Unit test',
};

const KIND_TONE: Record<Lesson['kind'], 'neutral' | 'honey' | 'mint' | 'berry' | 'sky'> = {
  lesson: 'neutral',
  story: 'berry',
  review: 'honey',
  game: 'sky',
  test: 'mint',
};

function startLabel(kind: Lesson['kind'], node: NodeInfo): string {
  if (kind === 'game') return node.attempts > 0 ? 'Play again' : 'Play Berry Drop';
  if (kind === 'test') {
    if (node.state === 'complete') return 'Retake the test';
    return node.attempts > 0 ? 'Try the test again' : 'Take the test';
  }
  if (kind === 'review') return node.attempts > 0 ? 'Review again' : 'Start review';
  if (node.nextPart === null) return 'Practise again';
  return node.partsDone === 0 ? 'Start Part 1' : `Continue · Part ${node.nextPart + 1}`;
}

/** Darkens a hex colour for the 3D button lip. */
function shade(hex: string, amount = 0.35): string {
  const n = hex.replace('#', '');
  const rgb = [0, 2, 4].map((i) => parseInt(n.slice(i, i + 2), 16));
  return `#${rgb.map((v) => Math.round(v * (1 - amount)).toString(16).padStart(2, '0')).join('')}`;
}

function ChatIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M20 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 14-5z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BookIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 5.5A1.5 1.5 0 015.5 4H10a2 2 0 012 2v13a2 2 0 00-2-2H5.5A1.5 1.5 0 014 15.5v-10zM20 5.5A1.5 1.5 0 0018.5 4H14a2 2 0 00-2 2v13a2 2 0 012-2h4.5a1.5 1.5 0 001.5-1.5v-10z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function RefreshIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M20 11a8 8 0 1 0-.6 4"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M20 4v7h-7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
