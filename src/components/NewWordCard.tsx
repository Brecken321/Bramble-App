import { motion } from 'framer-motion';
import { useEffect } from 'react';
import type { VocabEntry } from '@/content/types';
import { Button } from '@/components/ui/Button';
import { Mascot } from '@/components/mascot/Mascot';
import { AudioButton } from '@/lesson/exercises/shared';
import { GenderChip } from '@/components/WordPopover';
import { useLanguageName } from '@/lib/useCourse';
import { sfx } from '@/audio/sfx';

/* ============================================================================
   NEW WORD CARD
   ----------------------------------------------------------------------------
   Shown the first time a word appears, before the exercise that uses it. The
   point is that a learner is never asked to answer with a word nobody has
   explained — they meet it properly first: what it means, its gender, and the
   usage note that stops the classic beginner mistakes.

   Each word is introduced exactly once; the store remembers which.
   ========================================================================== */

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

export function NewWordCard({
  words,
  onDismiss,
}: {
  words: VocabEntry[];
  onDismiss: () => void;
}) {
  const multiple = words.length > 1;
  const language = useLanguageName();

  useEffect(() => {
    sfx.unlock();
  }, []);

  // Enter dismisses, matching the rest of the lesson flow.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        onDismiss();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onDismiss]);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-5"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="absolute inset-0 bg-ink/85 backdrop-blur-sm" />

      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label={multiple ? 'New words' : 'New word'}
        initial={{ scale: 0.85, y: 30, opacity: 0 }}
        animate={{ scale: 1, y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 340, damping: 26 }}
        className="relative max-h-[85vh] w-full max-w-md overflow-y-auto rounded-3xl border-2
                   border-honey-600/60 bg-surface p-6 shadow-2xl"
      >
        <div className="flex items-center gap-3">
          <Mascot mood="happy" size={64} still />
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-honey-400">
              {multiple ? `${words.length} new words` : 'New word'}
            </p>
            <h2 className="font-display text-xl font-extrabold text-cream">
              {multiple ? 'Meet these first' : 'Meet this one first'}
            </h2>
          </div>
        </div>

        <div className="mt-5 space-y-3">
          {words.map((w, i) => (
            <motion.div
              key={w.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.09 }}
              className="rounded-2xl border-2 border-surface-3 bg-ink-2/60 p-4"
            >
              <div className="flex items-start gap-3">
                <AudioButton text={speakable(w.target)} size="sm" autoPlay={i === 0} />

                <div className="min-w-0 flex-1">
                  <p className="font-display text-2xl leading-tight font-extrabold text-honey-300" lang="fr">
                    {w.target}
                  </p>
                  <p className="mt-0.5 text-lg font-bold text-cream">{w.native}</p>

                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {w.pos && (
                      <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-lilac-dim">
                        {POS_LABEL[w.pos] ?? w.pos}
                      </span>
                    )}
                    {w.gender && <GenderChip gender={w.gender} />}
                  </div>

                  {w.note && (
                    <p className="mt-2.5 border-l-2 border-honey-600/50 pl-2.5 text-sm leading-snug text-lilac">
                      {w.note}
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <p className="mt-4 text-center text-xs text-lilac-dim">
          Tip: you can tap any {language} word during a lesson to see what it means.
        </p>

        <Button size="lg" fullWidth className="mt-3" onClick={onDismiss}>
          Got it
        </Button>
      </motion.div>
    </motion.div>
  );
}

/** Strips the gloss scaffolding so TTS reads a natural phrase. */
function speakable(target: string): string {
  return target
    .replace(/\(.*?\)/g, '')
    .replace(/\s*\/.*$/, '')
    .replace(/…/g, '')
    .trim();
}
