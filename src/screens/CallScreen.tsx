import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import type { Conversation } from '@/chat/types';
import { useConversation } from '@/chat/useConversation';
import { useSpeechRecognition } from '@/speech/useSpeechRecognition';
import { Mascot } from '@/components/mascot/Mascot';
import { Button } from '@/components/ui/Button';
import { TappableText } from '@/components/WordPopover';
import { AccentBar } from '@/lesson/exercises/shared';
import { useStore } from '@/store/useStore';
import { sfx } from '@/audio/sfx';
import { useLanguageName } from '@/lib/useCourse';

/* ============================================================================
   CALL — speaking practice as a video call
   ----------------------------------------------------------------------------
   The most direct speaking practice in the app: they talk, you talk back, and
   there is no multiple choice anywhere. Recognition feeds the same forgiving
   matcher the chat uses, so ordinary phrasing lands.

   Firefox has no SpeechRecognition, so the call falls back to typing rather
   than being hidden — the conversation is the point, the microphone is just one
   way into it.
   ========================================================================== */

type CallPhase = 'ringing' | 'connected' | 'ended';

export function CallScreen({
  conversation,
  onExit,
  onFinish,
}: {
  conversation: Conversation;
  onExit: () => void;
  onFinish: (result: { accuracy: number; xp: number; used: string[] }) => void;
}) {
  const { state, turns, busy, done, hint, accuracy, xp, submit, skip, replay } = useConversation(
    conversation,
    { speakLines: true },
  );

  const [phase, setPhase] = useState<CallPhase>('ringing');
  const [seconds, setSeconds] = useState(0);
  const [draft, setDraft] = useState('');
  const [showHint, setShowHint] = useState(false);
  const { persona } = conversation;

  const learnerName = useStore((s) => s.learnerName);
  const language = useLanguageName();

  const handleFinal = useCallback(
    (transcript: string) => {
      if (transcript.trim()) submit(transcript);
    },
    [submit],
  );

  const { supported, listening, interim, error, start, stop } = useSpeechRecognition({
    maxDurationMs: 8000,
    onFinal: handleFinal,
  });

  /* --------------------------------------------------------------- ringing */

  useEffect(() => {
    if (phase !== 'ringing') return;
    const t = setTimeout(() => {
      sfx.unlock();
      setPhase('connected');
    }, 1800);
    return () => clearTimeout(t);
  }, [phase]);

  /* ----------------------------------------------------------- call timer */

  useEffect(() => {
    if (phase !== 'connected') return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [phase]);

  useEffect(() => {
    setShowHint(false);
  }, [state.beatIndex]);

  // Stop the mic the moment the call ends, so the browser indicator clears.
  useEffect(() => {
    if (phase === 'ended') stop();
  }, [phase, stop]);

  const lastFromThem = [...turns].reverse().find((t) => t.from === 'them');
  const lastFromMe = [...turns].reverse().find((t) => t.from === 'me');

  const toggleMic = () => {
    if (busy || done) return;
    if (listening) {
      sfx.micOff();
      stop();
    } else {
      sfx.micOn();
      start();
    }
  };

  const sendTyped = () => {
    const text = draft.trim();
    if (!text || busy || done) return;
    sfx.select();
    submit(text);
    setDraft('');
  };

  const hangUp = () => {
    stop();
    setPhase('ended');
  };

  /* ---------------------------------------------------------------- render */

  return (
    <div className="relative flex min-h-dvh flex-col bg-ink">
      {/* ------------------------------------------------------- call frame */}
      <div className="relative mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-4">
        {/* header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <motion.span
              className="h-2.5 w-2.5 rounded-full"
              style={{ background: phase === 'connected' ? '#4fe0b5' : '#ffb84d' }}
              animate={{ opacity: phase === 'connected' ? [1, 0.35, 1] : 1 }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            <span className="text-xs font-extrabold uppercase tracking-wider text-lilac-dim">
              {phase === 'ringing'
                ? 'Calling…'
                : phase === 'ended'
                  ? 'Call ended'
                  : formatTime(seconds)}
            </span>
          </div>
          <span className="text-xs font-extrabold text-lilac-dim tabular-nums">
            {state.beatIndex}/{conversation.beats.length}
          </span>
        </div>

        {/* ------------------------------------------------------ their tile */}
        <div
          className="relative mt-3 flex flex-1 flex-col items-center justify-center overflow-hidden
                     rounded-3xl border-2"
          style={{
            borderColor: `${persona.color}55`,
            background: `radial-gradient(ellipse at 50% 35%, ${persona.color}22, transparent 65%), var(--color-surface)`,
          }}
        >
          {/* speaking halo */}
          {busy && phase === 'connected' && (
            <motion.div
              className="absolute h-56 w-56 rounded-full"
              style={{ border: `3px solid ${persona.color}` }}
              initial={{ opacity: 0.5, scale: 0.8 }}
              animate={{ opacity: 0, scale: 1.6 }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
            />
          )}

          <motion.div
            animate={
              phase === 'ringing'
                ? { rotate: [-4, 4, -4] }
                : busy
                  ? { y: [0, -6, 0] }
                  : { y: 0 }
            }
            transition={{ duration: phase === 'ringing' ? 0.5 : 0.8, repeat: Infinity }}
            className="relative"
          >
            {persona.isPim ? (
              <Mascot
                mood={done ? 'happy' : busy ? 'happy' : listening ? 'thinking' : 'idle'}
                size={190}
              />
            ) : (
              <div
                className="grid h-44 w-44 place-items-center rounded-full text-7xl"
                style={{ background: `${persona.color}22`, border: `3px solid ${persona.color}66` }}
              >
                <span aria-hidden="true">{persona.emoji}</span>
              </div>
            )}
          </motion.div>

          <p className="mt-3 font-display text-2xl font-extrabold text-cream">{persona.name}</p>
          <p className="text-sm text-lilac-dim">{persona.role}</p>

          {/* ------------------------------------------------------ captions */}
          {phase === 'connected' && lastFromThem && (
            <motion.div
              key={lastFromThem.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mx-4 mt-5 max-w-lg rounded-2xl bg-ink/70 px-4 py-3 text-center backdrop-blur-sm"
            >
              <TappableText
                text={lastFromThem.text}
                className="font-display text-lg font-extrabold text-cream"
              />
              {lastFromThem.native && (
                <p className="mt-1 text-sm text-lilac-dim">{lastFromThem.native}</p>
              )}
              <button
                type="button"
                onClick={replay}
                className="mt-1.5 text-[11px] font-bold text-lilac-dim underline underline-offset-2 hover:text-lilac"
              >
                🔊 say it again
              </button>
            </motion.div>
          )}

          {/* ---------------------------------------------------- self view */}
          <div className="absolute bottom-3 right-3 w-28 overflow-hidden rounded-2xl border-2 border-surface-3 bg-ink-2 p-2">
            <p className="truncate text-center text-[10px] font-extrabold uppercase tracking-wider text-lilac-dim">
              {learnerName || 'You'}
            </p>
            <div className="mt-1 flex h-10 items-end justify-center gap-1">
              {listening ? (
                [0, 1, 2, 3, 4].map((i) => (
                  <motion.span
                    key={i}
                    className="w-1.5 rounded-full bg-coral-400"
                    animate={{ height: [5, 8 + Math.random() * 22, 5] }}
                    transition={{
                      duration: 0.45 + Math.random() * 0.35,
                      repeat: Infinity,
                      delay: i * 0.06,
                    }}
                  />
                ))
              ) : (
                <span className="pb-2 text-2xl" aria-hidden="true">
                  {done ? '👋' : '🙂'}
                </span>
              )}
            </div>
            <p className="truncate text-center text-[10px] text-lilac-dim">
              {listening ? 'speaking' : 'muted'}
            </p>
          </div>
        </div>

        {/* --------------------------------------------------- your last line */}
        <div className="mt-3 min-h-[3.25rem]">
          <AnimatePresence mode="wait">
            {listening && interim ? (
              <motion.p
                key="interim"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="rounded-2xl bg-surface-2 px-4 py-3 text-center font-semibold text-lilac"
                lang="fr"
              >
                {interim}…
              </motion.p>
            ) : lastFromMe ? (
              <motion.p
                key={lastFromMe.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className={`rounded-2xl px-4 py-3 text-center font-semibold ${
                  lastFromMe.status === 'missed'
                    ? 'bg-coral-500/15 text-coral-200'
                    : 'bg-honey-500/15 text-cream'
                }`}
                lang="fr"
              >
                “{lastFromMe.text}”
              </motion.p>
            ) : null}
          </AnimatePresence>
        </div>

        {error && (
          <p className="rounded-xl border border-coral-600/50 bg-coral-500/10 px-4 py-2 text-center text-sm font-bold text-coral-300">
            {error}
          </p>
        )}

        {/* ------------------------------------------------------- controls */}
        {phase === 'connected' && !done && (
          <div className="mt-3">
            {showHint && hint && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-3 rounded-xl border border-honey-600/40 bg-honey-500/10 px-3 py-2 text-center"
              >
                <span className="font-bold text-honey-300" lang="fr">
                  {hint.text}
                </span>
                <span className="ml-2 text-sm text-lilac-dim">{hint.native}</span>
              </motion.div>
            )}

            {supported ? (
              <div className="flex items-center justify-center gap-5">
                <SmallControl label="Hint" onClick={() => setShowHint((v) => !v)}>
                  💡
                </SmallControl>

                <motion.button
                  type="button"
                  onClick={toggleMic}
                  disabled={busy}
                  aria-label={listening ? 'Stop speaking' : 'Hold to speak'}
                  whileTap={{ scale: 0.92 }}
                  animate={listening ? { scale: [1, 1.06, 1] } : { scale: 1 }}
                  transition={listening ? { duration: 1.1, repeat: Infinity } : {}}
                  className={`relative grid h-20 w-20 place-items-center rounded-full btn-3d ${
                    listening
                      ? 'border-coral-600 bg-coral-500 text-white'
                      : 'border-mint-600 bg-mint-400 text-ink'
                  } disabled:opacity-40`}
                >
                  {listening && (
                    <motion.span
                      className="absolute inset-0 rounded-full border-2 border-coral-400"
                      initial={{ opacity: 0.7, scale: 1 }}
                      animate={{ opacity: 0, scale: 1.7 }}
                      transition={{ duration: 1.3, repeat: Infinity, ease: 'easeOut' }}
                    />
                  )}
                  <MicIcon listening={listening} />
                </motion.button>

                <SmallControl label="Skip" onClick={skip}>
                  ⏭️
                </SmallControl>
              </div>
            ) : (
              /* --- no recognition: type instead --- */
              <div>
                <p className="mb-2 text-center text-xs text-lilac-dim">
                  This browser can't hear you — type your reply instead. Calls work in Chrome,
                  Edge and Opera.
                </p>
                <div className="flex items-end gap-2">
                  <input
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && sendTyped()}
                    placeholder={`Answer in ${language}…`}
                    lang="fr"
                    disabled={busy}
                    className="min-w-0 flex-1 rounded-2xl border-2 border-surface-3 bg-surface px-4 py-3
                               font-semibold text-cream placeholder:text-lilac-dim/60
                               focus:border-honey-500 focus:outline-none disabled:opacity-50"
                  />
                  <Button onClick={sendTyped} disabled={!draft.trim() || busy}>
                    Send
                  </Button>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <AccentBar onInsert={(ch) => setDraft((d) => d + ch)} disabled={busy} />
                  <button
                    type="button"
                    onClick={() => setShowHint((v) => !v)}
                    className="ml-auto text-xs font-bold text-lilac-dim underline underline-offset-4 hover:text-honey-400"
                  >
                    Hint
                  </button>
                </div>
              </div>
            )}

            <p className="mt-3 text-center text-xs text-lilac-dim">
              {busy
                ? `${persona.name} is speaking…`
                : listening
                  ? 'Listening — tap again when you finish'
                  : supported
                    ? 'Tap the mic and answer'
                    : ''}
            </p>
          </div>
        )}

        {/* ------------------------------------------------------- hang up */}
        <div className="mt-4 flex justify-center">
          {done || phase === 'ended' ? (
            <div className="w-full max-w-sm">
              <div className="rounded-2xl border-2 border-mint-600/50 bg-mint-400/10 p-4 text-center">
                <p className="font-display text-lg font-extrabold text-mint-300">
                  {Math.round(accuracy * 100)}% understood · +{xp} XP
                </p>
                <p className="mt-0.5 text-sm text-lilac">
                  {formatTime(seconds)} on the call ·{' '}
                  {state.vocabUsed.length} word{state.vocabUsed.length === 1 ? '' : 's'} you said
                  yourself
                </p>
              </div>
              <Button
                size="lg"
                fullWidth
                className="mt-3"
                onClick={() => onFinish({ accuracy, xp, used: state.vocabUsed })}
              >
                Done
              </Button>
              <Button variant="ghost" fullWidth className="mt-2" onClick={onExit}>
                Back to contacts
              </Button>
            </div>
          ) : (
            <motion.button
              type="button"
              onClick={hangUp}
              whileTap={{ scale: 0.9 }}
              aria-label="End call"
              className="grid h-14 w-14 place-items-center rounded-full bg-coral-500 text-white btn-3d border-coral-600"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M6.5 3h3l1.5 4-2 1.5a12 12 0 0 0 5.5 5.5L16 12l4 1.5v3a2 2 0 0 1-2.2 2A16 16 0 0 1 4 6.2 2 2 0 0 1 6 4z"
                  fill="currentColor"
                  transform="rotate(135 12 12)"
                />
              </svg>
            </motion.button>
          )}
        </div>
      </div>

      {/* ------------------------------------------------------ ringing veil
          Enter-only. This covers the whole call, so if it ever needed an exit
          animation to finish before unmounting, a stalled animation would leave
          the learner staring at a permanent "ring… ring…". */}
      {phase === 'ringing' && (
          <motion.div
            initial={{ opacity: 1 }}
            className="absolute inset-0 z-20 grid place-items-center bg-ink/90 backdrop-blur-sm"
          >
            <div className="text-center">
              <motion.div
                animate={{ rotate: [-8, 8, -8], scale: [1, 1.05, 1] }}
                transition={{ duration: 0.6, repeat: Infinity }}
              >
                {persona.isPim ? (
                  <Mascot mood="happy" size={150} className="mx-auto" />
                ) : (
                  <div className="mx-auto grid h-32 w-32 place-items-center rounded-full bg-surface-2 text-6xl">
                    <span aria-hidden="true">{persona.emoji}</span>
                  </div>
                )}
              </motion.div>
              <p className="mt-4 font-display text-2xl font-extrabold text-cream">
                Calling {persona.name}…
              </p>
              <motion.p
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{ duration: 1.4, repeat: Infinity }}
                className="mt-1 text-sm text-lilac-dim"
              >
                ring… ring…
              </motion.p>
              <Button variant="ghost" className="mt-6" onClick={onExit}>
                Cancel
              </Button>
            </div>
          </motion.div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */

function SmallControl({
  children,
  label,
  onClick,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.9 }}
      aria-label={label}
      title={label}
      className="grid h-12 w-12 place-items-center rounded-full border-2 border-surface-3 bg-surface text-xl
                 hover:bg-surface-2"
    >
      {children}
    </motion.button>
  );
}

function MicIcon({ listening }: { listening: boolean }) {
  return (
    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" aria-hidden="true">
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

function formatTime(total: number): string {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}
