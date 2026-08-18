import { motion } from 'framer-motion';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { speak, ttsSupported } from '@/audio/tts';
import { sfx } from '@/audio/sfx';
import { useStore } from '@/store/useStore';
import { TappableText } from '@/components/WordPopover';
import { getCourse } from '@/content';

/* ============================================================================
   Shared building blocks for the exercise widgets.
   ========================================================================== */

/** The instruction line at the top of every exercise. */
export function Instruction({ children }: { children: ReactNode }) {
  return (
    <motion.h2
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="font-display text-2xl font-extrabold text-cream sm:text-3xl"
    >
      {children}
    </motion.h2>
  );
}

/* --------------------------------------------------------------- Audio button */

interface AudioButtonProps {
  text: string;
  lang?: string;
  size?: 'sm' | 'md' | 'lg';
  /** Renders the half-speed variant instead of the normal one. */
  slow?: boolean;
  autoPlay?: boolean;
  className?: string;
}

/**
 * Speaker button. Animates a pulse ring while speaking so there's visible
 * feedback even when the device is muted.
 */
export function AudioButton({
  text,
  lang,
  size = 'md',
  slow = false,
  autoPlay = false,
  className = '',
}: AudioButtonProps) {
  const [speaking, setSpeaking] = useState(false);
  const voiceURI = useStore((s) => s.settings.voiceURI);
  const rate = useStore((s) => s.settings.ttsRate);
  const played = useRef(false);

  const dims = {
    sm: 'h-11 w-11',
    md: 'h-16 w-16',
    lg: 'h-24 w-24',
  }[size];

  const iconSize = { sm: 18, md: 26, lg: 38 }[size];

  const play = async () => {
    if (speaking) return;
    setSpeaking(true);
    await speak(text, {
      lang,
      rate: slow ? 0.55 : rate,
      voiceURI,
      onEnd: () => setSpeaking(false),
    });
    setSpeaking(false);
  };

  useEffect(() => {
    if (autoPlay && !played.current && ttsSupported()) {
      played.current = true;
      // Small delay so the screen transition finishes first.
      const t = setTimeout(() => void play(), 420);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPlay, text]);

  const unsupported = !ttsSupported();

  return (
    <motion.button
      type="button"
      onClick={() => void play()}
      disabled={unsupported}
      aria-label={slow ? 'Play slowly' : 'Play audio'}
      title={unsupported ? 'Speech synthesis is unavailable in this browser' : slow ? 'Play slowly' : 'Play audio'}
      whileTap={{ scale: 0.9 }}
      whileHover={{ scale: 1.05 }}
      transition={{ type: 'spring', stiffness: 600, damping: 20 }}
      className={[
        'relative grid shrink-0 place-items-center rounded-2xl btn-3d',
        slow
          ? 'border-surface-3 bg-surface-2 text-lilac'
          : 'border-sky-500 bg-sky-400 text-ink',
        'disabled:cursor-not-allowed disabled:opacity-40',
        dims,
        className,
      ].join(' ')}
    >
      {speaking && (
        <motion.span
          className="absolute inset-0 rounded-2xl border-2 border-sky-400"
          initial={{ opacity: 0.8, scale: 1 }}
          animate={{ opacity: 0, scale: 1.45 }}
          transition={{ duration: 0.9, repeat: Infinity, ease: 'easeOut' }}
        />
      )}
      <SpeakerIcon size={iconSize} slow={slow} animating={speaking} />
    </motion.button>
  );
}

function SpeakerIcon({ size, slow, animating }: { size: number; slow: boolean; animating: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4 9.5v5a1 1 0 0 0 1 1h3l4 3.5V5L8 8.5H5a1 1 0 0 0-1 1z" fill="currentColor" />
      <motion.path
        d="M15.5 9a4 4 0 0 1 0 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        animate={animating ? { opacity: [0.35, 1, 0.35] } : { opacity: 1 }}
        transition={{ duration: 0.8, repeat: animating ? Infinity : 0 }}
      />
      {!slow && (
        <motion.path
          d="M18.5 6.5a8 8 0 0 1 0 11"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          animate={animating ? { opacity: [0.2, 1, 0.2] } : { opacity: 1 }}
          transition={{ duration: 0.8, repeat: animating ? Infinity : 0, delay: 0.15 }}
        />
      )}
      {slow && <path d="M16 5l3 3-3 3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none" />}
    </svg>
  );
}

/* ------------------------------------------------------------ Prompt display */

/** Large target-language phrase with an inline speaker. */
export function TargetPrompt({
  text,
  audio,
  translation,
  /** Set false when the text is in the learner's own language. */
  tappable = true,
}: {
  text: string;
  audio?: string;
  translation?: string;
  tappable?: boolean;
}) {
  return (
    <div className="flex items-center gap-4">
      {audio && <AudioButton text={audio} size="md" />}
      <div>
        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: 0.05 }}
          className="font-display text-3xl leading-tight font-extrabold text-cream sm:text-4xl"
        >
          {tappable ? <TappableText text={text} /> : text}
        </motion.div>
        {translation && <p className="mt-1 text-sm text-lilac-dim">{translation}</p>}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------- Option button */

export type OptionState = 'idle' | 'selected' | 'correct' | 'wrong' | 'reveal';

export function OptionButton({
  children,
  state,
  onClick,
  disabled,
  index,
  className = '',
}: {
  children: ReactNode;
  state: OptionState;
  onClick: () => void;
  disabled?: boolean;
  index?: number;
  className?: string;
}) {
  const styles: Record<OptionState, string> = {
    idle: 'border-surface-3 bg-surface text-cream hover:bg-surface-2 hover:border-hairline',
    selected: 'border-sky-500 bg-sky-400/15 text-sky-400',
    correct: 'border-mint-600 bg-mint-400/20 text-mint-300',
    wrong: 'border-coral-600 bg-coral-500/20 text-coral-300',
    reveal: 'border-mint-600 bg-mint-400/10 text-mint-300',
  };

  return (
    <motion.button
      type="button"
      onClick={() => {
        if (!disabled) {
          sfx.select();
          onClick();
        }
      }}
      disabled={disabled}
      initial={{ opacity: 0, y: 14 }}
      animate={{
        opacity: 1,
        y: 0,
        x: state === 'wrong' ? [0, -7, 7, -4, 4, 0] : 0,
      }}
      transition={{
        opacity: { duration: 0.25, delay: (index ?? 0) * 0.05 },
        y: { duration: 0.25, delay: (index ?? 0) * 0.05 },
        x: { duration: 0.4 },
      }}
      whileTap={disabled ? undefined : { scale: 0.97, y: 2 }}
      className={[
        'btn-3d w-full px-5 py-4 text-left text-lg font-bold normal-case tracking-normal',
        'disabled:cursor-default',
        styles[state],
        className,
      ].join(' ')}
    >
      {children}
    </motion.button>
  );
}

/* --------------------------------------------------------------- Word tile */

export function WordTile({
  word,
  onClick,
  disabled,
  ghost = false,
  state = 'idle',
}: {
  word: string;
  onClick?: () => void;
  disabled?: boolean;
  /** Renders an empty placeholder holding the tile's slot in the bank. */
  ghost?: boolean;
  state?: 'idle' | 'correct' | 'wrong';
}) {
  if (ghost) {
    return (
      <div
        className="rounded-xl border-2 border-dashed border-surface-3 px-4 py-2.5 text-lg font-bold opacity-0"
        aria-hidden="true"
      >
        {word}
      </div>
    );
  }

  const styles = {
    idle: 'border-surface-3 bg-surface text-cream hover:bg-surface-2',
    correct: 'border-mint-600 bg-mint-400/20 text-mint-300',
    wrong: 'border-coral-600 bg-coral-500/20 text-coral-300',
  }[state];

  return (
    <motion.button
      type="button"
      layout
      layoutId={undefined}
      onClick={onClick}
      disabled={disabled}
      initial={{ opacity: 0, scale: 0.85 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.85 }}
      whileTap={disabled ? undefined : { scale: 0.93, y: 2 }}
      transition={{ type: 'spring', stiffness: 520, damping: 32 }}
      className={`btn-3d px-4 py-2.5 text-lg font-bold normal-case tracking-normal disabled:cursor-default ${styles}`}
    >
      {word}
    </motion.button>
  );
}

/* ------------------------------------------------------------- Text input */

export function AnswerInput({
  value,
  onChange,
  placeholder,
  disabled,
  onSubmit,
  multiline = false,
  lang,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  disabled?: boolean;
  onSubmit?: () => void;
  multiline?: boolean;
  lang?: string;
}) {
  const ref = useRef<HTMLTextAreaElement | HTMLInputElement>(null);

  useEffect(() => {
    // Autofocus on desktop only — on mobile it yanks the keyboard up and hides
    // the exercise before the learner has read it.
    if (window.matchMedia('(min-width: 768px)').matches) {
      ref.current?.focus();
    }
  }, []);

  const common = {
    value,
    disabled,
    lang,
    placeholder: placeholder ?? 'Type your answer…',
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value),
    className:
      'w-full rounded-2xl border-2 border-surface-3 bg-surface px-5 py-4 text-xl font-semibold text-cream ' +
      'placeholder:text-lilac-dim/60 focus:border-sky-500 focus:outline-none disabled:opacity-70 transition-colors',
    autoComplete: 'off',
    autoCorrect: 'off',
    autoCapitalize: 'off',
    spellCheck: false,
  };

  if (multiline) {
    return (
      <textarea
        {...common}
        ref={ref as React.Ref<HTMLTextAreaElement>}
        rows={3}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            onSubmit?.();
          }
        }}
      />
    );
  }

  return (
    <input
      {...common}
      ref={ref as React.Ref<HTMLInputElement>}
      type="text"
      onKeyDown={(e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          onSubmit?.();
        }
      }}
    />
  );
}

/* -------------------------------------------------- Accent helper keyboard */

/**
 * Tap-to-insert accent row, using whichever characters the active course needs.
 * Typing é or ß on a US keyboard is genuinely annoying; grading forgives missing
 * accents, but learners should still be able to write them properly.
 */
export function AccentBar({ onInsert, disabled }: { onInsert: (ch: string) => void; disabled?: boolean }) {
  const courseId = useStore((s) => s.courseId);
  const accents = getCourse(courseId).accents;

  return (
    <div className="flex flex-wrap gap-1.5">
      {accents.map((ch) => (
        <motion.button
          key={ch}
          type="button"
          disabled={disabled}
          onClick={() => {
            sfx.tick();
            onInsert(ch);
          }}
          whileTap={{ scale: 0.88 }}
          className="h-9 w-9 rounded-lg border border-surface-3 bg-surface-2 text-base font-bold text-lilac
                     hover:bg-surface-3 hover:text-cream disabled:opacity-40"
        >
          {ch}
        </motion.button>
      ))}
    </div>
  );
}
