import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Course, Unit } from '@/content/types';
import {
  accuracyOf,
  createGame,
  moveBasket,
  nudgeBasket,
  startGame,
  step,
  xpFor,
  type GameState,
  type WordPair,
} from '@/game/berryDrop';
import { Mascot } from '@/components/mascot/Mascot';
import { Button, IconButton } from '@/components/ui/Button';
import { BerryIcon, Confetti, HeartIcon } from '@/components/ui/Bits';
import { useStore } from '@/store/useStore';
import { strength } from '@/lib/srs';
import { sfx } from '@/audio/sfx';
import { speak } from '@/audio/tts';

/* ============================================================================
   BERRY DROP — the game screen
   ----------------------------------------------------------------------------
   Renders the pure game state from game/berryDrop.ts and drives it with a
   requestAnimationFrame loop. All the rules live in that module; this file is
   input, presentation and the hand-off of results to the SRS.
   ========================================================================== */

const ROUND_SECONDS = 60;

export function GameScreen({
  course,
  unit,
  onExit,
  onFinish,
}: {
  course: Course;
  unit: Unit;
  onExit: () => void;
  onFinish: (result: { score: number; accuracy: number; xp: number; bestCombo: number }) => void;
}) {
  const cards = useStore((s) => s.cards);
  const introduced = useStore((s) => s.introducedWords);
  const recordAnswer = useStore((s) => s.recordAnswer);

  /* --- the word pool: things the learner has actually met, weakest first --- */
  const pairs = useMemo<WordPair[]>(() => {
    const now = Date.now();
    const known = course.vocab.filter(
      (v) => introduced[v.id] != null || (cards[v.id]?.total ?? 0) > 0,
    );

    // Fall back to the first unit's words so the game is never empty.
    const pool = known.length >= 6 ? known : course.vocab.filter((v) => v.unitId === unit.id);

    return pool
      .map((v) => ({
        vocabId: v.id,
        target: stripGloss(v.target),
        native: v.native,
        weight: cards[v.id] ? strength(cards[v.id], now) : 0,
      }))
      .sort((a, b) => a.weight - b.weight)
      .slice(0, 28)
      .map(({ vocabId, target, native }) => ({ vocabId, target, native }));
  }, [course.vocab, cards, introduced, unit.id]);

  const [state, setState] = useState<GameState>(() =>
    createGame(pairs, { duration: ROUND_SECONDS }),
  );
  const [countdown, setCountdown] = useState<number | null>(null);
  const [shake, setShake] = useState(0);
  const [pops, setPops] = useState<{ id: number; text: string; x: number; tone: string }[]>([]);

  const stateRef = useRef(state);
  stateRef.current = state;
  const fieldRef = useRef<HTMLDivElement>(null);
  const keysRef = useRef<Set<string>>(new Set());
  const rafRef = useRef<number | undefined>(undefined);
  const popId = useRef(0);
  const finishedRef = useRef(false);

  /* ------------------------------------------------------------- game loop */

  useEffect(() => {
    if (state.phase !== 'playing') return;

    let last = performance.now();

    const frame = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;

      let next = stateRef.current;

      // Keyboard steering, applied before the physics tick.
      if (keysRef.current.has('left')) next = nudgeBasket(next, -1, dt);
      if (keysRef.current.has('right')) next = nudgeBasket(next, 1, dt);

      next = step(next, dt, pairs, { duration: ROUND_SECONDS });

      // Drain the frame's events into sound and visual feedback.
      for (const ev of next.events) {
        if (ev.kind === 'caught') {
          sfx.correct();
          addPop(`+${ev.points}`, next.basketX, 'text-mint-300');
          if (ev.combo >= 3) addPop(`${ev.combo}× combo!`, next.basketX, 'text-honey-300');
        } else if (ev.kind === 'wrong') {
          sfx.heartLost();
          setShake((s) => s + 1);
          addPop('Oops', next.basketX, 'text-coral-300');
        } else if (ev.kind === 'missed') {
          sfx.wrong();
        } else if (ev.kind === 'over') {
          sfx.fanfare();
        }
      }

      setState(next);

      if (next.phase === 'playing') rafRef.current = requestAnimationFrame(frame);
    };

    rafRef.current = requestAnimationFrame(frame);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.phase, pairs]);

  const addPop = (text: string, x: number, tone: string) => {
    const id = popId.current++;
    setPops((p) => [...p.slice(-6), { id, text, x, tone }]);
    setTimeout(() => setPops((p) => p.filter((q) => q.id !== id)), 900);
  };

  /* --------------------------------------------------------------- results */

  useEffect(() => {
    if (state.phase !== 'over' || finishedRef.current) return;
    finishedRef.current = true;

    // Every catch and miss is a real exposure, so it feeds the scheduler just
    // like a lesson answer would.
    for (const r of state.results) {
      recordAnswer([r.vocabId], r.correct ? 'good' : 'wrong');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.phase]);

  /* ---------------------------------------------------------------- input */

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') keysRef.current.add('left');
      if (e.key === 'ArrowRight' || e.key === 'd') keysRef.current.add('right');
      if (e.key === ' ' && stateRef.current.phase === 'ready') {
        e.preventDefault();
        begin();
      }
    };
    const up = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') keysRef.current.delete('left');
      if (e.key === 'ArrowRight' || e.key === 'd') keysRef.current.delete('right');
    };
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const pointerMove = useCallback((clientX: number) => {
    const rect = fieldRef.current?.getBoundingClientRect();
    if (!rect) return;
    setState((s) => (s.phase === 'playing' ? moveBasket(s, (clientX - rect.left) / rect.width) : s));
  }, []);

  /* ---------------------------------------------------------------- flow */

  const begin = useCallback(() => {
    setCountdown(3);
    let n = 3;
    const tick = setInterval(() => {
      n -= 1;
      if (n <= 0) {
        clearInterval(tick);
        setCountdown(null);
        sfx.unlock();
        setState((s) => startGame(s, pairs));
      } else {
        sfx.tick();
        setCountdown(n);
      }
    }, 700);
  }, [pairs]);

  const playAgain = () => {
    finishedRef.current = false;
    setState(createGame(pairs, { duration: ROUND_SECONDS }));
    setPops([]);
    begin();
  };

  const accuracy = accuracyOf(state);
  const xp = xpFor(state);

  /* --------------------------------------------------------------- render */

  return (
    <div className="flex min-h-dvh flex-col">
      {/* ---------------------------------------------------------- HUD */}
      <header className="sticky top-0 z-30 glass border-b border-surface-2">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-2.5">
          <IconButton label="Leave the game" onClick={onExit}>
            <CloseIcon />
          </IconButton>

          <div className="flex items-center gap-1.5">
            <BerryIcon size={18} />
            <span className="font-display text-lg font-extrabold tabular-nums">{state.score}</span>
          </div>

          <div className="flex items-center gap-1 text-coral-400">
            {Array.from({ length: 3 }, (_, i) => (
              <motion.span
                key={i}
                animate={{ scale: i < state.lives ? 1 : 0.7, opacity: i < state.lives ? 1 : 0.25 }}
              >
                <HeartIcon size={18} filled={i < state.lives} />
              </motion.span>
            ))}
          </div>

          <div className="ml-auto flex items-center gap-3">
            {state.combo >= 2 && (
              <motion.span
                key={state.combo}
                initial={{ scale: 1.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="rounded-full bg-honey-500/20 px-2.5 py-1 text-xs font-extrabold text-honey-300"
              >
                {state.combo}× combo
              </motion.span>
            )}
            <span
              className={`font-display text-lg font-extrabold tabular-nums ${
                state.timeLeft <= 10 ? 'text-coral-400' : 'text-lilac'
              }`}
            >
              {Math.ceil(state.timeLeft)}s
            </span>
          </div>
        </div>
      </header>

      {/* --------------------------------------------------------- goal */}
      {state.phase === 'playing' && state.goal && (
        <div className="mx-auto w-full max-w-3xl px-4 pt-3">
          <motion.div
            key={state.goal.vocabId}
            initial={{ scale: 0.9, opacity: 0, y: -8 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 24 }}
            className="rounded-2xl border-2 border-honey-600/50 bg-honey-500/10 px-4 py-2.5 text-center"
          >
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-honey-400">
              Catch the {course.name} for
            </p>
            <p className="font-display text-2xl font-extrabold text-cream">{state.goal.native}</p>
          </motion.div>
        </div>
      )}

      {/* -------------------------------------------------------- field */}
      <motion.main
        ref={fieldRef}
        animate={shake ? { x: [0, -8, 8, -5, 5, 0] } : {}}
        transition={{ duration: 0.32 }}
        onMouseMove={(e) => pointerMove(e.clientX)}
        onTouchMove={(e) => pointerMove(e.touches[0].clientX)}
        className="relative mx-auto my-3 w-full max-w-3xl flex-1 touch-none overflow-hidden
                   rounded-3xl border-2 border-surface-3 bg-gradient-to-b from-ink-2 to-surface"
        style={{ minHeight: '58vh' }}
      >
        {/* hedgerow silhouette */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-surface-2/70 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-surface-2/60 to-transparent" />

        {/* falling berries */}
        {state.berries.map((berry) => (
          <div
            key={berry.id}
            className="absolute -translate-x-1/2 -translate-y-1/2 select-none transition-none"
            style={{
              left: `${berry.x * 100}%`,
              top: `${berry.y * 100}%`,
              opacity: berry.outcome ? Math.max(0, berry.fade / 0.4) : 1,
              transform: berry.outcome
                ? `translate(-50%, -50%) scale(${1 + (0.4 - berry.fade) * 2})`
                : undefined,
            }}
          >
            <div
              className={`rounded-full border-2 px-3.5 py-2 font-display text-base font-extrabold shadow-lg ${
                berry.outcome === 'caught'
                  ? 'border-mint-400 bg-mint-400 text-ink'
                  : berry.outcome === 'wrong'
                    ? 'border-coral-500 bg-coral-500 text-white'
                    : berry.outcome === 'missed'
                      ? 'border-surface-3 bg-surface-2 text-lilac-dim'
                      : 'border-berry-600 bg-berry-500 text-white'
              }`}
              lang="fr"
            >
              {berry.pair.target}
            </div>
          </div>
        ))}

        {/* score pops */}
        <AnimatePresence>
          {pops.map((p) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 0, scale: 0.6 }}
              animate={{ opacity: 1, y: -60, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.9, ease: 'easeOut' }}
              className={`pointer-events-none absolute bottom-24 -translate-x-1/2 font-display text-xl font-extrabold ${p.tone}`}
              style={{ left: `${p.x * 100}%` }}
            >
              {p.text}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Pim, the basket */}
        <div
          className="pointer-events-none absolute bottom-2 -translate-x-1/2"
          style={{ left: `${state.basketX * 100}%` }}
        >
          <Mascot
            mood={state.combo >= 3 ? 'cheer' : state.phase === 'over' ? 'sad' : 'happy'}
            size={92}
            still
          />
        </div>

        {/* ------------------------------------------------------ overlays */}
        {countdown !== null && (
          <div className="absolute inset-0 grid place-items-center bg-ink/70 backdrop-blur-sm">
            <motion.p
              key={countdown}
              initial={{ scale: 2, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="font-display text-7xl font-extrabold text-honey-400"
            >
              {countdown}
            </motion.p>
          </div>
        )}

        {state.phase === 'ready' && countdown === null && (
          <div className="absolute inset-0 grid place-items-center bg-ink/80 p-6 backdrop-blur-sm">
            <div className="max-w-sm text-center">
              <Mascot mood="happy" size={120} className="mx-auto" />
              <h1 className="mt-2 font-display text-3xl font-extrabold text-honey-300">
                Berry Drop
              </h1>
              <p className="mt-2 text-lilac">
                An English meaning appears at the top. Catch the berry with the matching{' '}
                {course.name} word — and let the wrong ones fall.
              </p>
              <div className="mt-4 space-y-1.5 text-sm text-lilac-dim">
                <p>Move Pim with your mouse, finger, or ← →</p>
                <p>Catching a wrong berry costs a life</p>
                <p>Chain correct catches for a combo multiplier</p>
              </div>
              <Button size="lg" fullWidth className="mt-5" onClick={begin} disabled={pairs.length < 4}>
                Play
              </Button>
              {pairs.length < 4 && (
                <p className="mt-2 text-xs text-coral-300">
                  Finish a lesson first so there are words to practise.
                </p>
              )}
            </div>
          </div>
        )}

        {state.phase === 'over' && (
          <div className="absolute inset-0 grid place-items-center bg-ink/85 p-6 backdrop-blur-sm">
            <Confetti count={state.score > 100 ? 90 : 40} />
            <div className="w-full max-w-sm text-center">
              <Mascot mood={state.score > 80 ? 'cheer' : 'idle'} size={120} className="mx-auto" />
              <h2 className="mt-2 font-display text-3xl font-extrabold text-honey-300">
                {state.lives <= 0 ? 'Out of lives!' : "Time's up!"}
              </h2>

              <div className="mt-4 grid grid-cols-3 gap-2">
                <Tile label="Score" value={state.score} color="#ffcb6e" />
                <Tile label="Best combo" value={`${state.bestCombo}×`} color="#ff7ea8" />
                <Tile label="Accuracy" value={`${Math.round(accuracy * 100)}%`} color="#4fe0b5" />
              </div>

              <p className="mt-3 text-sm text-lilac">
                +{xp} XP · {state.results.length} words practised
              </p>

              <div className="mt-5 grid gap-2">
                <Button
                  size="lg"
                  fullWidth
                  onClick={() =>
                    onFinish({ score: state.score, accuracy, xp, bestCombo: state.bestCombo })
                  }
                >
                  Collect {xp} XP
                </Button>
                <Button variant="outline" fullWidth onClick={playAgain}>
                  Play again
                </Button>
              </div>
            </div>
          </div>
        )}
      </motion.main>

      {/* Hearing the word you just caught is free reinforcement. */}
      {state.phase === 'playing' && state.goal && (
        <div className="mx-auto w-full max-w-3xl px-4 pb-3">
          <button
            type="button"
            onClick={() => state.goal && void speak(state.goal.target, { rate: 0.8 })}
            className="mx-auto block text-xs font-bold text-lilac-dim underline underline-offset-4 hover:text-lilac"
          >
            Stuck? Hear the answer
          </button>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */

function Tile({ label, value, color }: { label: string; value: React.ReactNode; color: string }) {
  return (
    <div className="rounded-2xl border-2 p-2.5" style={{ borderColor: `${color}55`, background: `${color}14` }}>
      <p className="font-display text-xl font-extrabold tabular-nums" style={{ color }}>
        {value}
      </p>
      <p className="text-[10px] font-extrabold uppercase tracking-wider text-lilac-dim">{label}</p>
    </div>
  );
}

/** "fatigué(e)" -> "fatigué", "ils / elles sont" -> "ils sont". */
function stripGloss(target: string): string {
  return target
    .replace(/\(.*?\)/g, '')
    .replace(/\s*\/\s*\S+/, '')
    .replace(/…/g, '')
    .trim();
}

function CloseIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}
