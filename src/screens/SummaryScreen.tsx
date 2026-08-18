import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import type { LessonResult } from './LessonScreen';
import { Mascot } from '@/components/mascot/Mascot';
import { Button } from '@/components/ui/Button';
import { AnimatedNumber, BerryIcon, Confetti, StreakFlame } from '@/components/ui/Bits';
import { useStore, DAILY_GOALS, levelProgress, todayKey } from '@/store/useStore';
import type { Achievement } from '@/store/useStore';
import { sfx } from '@/audio/sfx';
import { PARTS_PER_LESSON } from '@/lesson/parts';
import { TappableText } from '@/components/WordPopover';

/* ============================================================================
   END-OF-LESSON SUMMARY
   ----------------------------------------------------------------------------
   Staged reveal: mascot lands, then the stat tiles pop in one by one, then the
   XP counter ticks up, then any achievements slide in. Each stage is timed to
   the sound effect so the whole thing feels choreographed rather than dumped.
   ========================================================================== */

export function SummaryScreen({
  result,
  outcome,
  isPractice,
  onContinue,
}: {
  result: LessonResult;
  outcome: {
    leveledUp: boolean;
    newAchievements: Achievement[];
    streakExtended: boolean;
    lessonMastered: boolean;
    partsDone: number;
  };
  isPractice: boolean;
  onContinue: () => void;
}) {
  const [stage, setStage] = useState(0);
  const streak = useStore((s) => s.streak);
  const xp = useStore((s) => s.xp);
  const dailyGoal = useStore((s) => s.dailyGoal);
  const today = useStore((s) => s.days[todayKey()]);

  const accuracyPct = Math.round(result.accuracy * 100);
  const minutes = Math.max(1, Math.round(result.timeMs / 60000));
  const level = levelProgress(xp);
  const goalXp = DAILY_GOALS[dailyGoal].xp;
  const goalProgress = Math.min(1, (today?.xp ?? 0) / goalXp);
  const goalMet = (today?.xp ?? 0) >= goalXp;

  useEffect(() => {
    sfx.fanfare();
    const timers = [
      setTimeout(() => setStage(1), 500),
      setTimeout(() => setStage(2), 1000),
      setTimeout(() => setStage(3), 1700),
    ];
    if (outcome.leveledUp) timers.push(setTimeout(() => sfx.levelUp(), 2100));
    return () => timers.forEach(clearTimeout);
  }, [outcome.leveledUp]);

  const perfect = result.missed.length === 0;
  const isGame = result.gameScore != null;
  const passMark = result.passMark ?? 0.75;
  const passed = result.isTest ? result.accuracy >= passMark : true;

  return (
    <div className="relative flex min-h-dvh flex-col px-5 py-8">
      <Confetti count={perfect ? 110 : 70} />

      <div className="mx-auto flex w-full max-w-lg flex-1 flex-col">
        {/* ------------------------------------------------------- mascot */}
        <motion.div
          initial={{ scale: 0.3, y: -60, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 240, damping: 16 }}
          className="text-center"
        >
          <Mascot mood={result.isTest && !passed ? 'sad' : 'cheer'} size={170} className="mx-auto" />
          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-2 font-display text-4xl font-extrabold"
            style={{
              background: 'linear-gradient(100deg, #ffcb6e, #ff7ea8)',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
            }}
          >
            {result.isTest
              ? passed
                ? 'Test passed!'
                : 'Not quite yet'
              : isGame
                ? 'Nice round!'
                : outcome.lessonMastered
                  ? 'Lesson mastered!'
                  : perfect
                    ? 'Flawless!'
                    : isPractice
                      ? 'Review complete!'
                      : 'Part complete!'}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.42 }}
            className="mt-1 text-lilac"
          >
            {result.isTest
              ? passed
                ? 'The next unit is open. Well earned.'
                : `You need ${Math.round(passMark * 100)}% to pass. Practise the words you missed and take it again — you get a fresh paper each time.`
              : isGame
                ? `${result.gameScore} points, best combo ${result.gameBestCombo}×. Every berry counted as real practice.`
                : outcome.lessonMastered
                  ? 'All three parts cleared. The next lesson is open.'
                  : perfect
                    ? 'Not a single mistake. Pim is beside himself.'
                    : result.accuracy >= 0.8
                      ? 'Strong work — a couple to tidy up.'
                      : 'Good effort. These will come back for review.'}
          </motion.p>
        </motion.div>

        {/* --------------------------------------------- test pass/fail bar */}
        {result.isTest && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45 }}
            className={`mt-5 rounded-2xl border-2 p-4 ${
              passed ? 'border-mint-600 bg-mint-400/10' : 'border-coral-600 bg-coral-500/10'
            }`}
          >
            <div className="flex items-baseline justify-between text-sm font-extrabold">
              <span className={passed ? 'text-mint-300' : 'text-coral-300'}>
                {Math.round(result.accuracy * 100)}%
              </span>
              <span className="text-lilac-dim">pass mark {Math.round(passMark * 100)}%</span>
            </div>
            <div className="relative mt-2 h-3 overflow-hidden rounded-full bg-surface-2">
              <motion.div
                className={`h-full rounded-full ${passed ? 'bg-mint-400' : 'bg-coral-500'}`}
                initial={{ width: 0 }}
                animate={{ width: `${result.accuracy * 100}%` }}
                transition={{ type: 'spring', stiffness: 90, damping: 18, delay: 0.2 }}
              />
              {/* the bar the learner has to clear */}
              <span
                className="absolute inset-y-0 w-0.5 bg-cream"
                style={{ left: `${passMark * 100}%` }}
              />
            </div>
          </motion.div>
        )}

        {/* ---------------------------------------------------- part pips */}
        {!isPractice && !result.isTest && !isGame && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mt-5 flex items-center justify-center gap-2"
          >
            {Array.from({ length: PARTS_PER_LESSON }, (_, i) => (
              <motion.span
                key={i}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.55 + i * 0.1, type: 'spring', stiffness: 420, damping: 18 }}
                className={`h-2.5 rounded-full transition-colors ${
                  i < outcome.partsDone ? 'w-10 bg-mint-400' : 'w-6 bg-surface-3'
                }`}
              />
            ))}
            <span className="ml-2 text-xs font-extrabold uppercase tracking-wider text-lilac-dim">
              {outcome.partsDone}/{PARTS_PER_LESSON} parts
            </span>
          </motion.div>
        )}

        {/* -------------------------------------------------------- tiles */}
        <div className="mt-7 grid grid-cols-3 gap-3">
          <StatTile
            show={stage >= 1}
            delay={0}
            label="XP earned"
            value={<AnimatedNumber value={result.xp} sound duration={0.9} />}
            color="#ffb84d"
            icon="⚡"
          />
          <StatTile
            show={stage >= 1}
            delay={0.12}
            label="Accuracy"
            value={
              <>
                <AnimatedNumber value={accuracyPct} duration={0.9} />%
              </>
            }
            color={accuracyPct >= 85 ? '#4fe0b5' : accuracyPct >= 60 ? '#ffb84d' : '#ff7a7a'}
            icon="🎯"
          />
          <StatTile
            show={stage >= 1}
            delay={0.24}
            label="Time"
            value={`${minutes}m`}
            color="#7cc4ff"
            icon="⏱️"
          />
        </div>

        {/* --------------------------------------------------- daily goal */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={stage >= 2 ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.4 }}
          className="mt-4 rounded-2xl border-2 border-surface-3 bg-surface p-4"
        >
          <div className="flex items-center justify-between text-sm">
            <span className="font-extrabold text-cream">Daily goal</span>
            <span className="font-bold text-lilac tabular-nums">
              {today?.xp ?? 0} / {goalXp} XP
            </span>
          </div>
          <div className="mt-2 h-3 overflow-hidden rounded-full bg-surface-2">
            <motion.div
              className="h-full rounded-full"
              style={{ background: goalMet ? '#4fe0b5' : '#ffb84d' }}
              initial={{ width: 0 }}
              animate={stage >= 2 ? { width: `${goalProgress * 100}%` } : {}}
              transition={{ type: 'spring', stiffness: 90, damping: 18, delay: 0.15 }}
            />
          </div>
          {goalMet && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.7 }}
              className="mt-2 text-sm font-extrabold text-mint-300"
            >
              🎉 Daily goal hit!
            </motion.p>
          )}
        </motion.div>

        {/* --------------------------------------------------- streak/level */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={stage >= 2 ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.4, delay: 0.1 }}
          className="mt-3 grid grid-cols-2 gap-3"
        >
          <div className="flex items-center gap-3 rounded-2xl border-2 border-surface-3 bg-surface p-4">
            <StreakFlame streak={streak} size={32} />
            <div>
              <p className="font-display text-2xl leading-none font-extrabold">{streak}</p>
              <p className="text-xs text-lilac-dim">
                day streak{outcome.streakExtended ? ' · +1' : ''}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3 rounded-2xl border-2 border-surface-3 bg-surface p-4">
            <BerryIcon size={30} />
            <div>
              <p className="font-display text-2xl leading-none font-extrabold">
                +{isPractice ? 5 : perfect ? 15 : 10}
              </p>
              <p className="text-xs text-lilac-dim">berries</p>
            </div>
          </div>
        </motion.div>

        {/* ------------------------------------------------------ level up */}
        {outcome.leveledUp && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={stage >= 3 ? { opacity: 1, scale: 1 } : {}}
            transition={{ type: 'spring', stiffness: 300, damping: 18 }}
            className="mt-3 overflow-hidden rounded-2xl border-2 border-honey-600 bg-gradient-to-r from-honey-500/25 to-berry-500/25 p-4 text-center"
          >
            <p className="font-display text-2xl font-extrabold text-honey-300">
              Level {level.level}!
            </p>
            <p className="text-sm text-lilac">You levelled up.</p>
          </motion.div>
        )}

        {/* --------------------------------------------------- achievements */}
        {outcome.newAchievements.length > 0 && (
          <div className="mt-3 space-y-2">
            {outcome.newAchievements.map((a, i) => (
              <motion.div
                key={a.id}
                initial={{ opacity: 0, x: -30 }}
                animate={stage >= 3 ? { opacity: 1, x: 0 } : {}}
                transition={{ delay: i * 0.15, type: 'spring', stiffness: 300, damping: 22 }}
                className="flex items-center gap-3 rounded-2xl border-2 border-berry-600/50 bg-berry-500/10 p-4"
              >
                <span className="text-3xl" aria-hidden="true">
                  {a.icon}
                </span>
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-berry-300">
                    Achievement unlocked
                  </p>
                  <p className="font-display text-lg font-extrabold text-cream">{a.title}</p>
                  <p className="text-sm text-lilac-dim">{a.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* ------------------------------------------------------- missed */}
        {result.missed.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 18 }}
            animate={stage >= 3 ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.4 }}
            className="mt-4 rounded-2xl border-2 border-surface-3 bg-surface p-4"
          >
            <h3 className="font-display text-lg font-extrabold text-cream">
              Worth another look ({result.missed.length})
            </h3>
            <p className="mb-3 text-xs text-lilac-dim">
              These are already queued for spaced review.
            </p>
            <ul className="space-y-2">
              {result.missed.slice(0, 6).map((m, i) => (
                <motion.li
                  key={i}
                  initial={{ opacity: 0, x: -12 }}
                  animate={stage >= 3 ? { opacity: 1, x: 0 } : {}}
                  transition={{ delay: 0.1 + i * 0.06 }}
                  className="flex flex-wrap items-baseline justify-between gap-2 rounded-xl bg-surface-2 px-3 py-2"
                >
                  <TappableText text={m.prompt} className="text-sm font-bold text-cream" />
                  <span className="text-sm text-lilac-dim">{m.answer}</span>
                </motion.li>
              ))}
            </ul>
          </motion.section>
        )}
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={stage >= 2 ? { opacity: 1, y: 0 } : {}}
        className="mx-auto mt-6 w-full max-w-lg"
      >
        <Button size="lg" fullWidth onClick={onContinue}>
          Continue
        </Button>
      </motion.div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */

function StatTile({
  show,
  delay,
  label,
  value,
  color,
  icon,
}: {
  show: boolean;
  delay: number;
  label: string;
  value: React.ReactNode;
  color: string;
  icon: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.6, y: 20 }}
      animate={show ? { opacity: 1, scale: 1, y: 0 } : {}}
      transition={{ type: 'spring', stiffness: 340, damping: 20, delay }}
      className="rounded-2xl border-2 p-3 text-center"
      style={{ borderColor: `${color}55`, background: `${color}14` }}
    >
      <div className="text-xl" aria-hidden="true">
        {icon}
      </div>
      <p className="font-display text-2xl font-extrabold tabular-nums" style={{ color }}>
        {value}
      </p>
      <p className="text-[10px] font-extrabold uppercase tracking-wider text-lilac-dim">{label}</p>
    </motion.div>
  );
}
