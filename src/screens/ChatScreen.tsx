import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import type { Conversation } from '@/chat/types';
import { useConversation } from '@/chat/useConversation';
import { MascotBadge } from '@/components/mascot/Mascot';
import { Button, IconButton } from '@/components/ui/Button';
import { TappableText } from '@/components/WordPopover';
import { AccentBar } from '@/lesson/exercises/shared';
import { speak } from '@/audio/tts';
import { sfx } from '@/audio/sfx';
import { useLanguageName } from '@/lib/useCourse';

/* ============================================================================
   CHAT — texting practice
   ----------------------------------------------------------------------------
   A messaging thread. You type whatever you want in the target language; matching is
   forgiving (see chat/matching.ts) so any reasonable phrasing lands.

   Every incoming message is tappable word-by-word, so an unfamiliar word never
   stops the conversation dead.
   ========================================================================== */

export function ChatScreen({
  conversation,
  onExit,
  onFinish,
}: {
  conversation: Conversation;
  onExit: () => void;
  onFinish: (result: { accuracy: number; xp: number; used: string[] }) => void;
}) {
  const { state, turns, busy, done, hint, accuracy, xp, submit, skip, restart } =
    useConversation(conversation);

  const [draft, setDraft] = useState('');
  const [showHint, setShowHint] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { persona } = conversation;
  const language = useLanguageName();

  // Stick to the bottom as the thread grows.
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [turns.length, busy]);

  useEffect(() => {
    setShowHint(false);
  }, [state.beatIndex]);

  const send = () => {
    const text = draft.trim();
    if (!text || busy || done) return;
    sfx.select();
    submit(text);
    setDraft('');
    setShowHint(false);
  };

  return (
    <div className="flex min-h-dvh flex-col">
      {/* ---------------------------------------------------------- header */}
      <header className="sticky top-0 z-20 glass border-b border-surface-2">
        <div className="mx-auto flex max-w-2xl items-center gap-3 px-4 py-2.5">
          <IconButton label="Back to contacts" onClick={onExit}>
            <BackIcon />
          </IconButton>

          <div
            className="grid h-10 w-10 place-items-center rounded-xl text-xl"
            style={{ background: `${persona.color}22`, border: `2px solid ${persona.color}55` }}
          >
            {persona.isPim ? <MascotBadge size={28} /> : <span aria-hidden="true">{persona.emoji}</span>}
          </div>

          <div className="min-w-0 flex-1">
            <p className="truncate font-display font-extrabold text-cream">{persona.name}</p>
            <p className="truncate text-xs text-lilac-dim">
              {busy ? 'typing…' : done ? 'conversation over' : persona.role}
            </p>
          </div>

          <span className="text-xs font-extrabold text-lilac-dim tabular-nums">
            {state.beatIndex}/{conversation.beats.length}
          </span>
        </div>
      </header>

      {/* ---------------------------------------------------------- thread */}
      <div ref={scrollRef} className="mx-auto w-full max-w-2xl flex-1 space-y-3 overflow-y-auto px-4 py-5">
        <p className="pb-2 text-center text-xs text-lilac-dim">
          Reply in {language}. Tap any word to see what it means.
        </p>

        <AnimatePresence initial={false}>
          {turns.map((turn) => (
            <motion.div
              key={turn.id}
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: 'spring', stiffness: 420, damping: 30 }}
              className={`flex ${turn.from === 'me' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-[85%] ${turn.from === 'me' ? 'items-end' : ''}`}>
                <div
                  className={[
                    'rounded-2xl px-4 py-2.5',
                    turn.from === 'me'
                      ? turn.status === 'missed'
                        ? 'rounded-br-sm border-2 border-coral-600/60 bg-coral-500/15 text-coral-100'
                        : 'rounded-br-sm bg-honey-500/25 text-cream'
                      : 'rounded-bl-sm bg-surface-2 text-cream',
                  ].join(' ')}
                >
                  {turn.from === 'them' ? (
                    <TappableText text={turn.text} className="font-semibold" />
                  ) : (
                    <p className="font-semibold" lang="fr">
                      {turn.text}
                    </p>
                  )}

                  {turn.native && <p className="mt-0.5 text-sm opacity-60">{turn.native}</p>}
                </div>

                {turn.from === 'them' && (
                  <button
                    type="button"
                    onClick={() => void speak(turn.text, { rate: 0.8 })}
                    className="mt-1 text-[11px] font-bold text-lilac-dim underline underline-offset-2 hover:text-lilac"
                  >
                    🔊 hear it
                  </button>
                )}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {busy && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-start">
            <div className="flex gap-1 rounded-2xl rounded-bl-sm bg-surface-2 px-4 py-3.5">
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  className="h-2 w-2 rounded-full bg-lilac-dim"
                  animate={{ y: [0, -5, 0], opacity: [0.4, 1, 0.4] }}
                  transition={{ duration: 0.9, repeat: Infinity, delay: i * 0.15 }}
                />
              ))}
            </div>
          </motion.div>
        )}
      </div>

      {/* ------------------------------------------------------------ done */}
      {done ? (
        <div className="mx-auto w-full max-w-2xl border-t border-surface-2 px-4 py-4 glass">
          <div className="rounded-2xl border-2 border-mint-600/50 bg-mint-400/10 p-4 text-center">
            <p className="font-display text-lg font-extrabold text-mint-300">
              {Math.round(accuracy * 100)}% understood · +{xp} XP
            </p>
            <p className="mt-0.5 text-sm text-lilac">
              {state.vocabUsed.length} word{state.vocabUsed.length === 1 ? '' : 's'} you produced
              yourself.
            </p>
          </div>
          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <Button variant="outline" fullWidth onClick={restart}>
              Again
            </Button>
            <Button
              fullWidth
              onClick={() => onFinish({ accuracy, xp, used: state.vocabUsed })}
            >
              Done
            </Button>
          </div>
        </div>
      ) : (
        /* --------------------------------------------------------- composer */
        <div className="sticky bottom-0 border-t border-surface-2 glass">
          <div className="mx-auto w-full max-w-2xl px-4 py-3">
            {showHint && hint && (
              <motion.button
                type="button"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                onClick={() => {
                  setDraft(hint.text);
                  inputRef.current?.focus();
                }}
                className="mb-2 w-full rounded-xl border border-honey-600/40 bg-honey-500/10 px-3 py-2 text-left"
              >
                <span className="font-bold text-honey-300" lang="fr">
                  {hint.text}
                </span>
                <span className="ml-2 text-sm text-lilac-dim">{hint.native}</span>
                <span className="ml-2 text-xs text-lilac-dim">— tap to use</span>
              </motion.button>
            )}

            <div className="flex items-end gap-2">
              <input
                ref={inputRef}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && send()}
                placeholder={`Write in ${language}…`}
                lang="fr"
                disabled={busy}
                autoComplete="off"
                autoCorrect="off"
                spellCheck={false}
                className="min-w-0 flex-1 rounded-2xl border-2 border-surface-3 bg-surface px-4 py-3
                           font-semibold text-cream placeholder:text-lilac-dim/60
                           focus:border-honey-500 focus:outline-none disabled:opacity-50"
              />
              <motion.button
                type="button"
                onClick={send}
                disabled={!draft.trim() || busy}
                whileTap={{ scale: 0.9 }}
                aria-label="Send"
                className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-honey-500
                           text-ink disabled:bg-surface-3 disabled:text-lilac-dim"
              >
                <SendIcon />
              </motion.button>
            </div>

            <div className="mt-2 flex items-center gap-2">
              <AccentBar onInsert={(ch) => setDraft((d) => d + ch)} disabled={busy} />
              <div className="ml-auto flex gap-3">
                <button
                  type="button"
                  onClick={() => setShowHint((v) => !v)}
                  className="text-xs font-bold text-lilac-dim underline underline-offset-4 hover:text-honey-400"
                >
                  {showHint ? 'Hide hint' : 'Hint'}
                </button>
                <button
                  type="button"
                  onClick={skip}
                  disabled={busy}
                  className="text-xs font-bold text-lilac-dim underline underline-offset-4 hover:text-lilac disabled:opacity-40"
                >
                  Skip
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SendIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 12l16-8-6 8 6 8z" fill="currentColor" />
    </svg>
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
