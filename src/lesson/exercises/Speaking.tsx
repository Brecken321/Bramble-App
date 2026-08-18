import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import type { SpeakingExercise } from '@/content/types';
import { useSpeechRecognition } from '@/speech/useSpeechRecognition';
import { scorePronunciation, type PronunciationResult } from '@/lib/text';
import { sfx } from '@/audio/sfx';
import { Button } from '@/components/ui/Button';
import { AudioButton, Instruction } from './shared';
import { TappableText } from '@/components/WordPopover';

/* ============================================================================
   Speaking exercise.
   ----------------------------------------------------------------------------
   Records via SpeechRecognition, aligns the transcript against the target
   phrase, and colours each word by how well it matched — so the learner sees
   *which* part was off, not just a pass/fail.

   Firefox (and anything else without the API) gets an honest fallback: play the
   audio, say it aloud, self-assess. Better than hiding a quarter of the app.
   ========================================================================== */

export function Speaking({
  exercise,
  onComplete,
  disabled,
}: {
  exercise: SpeakingExercise;
  onComplete: (passed: boolean, result: PronunciationResult | null) => void;
  disabled?: boolean;
}) {
  const [result, setResult] = useState<PronunciationResult | null>(null);
  const [attempts, setAttempts] = useState(0);
  const threshold = exercise.threshold ?? 0.7;

  const handleFinal = useCallback(
    (transcript: string) => {
      const scored = scorePronunciation(exercise.phrase, transcript, threshold);
      setResult(scored);
      setAttempts((a) => a + 1);
      if (scored.passed) sfx.correct();
      else sfx.wrong();
    },
    [exercise.phrase, threshold],
  );

  const { supported, status, interim, error, listening, start, stop, reset } = useSpeechRecognition({
    onFinal: handleFinal,
  });

  // Reset when the exercise changes.
  useEffect(() => {
    setResult(null);
    setAttempts(0);
    reset();
  }, [exercise.id, reset]);

  const toggleMic = () => {
    if (listening) {
      sfx.micOff();
      stop();
    } else {
      sfx.micOn();
      setResult(null);
      start();
    }
  };

  /* ------------------------------------------------------------- fallback */

  if (!supported) {
    return (
      <div className="space-y-7">
        <Instruction>Say this out loud</Instruction>
        <PhraseCard exercise={exercise} />

        <div className="rounded-2xl border-2 border-surface-3 bg-surface p-5 text-sm text-lilac">
          <p className="font-extrabold text-cream">Your browser can’t score speech</p>
          <p className="mt-1.5">
            Speech recognition isn’t available here (it works in Chrome, Edge and Opera). Listen to the
            phrase, say it aloud, then tell us honestly how it went — it still counts as practice.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Button variant="outline" onClick={() => onComplete(false, null)} disabled={disabled}>
            Needs work
          </Button>
          <Button variant="success" onClick={() => onComplete(true, null)} disabled={disabled}>
            Nailed it
          </Button>
        </div>
      </div>
    );
  }

  /* ---------------------------------------------------------------- main */

  return (
    <div className="space-y-6">
      <Instruction>Say this out loud</Instruction>

      <PhraseCard exercise={exercise} result={result} />

      {/* --- mic --- */}
      <div className="flex flex-col items-center gap-4 py-2">
        <motion.button
          type="button"
          onClick={toggleMic}
          disabled={disabled}
          aria-label={listening ? 'Stop recording' : 'Start recording'}
          whileTap={{ scale: 0.92 }}
          animate={listening ? { scale: [1, 1.06, 1] } : { scale: 1 }}
          transition={listening ? { duration: 1.1, repeat: Infinity, ease: 'easeInOut' } : {}}
          className={[
            'relative grid h-24 w-24 place-items-center rounded-full btn-3d',
            listening
              ? 'border-coral-600 bg-coral-500 text-white'
              : 'border-berry-600 bg-berry-500 text-white',
            'disabled:opacity-50',
          ].join(' ')}
        >
          {listening && (
            <>
              <motion.span
                className="absolute inset-0 rounded-full border-2 border-coral-400"
                initial={{ opacity: 0.7, scale: 1 }}
                animate={{ opacity: 0, scale: 1.7 }}
                transition={{ duration: 1.3, repeat: Infinity, ease: 'easeOut' }}
              />
              <motion.span
                className="absolute inset-0 rounded-full border-2 border-coral-400"
                initial={{ opacity: 0.7, scale: 1 }}
                animate={{ opacity: 0, scale: 1.7 }}
                transition={{ duration: 1.3, repeat: Infinity, ease: 'easeOut', delay: 0.55 }}
              />
            </>
          )}
          <MicIcon listening={listening} />
        </motion.button>

        <div className="h-6 text-center">
          <motion.p
              key={status + (interim ? 'i' : '')}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-sm font-bold text-lilac"
            >
              {listening
                ? interim || 'Listening…'
                : status === 'processing'
                  ? 'Processing…'
                  : result
                    ? 'Tap to try again'
                    : 'Tap the mic and speak'}
            </motion.p>
        </div>

        {/* live level bars while recording */}
        {listening && (
          <div className="flex items-end gap-1.5" aria-hidden="true">
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <motion.span
                key={i}
                className="w-1.5 rounded-full bg-coral-400"
                animate={{ height: [6, 10 + Math.random() * 26, 6] }}
                transition={{
                  duration: 0.5 + Math.random() * 0.4,
                  repeat: Infinity,
                  delay: i * 0.07,
                  ease: 'easeInOut',
                }}
              />
            ))}
          </div>
        )}
      </div>

      {error && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="rounded-xl border border-coral-600/50 bg-coral-500/10 px-4 py-3 text-center text-sm font-bold text-coral-300"
        >
          {error}
        </motion.p>
      )}

      {/* --- result --- */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-4"
          >
            <ScoreMeter score={result.overall} passed={result.passed} />

            <div className="rounded-2xl border-2 border-surface-3 bg-surface p-4">
              <p className="text-xs font-extrabold uppercase tracking-wider text-lilac-dim">We heard</p>
              <p className="mt-1 text-lg font-semibold text-cream" lang="fr">
                “{result.transcript}”
              </p>
            </div>

            {result.perWord.some((w) => w.status !== 'good') && (
              <div className="rounded-2xl border-2 border-surface-3 bg-surface p-4">
                <p className="text-xs font-extrabold uppercase tracking-wider text-lilac-dim">Work on</p>
                <p className="mt-1 text-base font-bold text-cream">
                  {result.perWord
                    .filter((w) => w.status !== 'good')
                    .map((w) => w.word)
                    .join(', ')}
                </p>
                {exercise.pronunciationTip && (
                  <p className="mt-2 text-sm text-lilac">{exercise.pronunciationTip}</p>
                )}
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <Button variant="outline" onClick={toggleMic} disabled={disabled}>
                Try again
              </Button>
              <Button
                variant={result.passed ? 'success' : 'primary'}
                onClick={() => onComplete(result.passed, result)}
                disabled={disabled}
              >
                Continue
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Escape hatch: never let a flaky mic trap someone in a lesson. */}
      {!result && attempts === 0 && (
        <button
          type="button"
          onClick={() => onComplete(false, null)}
          className="mx-auto block text-sm font-bold text-lilac-dim underline underline-offset-4 hover:text-lilac"
        >
          Skip this one
        </button>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */

function PhraseCard({
  exercise,
  result,
}: {
  exercise: SpeakingExercise;
  result?: PronunciationResult | null;
}) {
  return (
    <div className="rounded-2xl border-2 border-surface-3 bg-surface p-5">
      <div className="flex items-start gap-4">
        <AudioButton text={exercise.phrase} size="md" />
        <div className="min-w-0">
          <p className="font-display text-2xl leading-snug font-extrabold sm:text-3xl" lang="fr">
            {result ? (
              // Colour each word by how closely it matched.
              result.perWord.map((w, i) => (
                <motion.span
                  key={i}
                  initial={{ opacity: 0.4 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: i * 0.06 }}
                  className={
                    w.status === 'good'
                      ? 'text-mint-300'
                      : w.status === 'close'
                        ? 'text-honey-400'
                        : 'text-coral-400 underline decoration-wavy decoration-2 underline-offset-4'
                  }
                >
                  {w.word}
                  {i < result.perWord.length - 1 ? ' ' : ''}
                </motion.span>
              ))
            ) : (
              <TappableText text={exercise.phrase} className="text-cream" />
            )}
          </p>
          <p className="mt-1.5 text-sm text-lilac-dim">{exercise.translation}</p>
        </div>
      </div>

      {result && (
        <div className="mt-4 flex flex-wrap gap-3 border-t border-surface-3 pt-3 text-xs font-bold">
          <Legend color="bg-mint-400" label="Clear" />
          <Legend color="bg-honey-400" label="Close" />
          <Legend color="bg-coral-400" label="Missed" />
        </div>
      )}
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5 text-lilac-dim">
      <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
      {label}
    </span>
  );
}

function ScoreMeter({ score, passed }: { score: number; passed: boolean }) {
  const pct = Math.round(score * 100);
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between">
        <span className="text-xs font-extrabold uppercase tracking-wider text-lilac-dim">
          Pronunciation
        </span>
        <motion.span
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 400, damping: 18 }}
          className={`font-display text-2xl font-extrabold ${passed ? 'text-mint-300' : 'text-honey-400'}`}
        >
          {pct}%
        </motion.span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-surface-2">
        <motion.div
          className={`h-full rounded-full ${passed ? 'bg-mint-400' : 'bg-honey-500'}`}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ type: 'spring', stiffness: 120, damping: 20 }}
        />
      </div>
    </div>
  );
}

function MicIcon({ listening }: { listening: boolean }) {
  return (
    <svg width="34" height="34" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      {listening ? (
        <rect x="7" y="7" width="10" height="10" rx="2.5" fill="currentColor" />
      ) : (
        <>
          <rect x="9" y="2.5" width="6" height="11" rx="3" fill="currentColor" />
          <path
            d="M5.5 11a6.5 6.5 0 0 0 13 0"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
          <path d="M12 17.5v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
    </svg>
  );
}
