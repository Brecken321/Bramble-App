import { motion } from 'framer-motion';
import { useMemo } from 'react';
import type { Course } from '@/content/types';
import { conversationsFor, readiness } from '@/chat/conversations';
import type { Conversation } from '@/chat/types';
import { Mascot, MascotBadge } from '@/components/mascot/Mascot';
import { IconButton } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Bits';
import { useStore } from '@/store/useStore';
import { speechRecognitionSupported } from '@/speech/useSpeechRecognition';
import { sfx } from '@/audio/sfx';

/* ============================================================================
   TALK — the contacts hub
   ----------------------------------------------------------------------------
   Free-form practice with the words you already know. Every conversation is
   gated on its own vocabulary, so nobody ever opens a chat that asks them
   something the course hasn't taught. Locked ones show how close you are and
   which words are missing, which doubles as a reason to go back to the path.
   ========================================================================== */

export function TalkScreen({
  course,
  onBack,
  onOpen,
}: {
  course: Course;
  onBack: () => void;
  onOpen: (conversation: Conversation, mode: 'chat' | 'call') => void;
}) {
  const introduced = useStore((s) => s.introducedWords);
  const cards = useStore((s) => s.cards);

  const known = useMemo(() => {
    const set = new Set(Object.keys(introduced));
    for (const [id, card] of Object.entries(cards)) if (card.total > 0) set.add(id);
    return set;
  }, [introduced, cards]);

  const vocabById = useMemo(() => new Map(course.vocab.map((v) => [v.id, v])), [course.vocab]);

  const ranked = useMemo(
    () =>
      conversationsFor(course.id)
        .map((c) => ({ conversation: c, ready: readiness(c, known) }))
        .sort((a, b) => b.ready - a.ready),
    [known, course.id],
  );

  const openCount = ranked.filter((r) => r.ready >= 1).length;
  const micOk = speechRecognitionSupported();

  return (
    <div className="mx-auto min-h-dvh w-full max-w-2xl px-5 py-6">
      <header className="flex items-center gap-3">
        <IconButton label="Back to path" onClick={onBack}>
          <BackIcon />
        </IconButton>
        <h1 className="font-display text-2xl font-extrabold">Talk</h1>
      </header>

      {/* ------------------------------------------------------------ hero */}
      <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mt-5 overflow-hidden rounded-3xl border-2 border-honey-600/50
                   bg-gradient-to-br from-honey-500/20 to-berry-500/10 p-5"
      >
        <div className="flex items-center gap-4">
          <Mascot mood="happy" size={90} still />
          <div>
            <h2 className="font-display text-xl font-extrabold text-cream">
              Actually use it
            </h2>
            <p className="mt-1 text-sm text-lilac">
              No multiple choice here. Say or type whatever you like — they'll understand as long
              as you get the idea across.
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <Chip tone="honey">{openCount} available</Chip>
          <Chip tone={micOk ? 'mint' : 'neutral'}>
            {micOk ? '🎙️ Calls supported' : 'Calls need Chrome or Edge'}
          </Chip>
        </div>
      </motion.section>

      {/* -------------------------------------------------------- contacts */}
      <div className="mt-5 space-y-3 pb-14">
        {ranked.map(({ conversation, ready }, i) => (
          <ContactRow
            key={conversation.id}
            conversation={conversation}
            ready={ready}
            index={i}
            micOk={micOk}
            missing={conversation.requires
              .filter((v) => !known.has(v))
              .map((v) => vocabById.get(v)?.target ?? v)}
            onOpen={onOpen}
          />
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */

function ContactRow({
  conversation,
  ready,
  index,
  micOk,
  missing,
  onOpen,
}: {
  conversation: Conversation;
  ready: number;
  index: number;
  micOk: boolean;
  missing: string[];
  onOpen: (c: Conversation, mode: 'chat' | 'call') => void;
}) {
  const locked = ready < 1;
  const { persona } = conversation;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.35 }}
      className={`rounded-3xl border-2 p-4 ${
        locked ? 'border-surface-3 bg-surface opacity-70' : 'border-surface-3 bg-surface'
      }`}
      style={locked ? undefined : { borderColor: `${persona.color}55` }}
    >
      <div className="flex items-center gap-3.5">
        <Avatar persona={persona} locked={locked} />

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="font-display text-lg font-extrabold text-cream">{persona.name}</h3>
            <span className="truncate text-xs text-lilac-dim">{persona.role}</span>
          </div>
          <p className="truncate text-sm text-lilac">
            {locked ? `Learn ${missing.length} more word${missing.length === 1 ? '' : 's'}` : conversation.blurb}
          </p>
        </div>

        {!locked && (
          <div className="flex shrink-0 gap-2">
            <RoundButton
              label={`Message ${persona.name}`}
              color={persona.color}
              onClick={() => {
                sfx.tap();
                onOpen(conversation, 'chat');
              }}
            >
              <ChatIcon />
            </RoundButton>
            <RoundButton
              label={micOk ? `Call ${persona.name}` : `Call ${persona.name} (typing fallback)`}
              color="#4fe0b5"
              onClick={() => {
                sfx.tap();
                onOpen(conversation, 'call');
              }}
            >
              <PhoneIcon />
            </RoundButton>
          </div>
        )}
      </div>

      {locked && (
        <div className="mt-3">
          <div className="h-2 overflow-hidden rounded-full bg-surface-2">
            <motion.div
              className="h-full rounded-full bg-honey-500"
              initial={{ width: 0 }}
              animate={{ width: `${ready * 100}%` }}
              transition={{ duration: 0.6, delay: 0.1 }}
            />
          </div>
          <p className="mt-2 text-xs text-lilac-dim">
            Still to learn:{' '}
            <span className="text-lilac" lang="fr">
              {missing.slice(0, 4).join(', ')}
            </span>
          </p>
        </div>
      )}
    </motion.div>
  );
}

function Avatar({ persona, locked }: { persona: Conversation['persona']; locked: boolean }) {
  return (
    <div
      className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-2xl"
      style={{
        background: locked ? 'var(--color-surface-2)' : `${persona.color}22`,
        border: `2px solid ${locked ? 'var(--color-surface-3)' : `${persona.color}66`}`,
        filter: locked ? 'grayscale(1)' : undefined,
      }}
    >
      {persona.isPim ? <MascotBadge size={40} /> : <span aria-hidden="true">{persona.emoji}</span>}
    </div>
  );
}

function RoundButton({
  children,
  label,
  color,
  onClick,
}: {
  children: React.ReactNode;
  label: string;
  color: string;
  onClick: () => void;
}) {
  return (
    <motion.button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      whileTap={{ scale: 0.9 }}
      whileHover={{ scale: 1.08 }}
      className="grid h-11 w-11 place-items-center rounded-full border-2"
      style={{ background: `${color}22`, borderColor: `${color}66`, color }}
    >
      {children}
    </motion.button>
  );
}

function ChatIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M20 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 14-5z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6.5 3h3l1.5 4-2 1.5a12 12 0 0 0 5.5 5.5L16 12l4 1.5v3a2 2 0 0 1-2.2 2A16 16 0 0 1 4 6.2 2 2 0 0 1 6 4z"
        fill="currentColor"
      />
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
