import { motion, useReducedMotion, type Variants } from 'framer-motion';
import { useEffect, useState } from 'react';

/* ============================================================================
   PIM — the Bramble mascot
   ----------------------------------------------------------------------------
   An original character: a round hedgehog with a plum-to-berry quill gradient
   and honey-tipped spines. Not an owl, not green, not derived from any other
   language app's mascot.

   Personality: eager, a little clumsy, extremely proud of you. When you get
   something wrong Pim curls inward and the quills flatten; when you get it
   right the quills flare and Pim does a spin-hop.
   ========================================================================== */

export type MascotMood = 'idle' | 'happy' | 'sad' | 'cheer' | 'thinking' | 'sleep';
export type MascotOutfit = 'none' | 'beret' | 'scarf' | 'shades' | 'crown';

interface MascotProps {
  mood?: MascotMood;
  outfit?: MascotOutfit;
  size?: number;
  className?: string;
  /** Disables the ambient float, e.g. when embedded in a dense list. */
  still?: boolean;
}

/* --- Whole-body motion per mood ------------------------------------------ */
const bodyVariants: Variants = {
  idle: {
    y: [0, -5, 0],
    rotate: [0, 0.8, 0, -0.8, 0],
    scale: 1,
    transition: { duration: 3.4, repeat: Infinity, ease: 'easeInOut' },
  },
  happy: {
    y: [0, -22, 0, -9, 0],
    rotate: [0, -6, 6, -3, 0],
    scale: [1, 1.06, 1],
    transition: { duration: 0.85, ease: [0.34, 1.56, 0.64, 1] },
  },
  cheer: {
    y: [0, -34, 0, -14, 0, -5, 0],
    rotate: [0, -10, 10, -6, 4, 0],
    scale: [1, 1.1, 0.96, 1.04, 1],
    transition: { duration: 1.25, ease: [0.34, 1.56, 0.64, 1] },
  },
  sad: {
    y: [0, 7, 5],
    rotate: [0, -3, -2],
    scale: [1, 0.93, 0.95],
    transition: { duration: 0.55, ease: 'easeOut' },
  },
  thinking: {
    y: [0, -3, 0],
    rotate: [0, 3, 0, -1, 0],
    scale: 1,
    transition: { duration: 2.6, repeat: Infinity, ease: 'easeInOut' },
  },
  sleep: {
    y: [0, -2.5, 0],
    rotate: 6,
    scale: [1, 1.03, 1],
    transition: { duration: 4.2, repeat: Infinity, ease: 'easeInOut' },
  },
};

/* --- Quills flare when proud, flatten when sad --------------------------- */
const quillVariants: Variants = {
  idle: { scale: 1, y: 0, transition: { duration: 0.4 } },
  thinking: { scale: 1, y: 0, transition: { duration: 0.4 } },
  sleep: { scale: 0.96, y: 2, transition: { duration: 0.6 } },
  happy: { scale: 1.1, y: -3, transition: { duration: 0.35, ease: [0.34, 1.56, 0.64, 1] } },
  cheer: {
    scale: [1, 1.2, 1.12],
    y: [-0, -6, -4],
    transition: { duration: 0.6, ease: [0.34, 1.56, 0.64, 1] },
  },
  sad: { scale: 0.86, y: 5, transition: { duration: 0.4, ease: 'easeOut' } },
};

export function Mascot({
  mood = 'idle',
  outfit = 'none',
  size = 140,
  className = '',
  still = false,
}: MascotProps) {
  const reduce = useReducedMotion();
  const [blink, setBlink] = useState(false);

  // Idle blinking — irregular intervals read as alive; metronomic reads as broken.
  useEffect(() => {
    if (reduce || mood === 'sleep') return;
    let timer: number;
    const loop = () => {
      timer = window.setTimeout(
        () => {
          setBlink(true);
          window.setTimeout(() => setBlink(false), 130);
          loop();
        },
        2200 + Math.random() * 3600,
      );
    };
    loop();
    return () => window.clearTimeout(timer);
  }, [reduce, mood]);

  const animateKey = reduce || still ? 'thinking' : mood;
  const eyesShut = blink || mood === 'sleep';

  return (
    <motion.svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label={`Pim the hedgehog, looking ${moodLabel(mood)}`}
      variants={bodyVariants}
      animate={animateKey}
      initial={false}
      style={{ overflow: 'visible' }}
    >
      <defs>
        <linearGradient id="pim-quill" x1="0.15" y1="0" x2="0.85" y2="1">
          <stop offset="0%" stopColor="#8b5cf6" />
          <stop offset="45%" stopColor="#6d3fd4" />
          <stop offset="100%" stopColor="#4a2596" />
        </linearGradient>
        <linearGradient id="pim-quill-tip" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffcb6e" />
          <stop offset="100%" stopColor="#ff7ea8" />
        </linearGradient>
        <linearGradient id="pim-face" x1="0.3" y1="0" x2="0.7" y2="1">
          <stop offset="0%" stopColor="#ffe9cf" />
          <stop offset="100%" stopColor="#f6cfa4" />
        </linearGradient>
        <radialGradient id="pim-cheek" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0%" stopColor="#ff7ea8" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#ff7ea8" stopOpacity="0" />
        </radialGradient>
        <filter id="pim-soft" x="-50%" y="-50%" width="200%" height="200%">
          <feDropShadow dx="0" dy="5" stdDeviation="7" floodColor="#0d0720" floodOpacity="0.45" />
        </filter>
      </defs>

      {/* Ground shadow — shrinks as Pim rises, which sells the hop.
          Animated via scale rather than the `rx` attribute: `rx` also exists as
          a CSS property whose computed value is often "auto", which makes it
          unreliable to animate. A transform is always well-defined. */}
      <motion.ellipse
        cx="100"
        cy="182"
        rx="46"
        ry="9"
        fill="#0d0720"
        opacity="0.4"
        style={{ originX: '100px', originY: '182px' }}
        animate={
          reduce || still
            ? { scaleX: 1, opacity: 0.4 }
            : mood === 'cheer'
              ? { scaleX: [1, 0.65, 0.91, 0.78, 1], opacity: [0.4, 0.2, 0.36, 0.3, 0.4] }
              : mood === 'happy'
                ? { scaleX: [1, 0.74, 1], opacity: [0.4, 0.24, 0.4] }
                : { scaleX: [1, 0.93, 1], opacity: [0.4, 0.36, 0.4] }
        }
        transition={
          mood === 'idle'
            ? { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
            : { duration: mood === 'cheer' ? 1.25 : 0.85, ease: 'easeInOut' }
        }
      />

      <g filter="url(#pim-soft)">
        {/* ---- Quill mound (the back of the hedgehog) ---- */}
        <motion.g variants={quillVariants} style={{ originX: '100px', originY: '150px' }}>
          <path
            d="M100 26c-38 0-66 30-66 68 0 26 14 46 34 56h64c20-10 34-30 34-56 0-38-28-68-66-68z"
            fill="url(#pim-quill)"
          />
          {/* individual spines around the crown */}
          {SPINES.map((s, i) => (
            <path key={i} d={s.d} fill={i % 3 === 0 ? 'url(#pim-quill-tip)' : '#7c4fe0'} opacity={s.o} />
          ))}
          {/* inner highlight so the mound reads as round, not flat */}
          <path
            d="M62 74c6-20 20-32 38-34-14 8-24 22-28 40-3 13-2 26 3 38-9-12-16-28-13-44z"
            fill="#a37cf5"
            opacity="0.35"
          />
        </motion.g>

        {/* ---- Face ---- */}
        <ellipse cx="100" cy="122" rx="44" ry="40" fill="url(#pim-face)" />

        {/* ears */}
        <circle cx="63" cy="98" r="11" fill="#f0bd8f" />
        <circle cx="137" cy="98" r="11" fill="#f0bd8f" />
        <circle cx="63" cy="98" r="5.5" fill="#e09a6b" opacity="0.7" />
        <circle cx="137" cy="98" r="5.5" fill="#e09a6b" opacity="0.7" />

        {/* cheeks */}
        <ellipse cx="68" cy="132" rx="14" ry="10" fill="url(#pim-cheek)" />
        <ellipse cx="132" cy="132" rx="14" ry="10" fill="url(#pim-cheek)" />

        {/* ---- Eyes ---- */}
        <motion.g
          animate={{ scaleY: eyesShut ? 0.08 : 1 }}
          transition={{ duration: 0.09 }}
          style={{ originX: '100px', originY: '117px' }}
        >
          <Eye cx={82} mood={mood} />
          <Eye cx={118} mood={mood} />
        </motion.g>

        {/* sad brows */}
        {mood === 'sad' && (
          <motion.g
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            stroke="#8a5a35"
            strokeWidth="3.5"
            strokeLinecap="round"
          >
            <path d="M72 101l16 6" />
            <path d="M128 101l-16 6" />
          </motion.g>
        )}

        {/* thinking brows — one raised */}
        {mood === 'thinking' && (
          <g stroke="#8a5a35" strokeWidth="3.5" strokeLinecap="round">
            <path d="M73 100h15" />
            <path d="M112 103l15-5" />
          </g>
        )}

        {/* ---- Snout ---- */}
        <ellipse cx="100" cy="137" rx="13" ry="10" fill="#ffeeda" />
        <ellipse cx="100" cy="132" rx="7" ry="5.5" fill="#3d2450" />
        <ellipse cx="98" cy="130.5" rx="2.4" ry="1.6" fill="#fff" opacity="0.75" />

        {/* ---- Mouth ---- */}
        <Mouth mood={mood} />

        {/* ---- Paws ---- */}
        <motion.g
          animate={
            mood === 'cheer'
              ? { y: [-0, -16, -8, -14, -6], rotate: [0, -14, 10, -8, 0] }
              : mood === 'happy'
                ? { y: [0, -8, 0] }
                : mood === 'sad'
                  ? { y: 5 }
                  : { y: 0 }
          }
          transition={{ duration: mood === 'cheer' ? 1.2 : 0.6, ease: 'easeOut' }}
          style={{ originX: '100px', originY: '158px' }}
        >
          <ellipse cx="70" cy="158" rx="12" ry="9" fill="#f0bd8f" transform="rotate(-18 70 158)" />
          <ellipse cx="130" cy="158" rx="12" ry="9" fill="#f0bd8f" transform="rotate(18 130 158)" />
        </motion.g>

        {/* feet */}
        <ellipse cx="84" cy="172" rx="13" ry="8" fill="#e8ad7d" />
        <ellipse cx="116" cy="172" rx="13" ry="8" fill="#e8ad7d" />
      </g>

      {/* ---- Cosmetic outfits (bought with berries in the shop) ---- */}
      <Outfit outfit={outfit} />

      {/* ---- Mood particles ---- */}
      {mood === 'cheer' && !reduce && (
        <g>
          {[
            { x: 34, y: 62, d: 0 },
            { x: 166, y: 70, d: 0.14 },
            { x: 50, y: 34, d: 0.28 },
            { x: 150, y: 30, d: 0.42 },
          ].map((p, i) => (
            <motion.g
              key={i}
              initial={{ opacity: 0, scale: 0, x: 100 - p.x, y: 110 - p.y }}
              animate={{ opacity: [0, 1, 0], scale: [0, 1.2, 0.6], x: 0, y: 0 }}
              transition={{ duration: 1, delay: p.d, ease: 'easeOut' }}
              style={{ originX: `${p.x}px`, originY: `${p.y}px` }}
            >
              <Sparkle x={p.x} y={p.y} />
            </motion.g>
          ))}
        </g>
      )}

      {mood === 'sleep' && (
        <g>
          {[0, 1, 2].map((i) => (
            <motion.text
              key={i}
              x={142 + i * 13}
              y={62 - i * 16}
              fill="#c3b2e8"
              fontSize={13 + i * 4}
              fontFamily="Baloo 2, sans-serif"
              fontWeight="800"
              animate={reduce ? {} : { opacity: [0, 1, 0], y: [62 - i * 16, 42 - i * 16] }}
              transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.55, ease: 'easeOut' }}
            >
              z
            </motion.text>
          ))}
        </g>
      )}
    </motion.svg>
  );
}

/* -------------------------------------------------------------------------- */

function Eye({ cx, mood }: { cx: number; mood: MascotMood }) {
  const squint = mood === 'happy' || mood === 'cheer';
  if (squint) {
    // Happy eyes: upward arcs (^ ^) rather than dots.
    return (
      <path
        d={`M${cx - 9} 119q9 -12 18 0`}
        stroke="#3d2450"
        strokeWidth="4.5"
        strokeLinecap="round"
        fill="none"
      />
    );
  }
  return (
    <g>
      <ellipse cx={cx} cy="117" rx="8.5" ry="9.5" fill="#3d2450" />
      <circle cx={cx - 2.6} cy="113.5" r="3.1" fill="#fff" />
      <circle cx={cx + 3} cy="120" r="1.5" fill="#fff" opacity="0.6" />
    </g>
  );
}

function Mouth({ mood }: { mood: MascotMood }) {
  const common = { stroke: '#3d2450', strokeWidth: 3.6, strokeLinecap: 'round' as const, fill: 'none' };
  switch (mood) {
    case 'happy':
      return <path d="M88 145q12 11 24 0" {...common} />;
    case 'cheer':
      return (
        <g>
          <path d="M86 143q14 16 28 0z" fill="#3d2450" />
          <path d="M94 152q6 5 12 0z" fill="#ff7ea8" />
        </g>
      );
    case 'sad':
      return <path d="M89 150q11 -9 22 0" {...common} />;
    case 'thinking':
      return <path d="M91 147h13" {...common} />;
    case 'sleep':
      return <path d="M93 147q7 6 14 0" {...common} strokeWidth={3} />;
    default:
      return <path d="M90 145q10 7 20 0" {...common} />;
  }
}

function Sparkle({ x, y }: { x: number; y: number }) {
  return (
    <path
      d={`M${x} ${y - 9}l2.6 6.4L${x + 9} ${y}l-6.4 2.6L${x} ${y + 9}l-2.6-6.4L${x - 9} ${y}l6.4-2.6z`}
      fill="#ffcb6e"
    />
  );
}

function Outfit({ outfit }: { outfit: MascotOutfit }) {
  switch (outfit) {
    case 'beret':
      return (
        <motion.g initial={{ y: -12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.4 }}>
          <ellipse cx="100" cy="44" rx="40" ry="19" fill="#e42c68" />
          <ellipse cx="100" cy="40" rx="40" ry="17" fill="#ff4f88" />
          <circle cx="100" cy="24" r="6" fill="#e42c68" />
          <path d="M62 47h76" stroke="#3d2450" strokeWidth="4" strokeLinecap="round" opacity="0.35" />
        </motion.g>
      );
    case 'scarf':
      return (
        <motion.g initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.4 }}>
          <path d="M62 154q38 22 76 0v13q-38 20-76 0z" fill="#4fe0b5" />
          <path d="M128 164l16 26-15 5-9-25z" fill="#21c99a" />
        </motion.g>
      );
    case 'shades':
      return (
        <motion.g initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.35 }}>
          <rect x="62" y="106" width="34" height="22" rx="9" fill="#1d1338" />
          <rect x="104" y="106" width="34" height="22" rx="9" fill="#1d1338" />
          <path d="M96 114h8" stroke="#1d1338" strokeWidth="5" />
          <path d="M68 111l8 5" stroke="#7cc4ff" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
          <path d="M110 111l8 5" stroke="#7cc4ff" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
        </motion.g>
      );
    case 'crown':
      return (
        <motion.g initial={{ y: -14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.45 }}>
          <path d="M68 46l6-26 13 15 13-20 13 20 13-15 6 26z" fill="#ffcb6e" />
          <path d="M68 46h64v9H68z" fill="#f59a1f" />
          <circle cx="87" cy="35" r="3.4" fill="#ff4f88" />
          <circle cx="113" cy="35" r="3.4" fill="#4fe0b5" />
          <circle cx="100" cy="30" r="3.4" fill="#7cc4ff" />
        </motion.g>
      );
    default:
      return null;
  }
}

function moodLabel(m: MascotMood) {
  return m === 'cheer' ? 'delighted' : m === 'thinking' ? 'curious' : m;
}

/* Spine geometry around the quill mound. Hand-placed so the silhouette reads
   as a hedgehog at 40px (path node) as well as 200px (celebration screen). */
const SPINES: { d: string; o: number }[] = [
  { d: 'M100 24l11 22H89z', o: 1 },
  { d: 'M72 34l17 18-20 9z', o: 0.95 },
  { d: 'M128 34l-17 18 20 9z', o: 0.95 },
  { d: 'M46 58l22 10-17 15z', o: 0.9 },
  { d: 'M154 58l-22 10 17 15z', o: 0.9 },
  { d: 'M34 88l24 3-19 15z', o: 0.85 },
  { d: 'M166 88l-24 3 19 15z', o: 0.85 },
  { d: 'M36 116l22-5-12 18z', o: 0.8 },
  { d: 'M164 116l-22-5 12 18z', o: 0.8 },
];

/**
 * Compact badge version — used on the path, in headers and on buttons where a
 * full mascot would be too heavy.
 */
export function MascotBadge({ size = 40, className = '' }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 200 200" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="pim-badge-q" x1="0.15" y1="0" x2="0.85" y2="1">
          <stop offset="0%" stopColor="#8b5cf6" />
          <stop offset="100%" stopColor="#4a2596" />
        </linearGradient>
      </defs>
      <path
        d="M100 26c-38 0-66 30-66 68 0 26 14 46 34 56h64c20-10 34-30 34-56 0-38-28-68-66-68z"
        fill="url(#pim-badge-q)"
      />
      {SPINES.map((s, i) => (
        <path key={i} d={s.d} fill={i % 3 === 0 ? '#ffcb6e' : '#7c4fe0'} opacity={s.o} />
      ))}
      <ellipse cx="100" cy="122" rx="44" ry="40" fill="#ffe9cf" />
      <circle cx="63" cy="98" r="11" fill="#f0bd8f" />
      <circle cx="137" cy="98" r="11" fill="#f0bd8f" />
      <ellipse cx="82" cy="117" rx="8.5" ry="9.5" fill="#3d2450" />
      <ellipse cx="118" cy="117" rx="8.5" ry="9.5" fill="#3d2450" />
      <circle cx="79.4" cy="113.5" r="3.1" fill="#fff" />
      <circle cx="115.4" cy="113.5" r="3.1" fill="#fff" />
      <ellipse cx="100" cy="137" rx="13" ry="10" fill="#ffeeda" />
      <ellipse cx="100" cy="132" rx="7" ry="5.5" fill="#3d2450" />
      <path d="M90 145q10 7 20 0" stroke="#3d2450" strokeWidth="3.6" strokeLinecap="round" fill="none" />
    </svg>
  );
}
