import { motion } from 'framer-motion';
import { useState } from 'react';
import type { Course } from '@/content/types';
import { Mascot } from '@/components/mascot/Mascot';
import { Button } from '@/components/ui/Button';
import { DAILY_GOALS, useStore, type DailyGoal } from '@/store/useStore';
import { primeAudio, sfx } from '@/audio/sfx';
import { Wordmark } from '@/components/Wordmark';
import { COURSES } from '@/content';

/* ============================================================================
   LANDING / ONBOARDING
   ----------------------------------------------------------------------------
   Three short steps: welcome → name → daily goal. Doubles as the place we prime
   the AudioContext, since browsers require a user gesture before any sound.
   ========================================================================== */

export function LandingScreen({ course, onStart }: { course: Course; onStart: () => void }) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [goal, setGoal] = useState<DailyGoal>('regular');

  const setLearnerName = useStore((s) => s.setLearnerName);
  const setCourse = useStore((s) => s.setCourse);
  const setDailyGoal = useStore((s) => s.setDailyGoal);
  const setOnboarded = useStore((s) => s.setOnboarded);

  const next = () => {
    primeAudio();
    sfx.tap();
    setStep((s) => s + 1);
  };

  const finish = () => {
    setLearnerName(name.trim() || 'friend');
    setDailyGoal(goal);
    setOnboarded(true);
    sfx.unlock();
    onStart();
  };

  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden px-6 py-10">
      {/* floating brambles in the background */}
      <BackgroundDrift />

      <div className="relative z-10 w-full max-w-md">
        {step === 0 && (
          <motion.div
            key="welcome"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="text-center"
          >
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 220, damping: 18, delay: 0.1 }}
            >
              <Mascot mood="happy" size={190} className="mx-auto" />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.35 }}
            >
              <Wordmark className="mx-auto mt-4" />
              <p className="mt-4 text-lg leading-relaxed text-lilac">
                Learn a language along the winding path. Real speaking, real listening, and a hedgehog
                who is unreasonably proud of you.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="mt-8 space-y-3"
            >
              <p className="text-xs font-extrabold uppercase tracking-wider text-lilac-dim">
                Choose a language
              </p>

              {COURSES.map((c) => {
                const active = c.id === course.id;
                return (
                  <motion.button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      sfx.select();
                      setCourse(c.id);
                    }}
                    whileTap={{ scale: 0.98 }}
                    className={`btn-3d flex w-full items-center gap-3 p-4 text-left normal-case ${
                      active
                        ? 'border-honey-700 bg-honey-500/20 ring-2 ring-honey-500'
                        : 'border-surface-3 bg-surface hover:bg-surface-2'
                    }`}
                  >
                    <span className="text-3xl" aria-hidden="true">
                      {c.flag}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-lg font-extrabold text-cream">
                        {c.name}{' '}
                        <span className="text-sm font-bold text-lilac-dim">{c.nativeName}</span>
                      </span>
                      <span className="block text-sm text-lilac-dim">{c.blurb}</span>
                    </span>
                    {active && <span className="shrink-0 text-honey-400">✓</span>}
                  </motion.button>
                );
              })}

              <Button size="lg" fullWidth onClick={next}>
                Get started
              </Button>
            </motion.div>
          </motion.div>
        )}

        {step === 1 && (
          <motion.div
            key="name"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35 }}
          >
            <Mascot mood="thinking" size={140} className="mx-auto" />
            <h2 className="mt-4 text-center font-display text-3xl font-extrabold">
              What should Pim call you?
            </h2>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && next()}
              placeholder="Your name"
              maxLength={24}
              autoFocus
              className="mt-6 w-full rounded-2xl border-2 border-surface-3 bg-surface px-5 py-4 text-center
                         text-xl font-bold text-cream placeholder:text-lilac-dim/50 focus:border-honey-500 focus:outline-none"
            />
            <Button size="lg" fullWidth className="mt-4" onClick={next}>
              Continue
            </Button>
            <button
              type="button"
              onClick={next}
              className="mx-auto mt-3 block text-sm font-bold text-lilac-dim underline underline-offset-4 hover:text-lilac"
            >
              Skip
            </button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="goal"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.35 }}
          >
            <Mascot mood="happy" size={130} className="mx-auto" />
            <h2 className="mt-4 text-center font-display text-3xl font-extrabold">
              Pick a daily goal
            </h2>
            <p className="mt-2 text-center text-lilac">You can change this any time.</p>

            <div className="mt-6 space-y-3">
              {(Object.keys(DAILY_GOALS) as DailyGoal[]).map((key, i) => {
                const g = DAILY_GOALS[key];
                const active = goal === key;
                return (
                  <motion.button
                    key={key}
                    type="button"
                    onClick={() => {
                      sfx.select();
                      setGoal(key);
                    }}
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.07 }}
                    whileTap={{ scale: 0.97 }}
                    className={`btn-3d flex w-full items-center justify-between px-5 py-4 text-left normal-case ${
                      active
                        ? 'border-honey-700 bg-honey-500 text-ink'
                        : 'border-surface-3 bg-surface text-cream hover:bg-surface-2'
                    }`}
                  >
                    <span>
                      <span className="block font-display text-lg font-extrabold">{g.label}</span>
                      <span className={`text-sm ${active ? 'text-ink/70' : 'text-lilac-dim'}`}>
                        {g.blurb}
                      </span>
                    </span>
                    <span className="font-display text-xl font-extrabold">{g.xp} XP</span>
                  </motion.button>
                );
              })}
            </div>

            <Button size="lg" fullWidth className="mt-6" onClick={finish}>
              Start learning
            </Button>
          </motion.div>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */

/** Slow-drifting berries and leaves. Purely atmospheric. */
function BackgroundDrift() {
  const items = [
    { x: '8%', d: 0, s: 26, r: -20 },
    { x: '22%', d: 3.5, s: 16, r: 30 },
    { x: '46%', d: 1.6, s: 22, r: 10 },
    { x: '68%', d: 5, s: 18, r: -35 },
    { x: '84%', d: 2.4, s: 30, r: 15 },
    { x: '92%', d: 6.2, s: 14, r: -10 },
  ];

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {items.map((it, i) => (
        <motion.div
          key={i}
          className="absolute"
          style={{ left: it.x, top: '-10%' }}
          animate={{ y: ['0vh', '115vh'], rotate: [it.r, it.r + 180] }}
          transition={{
            duration: 22 + i * 4,
            repeat: Infinity,
            delay: it.d,
            ease: 'linear',
          }}
        >
          <svg width={it.s} height={it.s} viewBox="0 0 24 24" opacity="0.16">
            <circle cx="9" cy="14" r="4.6" fill="#ff4f88" />
            <circle cx="15" cy="14" r="4.6" fill="#e42c68" />
            <circle cx="12" cy="9.5" r="4.6" fill="#ff7ea8" />
          </svg>
        </motion.div>
      ))}
    </div>
  );
}
