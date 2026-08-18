import { motion } from 'framer-motion';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getGlossary, type GlossaryHit } from '@/content/glossary';
import { getCourse } from '@/content';
import { useStore } from '@/store/useStore';
import { speak } from '@/audio/tts';
import { sfx } from '@/audio/sfx';

/* ============================================================================
   TAP-TO-TRANSLATE
   ----------------------------------------------------------------------------
   Wraps target-language text so any word in it can be tapped for its meaning,
   gender and usage note — the thing you actually want mid-exercise when one
   word in a sentence is unfamiliar.

   Deliberately NOT used on answer options: there, tapping means "choose this",
   and a competing gesture would make the exercise feel broken.
   ========================================================================== */

interface AnchorRect {
  left: number;
  top: number;
  bottom: number;
  width: number;
}

export function TappableText({
  text,
  className = '',
  lang = 'fr',
}: {
  text: string;
  className?: string;
  lang?: string;
}) {
  const courseId = useStore((s) => s.courseId);
  const course = getCourse(courseId);
  const glossary = useMemo(() => getGlossary(course), [course]);
  const segments = useMemo(() => glossary.segment(text), [glossary, text]);

  const [open, setOpen] = useState<{ hit: GlossaryHit; rect: AnchorRect } | null>(null);

  const close = useCallback(() => setOpen(null), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    const onScroll = () => close();
    window.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, true);
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('resize', onScroll);
    };
  }, [open, close]);

  return (
    <span className={className} lang={lang}>
      {segments.map((seg, i) => {
        if (seg.kind === 'text') return <span key={i}>{seg.text}</span>;
        if (!seg.hit) return <span key={i}>{seg.text}</span>;

        const hit = seg.hit;
        return (
          <button
            key={i}
            type="button"
            aria-label={`${seg.text} — tap for meaning`}
            onClick={(e) => {
              e.stopPropagation();
              sfx.tick();
              const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
              setOpen({
                hit,
                rect: { left: r.left, top: r.top, bottom: r.bottom, width: r.width },
              });
            }}
            className="cursor-help rounded-[3px] underline decoration-dotted decoration-lilac-dim/60
                       decoration-2 underline-offset-4 transition-colors hover:bg-honey-500/20
                       hover:decoration-honey-400 focus-visible:outline-2 focus-visible:outline-honey-400"
          >
            {seg.text}
          </button>
        );
      })}

      {/* Enter-only: a popover that needs an exit animation to finish before it
          unmounts can get stuck over the exercise with no way to dismiss it. */}
      {open && <WordCard hit={open.hit} rect={open.rect} onClose={close} />}
    </span>
  );
}

/* -------------------------------------------------------------------------- */

const CARD_WIDTH = 268;

function WordCard({
  hit,
  rect,
  onClose,
}: {
  hit: GlossaryHit;
  rect: AnchorRect;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) onClose();
    };
    // Deferred so the click that opened the card doesn't immediately close it.
    const id = setTimeout(() => document.addEventListener('mousedown', onDown), 0);
    return () => {
      clearTimeout(id);
      document.removeEventListener('mousedown', onDown);
    };
  }, [onClose]);

  // Clamp horizontally to the viewport; flip above the word if there's no room below.
  const margin = 10;
  const rawLeft = rect.left + rect.width / 2 - CARD_WIDTH / 2;
  const left = Math.max(margin, Math.min(rawLeft, window.innerWidth - CARD_WIDTH - margin));

  const spaceBelow = window.innerHeight - rect.bottom;
  const flip = spaceBelow < 190;
  const top = flip ? undefined : rect.bottom + 8;
  const bottom = flip ? window.innerHeight - rect.top + 8 : undefined;

  return (
    <motion.div
      ref={ref}
      role="dialog"
      aria-label={`Meaning of ${hit.target}`}
      initial={{ opacity: 0, y: flip ? 6 : -6, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 520, damping: 32 }}
      style={{ position: 'fixed', left, top, bottom, width: CARD_WIDTH, zIndex: 80 }}
      className="rounded-2xl border-2 border-hairline bg-ink-2 p-3.5 text-left shadow-2xl"
    >
      <div className="flex items-start justify-between gap-2">
        <p className="font-display text-lg leading-tight font-extrabold text-honey-300" lang="fr">
          {hit.target}
        </p>
        <button
          type="button"
          aria-label={`Hear ${hit.speak}`}
          onClick={() => void speak(hit.speak, { rate: 0.75 })}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-sky-400/15 text-sky-400
                     hover:bg-sky-400/25"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M4 9.5v5a1 1 0 0 0 1 1h3l4 3.5V5L8 8.5H5a1 1 0 0 0-1 1z" fill="currentColor" />
            <path d="M15.5 9a4 4 0 0 1 0 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      <p className="mt-1 font-bold text-cream">{hit.meaning}</p>

      {(hit.pos || hit.gender) && (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {hit.pos && (
            <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-lilac-dim">
              {POS_LABEL[hit.pos] ?? hit.pos}
            </span>
          )}
          {hit.gender && <GenderChip gender={hit.gender} />}
        </div>
      )}

      {hit.note && (
        <p className="mt-2 border-t border-surface-3 pt-2 text-sm leading-snug text-lilac">
          {hit.note}
        </p>
      )}
    </motion.div>
  );
}

/** Gender is worth learning with the noun, so it gets its own colour. */
export function GenderChip({ gender }: { gender: 'm' | 'f' | 'n' }) {
  const meta = {
    m: { label: 'masculine', className: 'bg-sky-400/20 text-sky-400' },
    f: { label: 'feminine', className: 'bg-berry-500/20 text-berry-300' },
    n: { label: 'neuter', className: 'bg-mint-400/20 text-mint-300' },
  }[gender];

  return (
    <span
      className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider ${meta.className}`}
    >
      {meta.label}
    </span>
  );
}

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
