import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { DialogueExercise, DialogueTurn } from '@/content/types';
import { buildOptions, buildTiles } from '../grading';
import { normalize } from '@/lib/text';
import { speak } from '@/audio/tts';
import { sfx } from '@/audio/sfx';
import { Button } from '@/components/ui/Button';
import { MascotBadge } from '@/components/mascot/Mascot';
import { AudioButton, OptionButton, WordTile } from './shared';
import { TappableText } from '@/components/WordPopover';
import { Speaking } from './Speaking';

/* ============================================================================
   Dialogue / story exercise.
   ----------------------------------------------------------------------------
   A scene plays out as a chat transcript. Lines from the other character are
   spoken and revealed automatically; the learner's lines have to be produced —
   by choosing, by building from tiles, or by speaking aloud.

   This is one "exercise" in the content model but N steps to the learner, so it
   reports each turn's result as it goes and the lesson engine weights the
   progress bar accordingly.
   ========================================================================== */

interface Delivered {
  turn: DialogueTurn;
  /** Undefined for script lines, which aren't graded. */
  correct?: boolean;
}

export function Dialogue({
  exercise,
  onTurnResult,
  onComplete,
}: {
  exercise: DialogueExercise;
  onTurnResult: (correct: boolean) => void;
  onComplete: () => void;
}) {
  const [index, setIndex] = useState(0);
  /** Graded turns, keyed by turn index. */
  const [answers, setAnswers] = useState<Record<number, boolean>>({});
  const [answered, setAnswered] = useState(false);
  const [wasCorrect, setWasCorrect] = useState<boolean | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const turn: DialogueTurn | undefined = exercise.turns[index];
  const finished = index >= exercise.turns.length;

  /*
   * The transcript is DERIVED from the current index, never accumulated by
   * pushing into an array from an effect. Appending imperatively duplicates
   * every scripted line under StrictMode's double-invoked effects (and any time
   * the effect re-runs for an unrelated reason) — the bakery scene opened with
   * "Bonjour, madame !" twice.
   */
  const delivered = useMemo<Delivered[]>(() => {
    const out: Delivered[] = [];
    for (let i = 0; i < index; i++) {
      out.push({ turn: exercise.turns[i], correct: answers[i] });
    }
    const cur = exercise.turns[index];
    if (cur && (cur.kind === 'script' || answered)) {
      out.push({ turn: cur, correct: answers[index] });
    }
    return out;
  }, [index, answered, answers, exercise.turns]);

  // Keep the newest line in view as the scene grows.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [delivered.length, answered]);

  const advance = useCallback(() => {
    setAnswered(false);
    setWasCorrect(null);
    setIndex((i) => i + 1);
  }, []);

  // Script lines: speak, then move on by themselves.
  useEffect(() => {
    if (!turn || turn.kind !== 'script') return;

    let cancelled = false;

    void (async () => {
      await new Promise((r) => setTimeout(r, 260));
      if (cancelled) return;
      await speak(turn.target, { rate: 0.9 });
      if (cancelled) return;
      await new Promise((r) => setTimeout(r, 340));
      if (!cancelled) advance();
    })();

    return () => {
      cancelled = true;
    };
  }, [turn, advance]);

  useEffect(() => {
    if (finished) {
      const t = setTimeout(onComplete, 500);
      return () => clearTimeout(t);
    }
  }, [finished, onComplete]);

  const resolveTurn = (correct: boolean) => {
    setAnswers((a) => ({ ...a, [index]: correct }));
    setAnswered(true);
    setWasCorrect(correct);
    onTurnResult(correct);
    if (turn && (turn.kind === 'choose' || turn.kind === 'build')) {
      void speak(turn.target, { rate: 0.9 });
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-honey-400">Scene</p>
          <h2 className="font-display text-2xl font-extrabold text-cream" lang="fr">
            {exercise.scene}
          </h2>
          <p className="text-sm text-lilac-dim">{exercise.sceneNative}</p>
        </div>
        <MascotBadge size={44} />
      </div>

      {/* --- transcript --- */}
      <div
        ref={scrollRef}
        className="max-h-[38vh] space-y-3 overflow-y-auto rounded-2xl border-2 border-surface-3 bg-ink-2/50 p-4"
      >
        <AnimatePresence initial={false}>
          {delivered.map((d, i) => (
            <Bubble key={i} delivered={d} />
          ))}
        </AnimatePresence>

        {delivered.length === 0 && (
          <p className="py-6 text-center text-sm text-lilac-dim">The scene is starting…</p>
        )}
      </div>

      {/* --- the learner's turn --- */}
      {turn && turn.kind !== 'script' && (
        /* Keyed, enter-only: this swap gates progression through the scene, so
           it must not wait on an exit animation to report completion. */
        !answered ? (
            <motion.div
              key={`prompt-${index}`}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
            >
              <TurnInput turn={turn} onResolve={resolveTurn} />
            </motion.div>
          ) : (
            <motion.div
              key={`done-${index}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-3"
            >
              <div
                className={`rounded-2xl border-2 p-4 ${
                  wasCorrect
                    ? 'border-mint-600 bg-mint-400/10'
                    : 'border-coral-600 bg-coral-500/10'
                }`}
              >
                <p className={`font-display text-lg font-extrabold ${wasCorrect ? 'text-mint-300' : 'text-coral-300'}`}>
                  {wasCorrect ? 'Nicely done' : 'The natural reply was'}
                </p>
                <TappableText text={turn.target} className="mt-1 block text-cream" />
                <p className="text-sm text-lilac-dim">{turn.native}</p>
              </div>
              <Button fullWidth variant={wasCorrect ? 'success' : 'primary'} onClick={advance}>
                Continue
              </Button>
            </motion.div>
          )
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */

function Bubble({ delivered }: { delivered: Delivered }) {
  const { turn, correct } = delivered;
  const isLearner = turn.speaker.toLowerCase() === 'vous';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 400, damping: 28 }}
      className={`flex ${isLearner ? 'justify-end' : 'justify-start'}`}
    >
      <div className={`max-w-[85%] ${isLearner ? 'text-right' : ''}`}>
        <p className="mb-1 text-xs font-extrabold uppercase tracking-wider text-lilac-dim">
          {turn.speaker}
        </p>
        <div
          className={[
            'rounded-2xl px-4 py-3',
            isLearner
              ? correct === false
                ? 'rounded-br-sm bg-coral-500/20 text-coral-100'
                : 'rounded-br-sm bg-honey-500/20 text-cream'
              : 'rounded-bl-sm bg-surface-2 text-cream',
          ].join(' ')}
        >
          <TappableText text={turn.target} className="font-semibold" />
          <p className="mt-0.5 text-sm opacity-60">{turn.native}</p>
        </div>
      </div>
    </motion.div>
  );
}

/* -------------------------------------------------------------------------- */

function TurnInput({ turn, onResolve }: { turn: DialogueTurn; onResolve: (correct: boolean) => void }) {
  if (turn.kind === 'choose') return <ChooseTurn turn={turn} onResolve={onResolve} />;
  if (turn.kind === 'build') return <BuildTurn turn={turn} onResolve={onResolve} />;
  if (turn.kind === 'speak') return <SpeakTurn turn={turn} onResolve={onResolve} />;
  return null;
}

function ChooseTurn({
  turn,
  onResolve,
}: {
  turn: Extract<DialogueTurn, { kind: 'choose' }>;
  onResolve: (correct: boolean) => void;
}) {
  const [options] = useState(() => buildOptions(turn.target, turn.distractors));
  const [picked, setPicked] = useState<string | null>(null);

  const submit = (opt: string) => {
    setPicked(opt);
    const correct = normalize(opt) === normalize(turn.target);
    if (correct) sfx.correct();
    else sfx.wrong();
    setTimeout(() => onResolve(correct), 480);
  };

  return (
    <div className="space-y-3">
      <p className="text-sm font-bold text-lilac">
        <span className="text-honey-400">Your goal:</span> {turn.goal}
      </p>
      {options.map((opt, i) => (
        <OptionButton
          key={opt}
          index={i}
          disabled={picked !== null}
          state={
            picked === null
              ? 'idle'
              : normalize(opt) === normalize(turn.target)
                ? 'correct'
                : opt === picked
                  ? 'wrong'
                  : 'idle'
          }
          onClick={() => submit(opt)}
        >
          <span lang="fr">{opt}</span>
        </OptionButton>
      ))}
    </div>
  );
}

function BuildTurn({
  turn,
  onResolve,
}: {
  turn: Extract<DialogueTurn, { kind: 'build' }>;
  onResolve: (correct: boolean) => void;
}) {
  const [tiles] = useState(() => buildTiles(turn.target, turn.distractorTiles));
  const [pickedIdx, setPickedIdx] = useState<number[]>([]);
  const [locked, setLocked] = useState(false);

  const built = pickedIdx.map((i) => tiles[i]).join(' ');

  const submit = () => {
    setLocked(true);
    const correct = normalize(built) === normalize(turn.target);
    if (correct) sfx.correct();
    else sfx.wrong();
    setTimeout(() => onResolve(correct), 480);
  };

  return (
    <div className="space-y-4">
      <p className="text-sm font-bold text-lilac">
        <span className="text-honey-400">Say:</span> {turn.native}
      </p>

      <div className="min-h-[4.5rem] rounded-2xl border-2 border-dashed border-surface-3 bg-ink-2/40 p-3">
        <div className="flex flex-wrap gap-2">
          {pickedIdx.map((tileIdx, pos) => (
            <WordTile
              key={`${tileIdx}-${pos}`}
              word={tiles[tileIdx]}
              disabled={locked}
              onClick={() => {
                sfx.deselect();
                setPickedIdx((p) => p.filter((_, i) => i !== pos));
              }}
            />
          ))}
          {pickedIdx.length === 0 && (
            <span className="px-2 py-2.5 text-lilac-dim/50">Tap the words below…</span>
          )}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {tiles.map((word, idx) =>
          pickedIdx.includes(idx) ? (
            <WordTile key={idx} word={word} ghost />
          ) : (
            <WordTile
              key={idx}
              word={word}
              disabled={locked}
              onClick={() => {
                sfx.select();
                setPickedIdx((p) => [...p, idx]);
              }}
            />
          ),
        )}
      </div>

      <Button fullWidth disabled={pickedIdx.length === 0 || locked} onClick={submit}>
        Check
      </Button>
    </div>
  );
}

function SpeakTurn({
  turn,
  onResolve,
}: {
  turn: Extract<DialogueTurn, { kind: 'speak' }>;
  onResolve: (correct: boolean) => void;
}) {
  return (
    <div className="rounded-2xl border-2 border-surface-3 bg-surface p-4">
      <Speaking
        exercise={{
          id: `dlg-speak-${turn.target}`,
          type: 'speaking',
          phrase: turn.target,
          translation: turn.native,
        }}
        onComplete={(passed) => onResolve(passed)}
      />
    </div>
  );
}

/** Re-exported so the lesson engine can size the progress bar correctly. */
export function interactiveTurnCount(ex: DialogueExercise): number {
  return ex.turns.filter((t) => t.kind !== 'script').length;
}

/** Small helper used by the lesson intro card. */
export function DialoguePreview({ exercise }: { exercise: DialogueExercise }) {
  return (
    <div className="flex items-center gap-3">
      <AudioButton text={exercise.turns[0]?.target ?? ''} size="sm" />
      <div>
        <p className="font-display font-extrabold text-cream" lang="fr">
          {exercise.scene}
        </p>
        <p className="text-sm text-lilac-dim">{exercise.sceneNative}</p>
      </div>
    </div>
  );
}
