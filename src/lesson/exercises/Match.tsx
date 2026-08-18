import { motion } from 'framer-motion';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { MatchPairsExercise } from '@/content/types';
import { shuffle } from '../grading';
import { sfx } from '@/audio/sfx';
import { speak } from '@/audio/tts';
import { Instruction } from './shared';

/* ============================================================================
   Matching pairs — self-completing. There is no Check button; the exercise
   reports its own result once every pair is matched.
   ========================================================================== */

interface Cell {
  id: string;
  text: string;
  side: 'target' | 'native';
  pairIndex: number;
}

export function MatchPairs({
  exercise,
  onComplete,
  disabled,
}: {
  exercise: MatchPairsExercise;
  /** Called once with the number of wrong attempts made along the way. */
  onComplete: (mistakes: number) => void;
  disabled?: boolean;
}) {
  const { left, right } = useMemo(() => {
    const targets: Cell[] = exercise.pairs.map((p, i) => ({
      id: `t${i}`,
      text: p.target,
      side: 'target',
      pairIndex: i,
    }));
    const natives: Cell[] = exercise.pairs.map((p, i) => ({
      id: `n${i}`,
      text: p.native,
      side: 'native',
      pairIndex: i,
    }));
    return { left: shuffle(targets), right: shuffle(natives) };
  }, [exercise.id, exercise.pairs]);

  const [selected, setSelected] = useState<Cell | null>(null);
  const [matched, setMatched] = useState<Set<number>>(new Set());
  const [wrongPair, setWrongPair] = useState<[string, string] | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [done, setDone] = useState(false);

  /*
   * The completion effect deliberately depends only on the match state.
   *
   * Including `done` (or `onComplete`/`mistakes`) in the deps is a trap: setting
   * `done` re-runs the effect, whose cleanup clears the pending timeout, and the
   * `!done` guard then refuses to reschedule it — so the exercise completes
   * visually but never reports, and the lesson stalls forever. Latest values are
   * read through refs instead.
   */
  const completedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const mistakesRef = useRef(mistakes);
  mistakesRef.current = mistakes;

  useEffect(() => {
    if (completedRef.current) return;
    if (matched.size !== exercise.pairs.length) return;

    completedRef.current = true;
    setDone(true);

    // Let the last match animation land before advancing.
    const t = setTimeout(() => onCompleteRef.current(mistakesRef.current), 620);
    return () => clearTimeout(t);
  }, [matched, exercise.pairs.length]);

  const tap = (cell: Cell) => {
    if (disabled || done || matched.has(cell.pairIndex)) return;

    // Speaking the target side turns this into passive listening practice too.
    if (cell.side === 'target') void speak(cell.text, { rate: 0.9 });

    if (!selected) {
      sfx.select();
      setSelected(cell);
      return;
    }

    if (selected.id === cell.id) {
      sfx.deselect();
      setSelected(null);
      return;
    }

    if (selected.side === cell.side) {
      sfx.select();
      setSelected(cell);
      return;
    }

    if (selected.pairIndex === cell.pairIndex) {
      sfx.correct();
      setMatched((prev) => new Set(prev).add(cell.pairIndex));
      setSelected(null);
    } else {
      sfx.wrong();
      setMistakes((m) => m + 1);
      setWrongPair([selected.id, cell.id]);
      setSelected(null);
      setTimeout(() => setWrongPair(null), 550);
    }
  };

  const cellState = (cell: Cell) => {
    if (matched.has(cell.pairIndex)) return 'matched';
    if (wrongPair?.includes(cell.id)) return 'wrong';
    if (selected?.id === cell.id) return 'selected';
    return 'idle';
  };

  return (
    <div className="space-y-7">
      <Instruction>Tap the matching pairs</Instruction>

      <div className="grid grid-cols-2 gap-3 sm:gap-5">
        <div className="space-y-3">
          {left.map((cell, i) => (
            <MatchCell key={cell.id} cell={cell} state={cellState(cell)} index={i} onTap={() => tap(cell)} />
          ))}
        </div>
        <div className="space-y-3">
          {right.map((cell, i) => (
            <MatchCell key={cell.id} cell={cell} state={cellState(cell)} index={i} onTap={() => tap(cell)} />
          ))}
        </div>
      </div>

      <p className="text-center text-sm text-lilac-dim">
        {matched.size} of {exercise.pairs.length} matched
      </p>
    </div>
  );
}

function MatchCell({
  cell,
  state,
  index,
  onTap,
}: {
  cell: Cell;
  state: 'idle' | 'selected' | 'matched' | 'wrong';
  index: number;
  onTap: () => void;
}) {
  const styles = {
    idle: 'border-surface-3 bg-surface text-cream hover:bg-surface-2',
    selected: 'border-sky-500 bg-sky-400/15 text-sky-400',
    matched: 'border-mint-600 bg-mint-400/15 text-mint-300',
    wrong: 'border-coral-600 bg-coral-500/20 text-coral-300',
  }[state];

  return (
    <motion.button
      type="button"
      onClick={onTap}
      disabled={state === 'matched'}
      initial={{ opacity: 0, y: 12 }}
      animate={{
        opacity: state === 'matched' ? 0.55 : 1,
        y: 0,
        scale: state === 'matched' ? 0.96 : 1,
        x: state === 'wrong' ? [0, -6, 6, -3, 3, 0] : 0,
      }}
      transition={{
        opacity: { duration: 0.25, delay: index * 0.04 },
        y: { duration: 0.25, delay: index * 0.04 },
        scale: { type: 'spring', stiffness: 500, damping: 22 },
        x: { duration: 0.4 },
      }}
      whileTap={state === 'matched' ? undefined : { scale: 0.95 }}
      className={`btn-3d w-full px-3 py-4 text-base font-bold normal-case tracking-normal sm:text-lg ${styles}`}
      lang={cell.side === 'target' ? 'fr' : 'en'}
    >
      {cell.text}
    </motion.button>
  );
}
