import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { sfx } from '@/audio/sfx';

/* ============================================================================
   Small shared UI pieces. Everything here animates — nothing snaps.
   ========================================================================== */

/* ------------------------------------------------------------------ Progress */

export function ProgressBar({
  value,
  className = '',
  celebrate = false,
  color = 'var(--color-honey-500)',
}: {
  /** 0..1 */
  value: number;
  className?: string;
  /** Bounces the bar when the lesson finishes. */
  celebrate?: boolean;
  color?: string;
}) {
  const pct = Math.max(0, Math.min(1, value)) * 100;

  return (
    <div className={`relative h-4 w-full overflow-hidden rounded-full bg-surface-2 ${className}`}>
      <motion.div
        className="absolute inset-y-0 left-0 rounded-full"
        style={{ background: color }}
        initial={{ width: 0 }}
        animate={{
          width: `${pct}%`,
          scaleY: celebrate ? [1, 1.35, 0.9, 1.12, 1] : 1,
        }}
        transition={{
          width: { type: 'spring', stiffness: 180, damping: 24 },
          scaleY: { duration: 0.6, ease: 'easeOut' },
        }}
      >
        {/* gloss */}
        <div className="absolute inset-x-1 top-0.5 h-1 rounded-full bg-white/35" />
      </motion.div>
    </div>
  );
}

/* --------------------------------------------------------------- XP counter */

/**
 * Ticks up to `value` rather than jumping. Plays a soft click each tick when
 * `sound` is on.
 */
export function AnimatedNumber({
  value,
  duration = 1.1,
  sound = false,
  className = '',
}: {
  value: number;
  duration?: number;
  sound?: boolean;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(0);
  const spring = useSpring(mv, { duration: duration * 1000, bounce: 0 });
  const rounded = useTransform(spring, (v) => Math.round(v).toLocaleString());
  // Seed with the real value so the number is never wrong if the animation
  // can't run (reduced motion, or a tab that isn't compositing frames).
  const [text, setText] = useState(() => value.toLocaleString());
  const lastTick = useRef(0);

  useEffect(() => {
    if (reduce) {
      setText(value.toLocaleString());
      return;
    }
    // Rewind to 0, then travel to the real value on the next tick. `text` is
    // deliberately NOT reset to "0" here: if the animation can't run (a tab that
    // isn't compositing frames), the subscription below never fires and the
    // seeded, correct value stays on screen instead of a permanent zero.
    mv.jump(0);
    const id = setTimeout(() => mv.set(value), 0);
    return () => clearTimeout(id);
  }, [value, mv, reduce]);

  useEffect(() => {
    if (reduce) return;
    return rounded.on('change', (v) => {
      setText(v);
      if (sound) {
        const n = Number(v.replace(/,/g, ''));
        if (n !== lastTick.current && n % 3 === 0) {
          lastTick.current = n;
          sfx.tick();
        }
      }
    });
  }, [rounded, sound, reduce]);

  return <span className={className}>{text}</span>;
}

/* ------------------------------------------------------------------- Hearts */

export function Hearts({ count, max = 5 }: { count: number; max?: number }) {
  return (
    <div className="flex items-center gap-1" aria-label={`${count} of ${max} hearts remaining`}>
      <AnimatePresence initial={false}>
        <motion.div key="icon" className="text-coral-400">
          <HeartIcon filled={count > 0} />
        </motion.div>
      </AnimatePresence>
      <motion.span
        key={count}
        initial={{ scale: 1.5, color: '#ff7a7a' }}
        animate={{ scale: 1, color: count > 1 ? '#fdf7ee' : '#ff7a7a' }}
        transition={{ type: 'spring', stiffness: 500, damping: 18 }}
        className="font-display text-lg font-extrabold tabular-nums"
      >
        {count}
      </motion.span>
    </div>
  );
}

export function HeartIcon({ filled = true, size = 22 }: { filled?: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M12 21s-7.5-4.7-9.4-9.1C1.1 8.3 3 4.9 6.4 4.5c2-.2 3.6.8 4.6 2.2l1 1.4 1-1.4c1-1.4 2.6-2.4 4.6-2.2 3.4.4 5.3 3.8 3.8 7.4C19.5 16.3 12 21 12 21z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth={filled ? 0 : 2}
        opacity={filled ? 1 : 0.4}
      />
    </svg>
  );
}

/* --------------------------------------------------------------- Streak fire */

/**
 * The flame grows and intensifies with the streak. At 0 it's a cold grey ember,
 * which reads as "you have something to lose" without being punitive.
 */
export function StreakFlame({ streak, size = 26 }: { streak: number; size?: number }) {
  const lit = streak > 0;
  const intensity = Math.min(streak / 30, 1);

  const outer = lit ? mix('#ff7a2f', '#ff2f6d', intensity) : '#4b3585';
  const inner = lit ? mix('#ffd76e', '#ffb84d', intensity) : '#33235e';

  return (
    <div
      className={lit ? 'animate-flicker' : ''}
      style={{ filter: lit ? `drop-shadow(0 0 ${4 + intensity * 10}px ${outer}88)` : 'none' }}
    >
      <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M12 2c.6 3.4-1.2 4.7-2.6 6.2C8 9.7 6.8 11.2 6.8 13.6 6.8 17.1 9.1 22 12 22s5.2-4.9 5.2-8.4c0-2.9-1.6-4.4-3-6.1-.7-.8-1.3-1.7-1.5-2.6-.4 1.3-1.3 2.2-2.2 3.1.4-2.1 1-4 1.5-6z"
          fill={outer}
        />
        <path
          d="M12 12c.4 1.8-.7 2.5-1.4 3.3-.5.6-1 1.4-1 2.5 0 1.8 1.2 4.2 2.4 4.2s2.4-2.4 2.4-4.2c0-1.5-.8-2.3-1.5-3.1-.4-.5-.8-1.1-.9-1.7z"
          fill={inner}
        />
      </svg>
    </div>
  );
}

function mix(a: string, b: string, t: number): string {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const out = pa.map((v, i) => Math.round(v + (pb[i] - v) * t));
  return `#${out.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

/* -------------------------------------------------------------------- Berry */

/** The app currency. Berries, not gems — it fits the Bramble identity. */
export function BerryIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="9" cy="14" r="4.6" fill="#ff4f88" />
      <circle cx="15" cy="14" r="4.6" fill="#e42c68" />
      <circle cx="12" cy="9.5" r="4.6" fill="#ff7ea8" />
      <circle cx="10.4" cy="8.2" r="1.5" fill="#fff" opacity="0.55" />
      <path d="M12 5.4c0-1.6 1.2-2.9 2.8-3.1-.2 1.7-1.3 2.9-2.8 3.1z" fill="#4fe0b5" />
    </svg>
  );
}

/* ------------------------------------------------------------------ Confetti */

interface Particle {
  id: number;
  x: number;
  color: string;
  rotate: number;
  delay: number;
  drift: number;
  shape: 'rect' | 'circle';
  size: number;
}

const CONFETTI_COLORS = ['#ffb84d', '#ff4f88', '#4fe0b5', '#7cc4ff', '#ffcb6e', '#a37cf5'];

/**
 * Particle burst for lesson completion and level-ups. Renders fixed-position
 * over everything, then unmounts itself.
 */
export function Confetti({ count = 70, duration = 2600 }: { count?: number; duration?: number }) {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    setParticles(
      Array.from({ length: count }, (_, id) => ({
        id,
        x: Math.random() * 100,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
        rotate: Math.random() * 720 - 360,
        delay: Math.random() * 0.45,
        drift: (Math.random() - 0.5) * 220,
        shape: Math.random() > 0.45 ? 'rect' : 'circle',
        size: 7 + Math.random() * 9,
      })),
    );
    const t = setTimeout(() => setParticles([]), duration);
    return () => clearTimeout(t);
  }, [count, duration]);

  if (!particles.length) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-[100] overflow-hidden" aria-hidden="true">
      {particles.map((p) => (
        <motion.div
          key={p.id}
          className="absolute"
          style={{
            left: `${p.x}%`,
            top: '-6%',
            width: p.size,
            height: p.shape === 'rect' ? p.size * 0.55 : p.size,
            borderRadius: p.shape === 'circle' ? '50%' : 2,
            background: p.color,
          }}
          initial={{ y: 0, opacity: 1, rotate: 0 }}
          animate={{
            y: ['0vh', '112vh'],
            x: [0, p.drift],
            rotate: p.rotate,
            opacity: [1, 1, 0.9, 0],
          }}
          transition={{
            duration: 1.9 + Math.random() * 1,
            delay: p.delay,
            ease: [0.1, 0.4, 0.7, 1],
          }}
        />
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ Skeleton */

export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`shimmer rounded-2xl ${className}`} />;
}

/** Full-screen shimmer used while the save file loads. */
export function ScreenSkeleton() {
  return (
    <div className="mx-auto w-full max-w-2xl space-y-5 px-5 py-10">
      <Skeleton className="h-14 w-2/3" />
      <Skeleton className="h-5 w-1/2" />
      <div className="grid gap-4 pt-6">
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-28 w-full" />
        <Skeleton className="h-28 w-full" />
      </div>
    </div>
  );
}

/* --------------------------------------------------------------------- Modal */

export function Modal({
  open,
  onClose,
  children,
  labelledBy,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  labelledBy?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 grid place-items-center p-5"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <div className="absolute inset-0 bg-ink/80 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby={labelledBy}
            className="relative w-full max-w-md rounded-3xl border-2 border-surface-3 bg-surface p-7 shadow-2xl"
            initial={{ scale: 0.88, y: 30, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.92, y: 14, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* ------------------------------------------------------------------- Chip */

export function Chip({
  children,
  tone = 'neutral',
  className = '',
}: {
  children: ReactNode;
  tone?: 'neutral' | 'honey' | 'mint' | 'berry' | 'sky';
  className?: string;
}) {
  const tones = {
    neutral: 'bg-surface-2 text-lilac',
    honey: 'bg-honey-500/15 text-honey-400',
    mint: 'bg-mint-400/15 text-mint-300',
    berry: 'bg-berry-500/15 text-berry-300',
    sky: 'bg-sky-400/15 text-sky-400',
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-extrabold uppercase tracking-wider ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

/* ------------------------------------------------------- Tiny markdown-lite */

/** Renders **bold**, *italic* and paragraph breaks. Deliberately minimal —
 *  grammar notes need emphasis, not a full markdown dependency. */
export function RichText({ text, className = '' }: { text: string; className?: string }) {
  const blocks = text.split('\n\n');

  return (
    <div className={className}>
      {blocks.map((block, bi) => {
        if (block.trim() === '---') return <hr key={bi} className="my-4 border-surface-3" />;
        return (
          <p key={bi} className={bi > 0 ? 'mt-3' : ''}>
            {block.split('\n').map((line, li) => (
              <span key={li}>
                {li > 0 && <br />}
                {renderInline(line)}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}

function renderInline(line: string): ReactNode[] {
  const parts: ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let key = 0;

  while ((m = regex.exec(line))) {
    if (m.index > last) parts.push(line.slice(last, m.index));
    const token = m[0];
    if (token.startsWith('**')) {
      parts.push(
        <strong key={key++} className="font-extrabold text-cream">
          {token.slice(2, -2)}
        </strong>,
      );
    } else {
      parts.push(
        <em key={key++} className="italic text-honey-300">
          {token.slice(1, -1)}
        </em>,
      );
    }
    last = m.index + token.length;
  }
  if (last < line.length) parts.push(line.slice(last));
  return parts;
}
