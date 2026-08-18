import { motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Course, Unit } from '@/content/types';
import type { RoundKind } from '@/game/rounds';
import {
  accuracyOfRounds,
  answerRound,
  buildEchoRounds,
  buildSprintRounds,
  buildThornRounds,
  clearFlash,
  createRoundGame,
  currentRound,
  startRoundGame,
  tickRound,
  xpForRounds,
  type RoundGame,
  type WordPair,
} from '@/game/rounds';
import { strength } from '@/lib/srs';
import { useStore } from '@/store/useStore';
import { speak } from '@/audio/tts';
import { sfx } from '@/audio/sfx';
import { Mascot } from '@/components/mascot/Mascot';
import { Button, IconButton } from '@/components/ui/Button';
import { Hearts } from '@/components/ui/Bits';

/* ============================================================================
   ECHO · SPRINT · THORN TYPE
   ----------------------------------------------------------------------------
   One screen for the three round-based games, because they share a HUD, a
   timer bar, a combo counter and an end card — only the middle of the screen
   differs. The rules live in game/rounds.ts and are pure; this file is the
   part that draws them and drives the clock.

   Like Berry Drop, every answer feeds the spaced-repetition scheduler. The
   arcade is real practice or it is a distraction, and a distraction does not
   belong on the path.
   ========================================================================== */

const META: Record<RoundKind, { title: string; icon: string; how: string; colour: string }> = {
  echo: {
    title: 'Echo',
    icon: '🔊',
    how: 'A word is spoken and never shown. Tap the one you heard.',
    colour: '#3f9ae8',
  },
  sprint: {
    title: 'Sprint',
    icon: '🌀',
    how: 'The English is on top and the words are scrambled. Put them back in order.',
    colour: '#12a37c',
  },
  thorns: {
    title: 'Thorn Type',
    icon: '🌵',
    how: 'Type the word before the thorns reach you. Spelling counts, capitals do not.',
    colour: '#c97c10',
  },
};

export function RoundGameScreen({
  kind,
  course,
  unit,
  onExit,
  onFinish,
}: {
  kind: RoundKind;
  course: Course;
  unit: Unit;
  onExit: () => void;
  onFinish: (result: { score: number; accuracy: number; xp: number; bestCombo: number }) => void;
}) {
  const cards = useStore((s) => s.cards);
  const introduced = useStore((s) => s.introducedWords);
  const recordAnswer = useStore((s) => s.recordAnswer);
  const meta = META[kind];

  /* --- the pool: words already met, weakest first ------------------------ */
  const pairs = useMemo<WordPair[]>(() => {
    const now = Date.now();
    const known = course.vocab.filter(
      (v) => introduced[v.id] != null || (cards[v.id]?.total ?? 0) > 0,
    );
    const pool = known.length >= 6 ? known : course.vocab.filter((v) => v.unitId === unit.id);

    return pool
      .map((v) => ({
        vocabId: v.id,
        target: v.target.replace(/^…\s*|\s*…$/g, '').trim(),
        native: v.native,
        weight: cards[v.id] ? strength(cards[v.id], now) : 0,
      }))
      .sort((a, b) => a.weight - b.weight)
      .slice(0, 30)
      .map(({ vocabId, target, native }) => ({ vocabId, target, native }));
  }, [course.vocab, cards, introduced, unit.id]);

  /* --- sentences for Sprint, taken from the unit's own exercises ---------- */
  const lines = useMemo(() => {
    const out: { target: string; native: string; vocabId?: string }[] = [];
    const seen = new Set<string>();

    for (const lesson of unit.lessons) {
      for (const ex of lesson.exercises) {
        if (ex.type !== 'wordBank') continue;
        const words = ex.answer.split(/\s+/).length;
        if (words < 3 || words > 6 || seen.has(ex.answer)) continue;
        seen.add(ex.answer);
        out.push({ target: ex.answer, native: ex.prompt, vocabId: ex.vocab?.[0] });
      }
    }
    return out;
  }, [unit.lessons]);

  const rounds = useMemo(() => {
    // Seeded from the unit id so a reload mid-game does not reshuffle the
    // questions underneath the player.
    const rng = mulberry32(hash(unit.id + kind));
    if (kind === 'echo') return buildEchoRounds(pairs, rng);
    if (kind === 'sprint') return buildSprintRounds(lines, rng);
    return buildThornRounds(pairs, rng);
  }, [kind, pairs, lines, unit.id]);

  const [state, setState] = useState<RoundGame>(() => createRoundGame(kind, rounds));
  const [typed, setTyped] = useState('');
  const [built, setBuilt] = useState<number[]>([]);

  const stateRef = useRef(state);
  stateRef.current = state;
  const rafRef = useRef<number | undefined>(undefined);
  const finishedRef = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const round = currentRound(state);

  /* --- the clock --------------------------------------------------------- */
  useEffect(() => {
    if (state.phase !== 'playing') return;

    let last = performance.now();
    const loop = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setState((s) => tickRound(s, dt));
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [state.phase]);

  /* --- speak the word at the start of each Echo round --------------------- */
  useEffect(() => {
    if (kind !== 'echo' || state.phase !== 'playing' || !round) return;
    void speak(round.prompt, { rate: 0.95 });
  }, [kind, state.phase, state.index, round?.prompt]);

  /* --- clear per-round input --------------------------------------------- */
  useEffect(() => {
    setTyped('');
    setBuilt([]);
    if (kind === 'thorns') inputRef.current?.focus();
  }, [state.index, kind]);

  /* --- report the result once, when the game ends ------------------------ */
  useEffect(() => {
    if (state.phase !== 'over' || finishedRef.current) return;
    finishedRef.current = true;

    // Every round is a real exposure, so it feeds the scheduler exactly as a
    // lesson answer would. Without this the arcade would be a side attraction.
    for (const r of state.results) {
      if (r.vocabId) recordAnswer([r.vocabId], r.correct ? 'good' : 'wrong');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.phase]);

  const submit = (given: string) => {
    const before = stateRef.current;
    if (before.phase !== 'playing') return;
    const after = answerRound(before, given);
    if (after.flash === 'right') sfx.correct();
    else sfx.wrong();
    setState(after);
    // The flash is a one-frame signal; drop it so the next round starts clean.
    window.setTimeout(() => setState((s) => clearFlash(s)), 260);
  };

  /* ---------------------------------------------------------------- ready */
  if (state.phase === 'ready') {
    return (
      <div className="grid min-h-dvh place-items-center px-4">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md rounded-3xl border-2 border-surface-3 bg-surface p-6 text-center"
        >
          <div className="text-5xl" aria-hidden="true">
            {meta.icon}
          </div>
          <h1 className="mt-2 font-display text-2xl font-extrabold text-cream">{meta.title}</h1>
          <p className="mt-2 text-lilac">{meta.how}</p>

          <ul className="mt-4 space-y-1.5 text-left text-sm text-lilac-dim">
            <li>· Three lives. A wrong answer or the clock running out costs one.</li>
            <li>· Answer fast for extra points, and chain them for a combo.</li>
            <li>· It picks the words you are weakest on, so it counts as practice.</li>
          </ul>

          {rounds.length === 0 ? (
            <p className="mt-5 rounded-2xl border-2 border-coral-600/50 bg-coral-500/10 p-3 text-sm text-coral-100">
              Not enough words yet. Finish a lesson or two and come back.
            </p>
          ) : (
            <Button
              fullWidth
              className="mt-5"
              onClick={() => {
                sfx.tap();
                setState((s) => startRoundGame(s));
              }}
            >
              Play
            </Button>
          )}

          <Button variant="ghost" fullWidth className="mt-2" onClick={onExit}>
            Back to the path
          </Button>
        </motion.div>
      </div>
    );
  }

  /* ----------------------------------------------------------------- over */
  if (state.phase === 'over') {
    const accuracy = accuracyOfRounds(state);
    const xp = xpForRounds(state);

    return (
      <div className="grid min-h-dvh place-items-center px-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 320, damping: 26 }}
          className="w-full max-w-md rounded-3xl border-2 border-surface-3 bg-surface p-6 text-center"
        >
          <Mascot mood={accuracy >= 0.6 ? 'cheer' : 'sad'} size={96} still />
          <h1 className="mt-2 font-display text-2xl font-extrabold text-cream">
            {state.lives > 0 ? 'Round over!' : 'Out of lives'}
          </h1>

          <div className="mt-4 grid grid-cols-3 gap-2">
            <Tile label="Score" value={state.score} colour={meta.colour} />
            <Tile label="Best combo" value={`${state.bestCombo}×`} colour="#c97c10" />
            <Tile label="Accuracy" value={`${Math.round(accuracy * 100)}%`} colour="#12a37c" />
          </div>

          <p className="mt-3 font-display text-lg font-extrabold text-honey-400">+{xp} XP</p>

          <Button
            fullWidth
            className="mt-4"
            onClick={() =>
              onFinish({ score: state.score, accuracy, xp, bestCombo: state.bestCombo })
            }
          >
            Done
          </Button>
        </motion.div>
      </div>
    );
  }

  /* -------------------------------------------------------------- playing */
  const progress = state.roundLength > 0 ? state.timeLeft / state.roundLength : 0;

  return (
    <div className="flex min-h-dvh flex-col">
      {/* ------------------------------------------------------------ HUD */}
      <header className="sticky top-0 z-20 glass border-b border-surface-2">
        <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 py-2.5">
          <IconButton label="Leave the game" onClick={onExit}>
            <CloseIcon />
          </IconButton>
          <span className="font-display font-extrabold text-cream">
            {meta.icon} {state.score}
          </span>
          {state.combo > 1 && (
            <motion.span
              key={state.combo}
              initial={{ scale: 1.5 }}
              animate={{ scale: 1 }}
              className="rounded-full bg-honey-500/20 px-2 py-0.5 text-xs font-extrabold text-honey-300"
            >
              {state.combo}× combo
            </motion.span>
          )}
          <span className="ml-auto text-xs font-bold text-lilac-dim tabular-nums">
            {state.index + 1}/{state.rounds.length}
          </span>
          <Hearts count={state.lives} max={3} />
        </div>

        {/* timer bar — the only thing that has to animate every frame */}
        <div className="h-1.5 w-full bg-surface-2">
          <div
            className="h-full rounded-r-full transition-none"
            style={{
              width: `${Math.max(0, progress) * 100}%`,
              background: progress < 0.3 ? '#e8574f' : meta.colour,
            }}
          />
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center px-4 py-6">
        {round && kind === 'echo' && (
          <EchoRound round={round} onPick={submit} flash={state.flash} />
        )}
        {round && kind === 'sprint' && (
          <SprintRound
            round={round}
            built={built}
            setBuilt={setBuilt}
            onSubmit={submit}
            flash={state.flash}
          />
        )}
        {round && kind === 'thorns' && (
          <ThornRound
            round={round}
            typed={typed}
            setTyped={setTyped}
            onSubmit={submit}
            inputRef={inputRef}
            danger={progress < 0.35}
            flash={state.flash}
          />
        )}
      </main>
    </div>
  );
}

/* -------------------------------------------------------------------------- */

function EchoRound({
  round,
  onPick,
  flash,
}: {
  round: { options?: string[]; prompt: string };
  onPick: (given: string) => void;
  flash: 'right' | 'wrong' | null;
}) {
  return (
    <div>
      <div className="mb-6 text-center">
        <motion.button
          type="button"
          onClick={() => void speak(round.prompt, { rate: 0.8 })}
          whileTap={{ scale: 0.92 }}
          className="mx-auto grid h-24 w-24 place-items-center rounded-full border-4 border-sky-500/50 bg-sky-500/15 text-4xl"
          aria-label="Hear it again"
        >
          🔊
        </motion.button>
        <p className="mt-3 text-sm text-lilac-dim">Tap to hear it again</p>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {(round.options ?? []).map((option) => (
          <motion.button
            key={option}
            type="button"
            whileTap={{ scale: 0.97 }}
            onClick={() => onPick(option)}
            className={`rounded-2xl border-2 px-4 py-4 font-display text-lg font-extrabold text-cream
                        ${flash ? 'pointer-events-none' : ''}
                        border-surface-3 bg-surface-2 hover:border-sky-500`}
          >
            {option}
          </motion.button>
        ))}
      </div>
    </div>
  );
}

function SprintRound({
  round,
  built,
  setBuilt,
  onSubmit,
  flash,
}: {
  round: { tiles?: string[]; prompt: string; answer: string };
  built: number[];
  setBuilt: (next: number[]) => void;
  onSubmit: (given: string) => void;
  flash: 'right' | 'wrong' | null;
}) {
  const tiles = round.tiles ?? [];
  const sentence = built.map((i) => tiles[i]).join(' ');
  const complete = built.length === tiles.length;

  return (
    <div>
      <p className="text-center text-sm font-bold uppercase tracking-wide text-lilac-dim">
        Put it back in order
      </p>
      <p className="mt-2 text-center font-display text-xl font-extrabold text-cream">
        {round.prompt}
      </p>

      <div className="mt-5 min-h-[3.5rem] rounded-2xl border-2 border-dashed border-surface-3 p-3">
        <div className="flex flex-wrap gap-2">
          {built.map((tileIndex, position) => (
            <button
              key={`${tileIndex}-${position}`}
              type="button"
              onClick={() => setBuilt(built.filter((_, p) => p !== position))}
              className="rounded-xl border-2 border-mint-600/60 bg-mint-400/15 px-3 py-2 font-display font-extrabold text-mint-200"
            >
              {tiles[tileIndex]}
            </button>
          ))}
          {!built.length && <span className="px-1 py-2 text-lilac-dim">Tap the words below…</span>}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap justify-center gap-2">
        {tiles.map((tile, i) =>
          built.includes(i) ? (
            <span key={i} className="rounded-xl border-2 border-transparent px-3 py-2 opacity-25">
              <span className="font-display font-extrabold">{tile}</span>
            </span>
          ) : (
            <motion.button
              key={i}
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => setBuilt([...built, i])}
              className="rounded-xl border-2 border-surface-3 bg-surface-2 px-3 py-2 font-display font-extrabold text-cream hover:border-mint-500"
            >
              {tile}
            </motion.button>
          ),
        )}
      </div>

      <Button
        fullWidth
        className="mt-5"
        disabled={!complete || !!flash}
        onClick={() => onSubmit(sentence)}
      >
        {complete ? 'Check' : `${built.length}/${tiles.length}`}
      </Button>
    </div>
  );
}

function ThornRound({
  round,
  typed,
  setTyped,
  onSubmit,
  inputRef,
  danger,
  flash,
}: {
  round: { prompt: string };
  typed: string;
  setTyped: (v: string) => void;
  onSubmit: (given: string) => void;
  inputRef: React.Ref<HTMLInputElement>;
  danger: boolean;
  flash: 'right' | 'wrong' | null;
}) {
  return (
    <div>
      <p className="text-center text-sm font-bold uppercase tracking-wide text-lilac-dim">
        Type it before the thorns arrive
      </p>
      <p className="mt-2 text-center font-display text-3xl font-extrabold text-cream">
        {round.prompt}
      </p>

      <form
        className="mt-6"
        onSubmit={(e) => {
          e.preventDefault();
          if (typed.trim() && !flash) onSubmit(typed);
        }}
      >
        <input
          ref={inputRef}
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          // eslint-disable-next-line jsx-a11y/no-autofocus -- the whole game is this field
          autoFocus
          placeholder="…"
          className="w-full rounded-2xl border-2 border-surface-3 bg-surface px-4 py-4 text-center
                     font-display text-2xl font-extrabold text-cream placeholder:text-lilac-dim/40
                     focus:border-honey-500 focus:outline-none"
        />
        <Button fullWidth className="mt-3" disabled={!typed.trim() || !!flash}>
          Check
        </Button>
      </form>

      {/* The thorns. Purely decorative, but they carry the urgency the timer
          bar alone does not — and they are the reason this is a game. */}
      <div className="mt-6 flex justify-center gap-1 overflow-hidden" aria-hidden="true">
        {Array.from({ length: 14 }, (_, i) => (
          <span
            key={i}
            className={`text-2xl transition-transform duration-300 ${danger ? 'translate-y-0' : 'translate-y-6'}`}
            style={{ transitionDelay: `${i * 18}ms`, opacity: danger ? 1 : 0.35 }}
          >
            🌿
          </span>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */

function Tile({ label, value, colour }: { label: string; value: React.ReactNode; colour: string }) {
  return (
    <div className="rounded-2xl border-2 border-surface-3 bg-surface-2 px-2 py-3">
      <p className="font-display text-xl font-extrabold tabular-nums" style={{ color: colour }}>
        {value}
      </p>
      <p className="text-[11px] font-bold uppercase tracking-wide text-lilac-dim">{label}</p>
    </div>
  );
}

function CloseIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

/* Seeded PRNG, so the same unit always deals the same game. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
