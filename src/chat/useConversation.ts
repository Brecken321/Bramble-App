import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  accuracyOf,
  hintFor,
  respond,
  skipBeat,
  startConversation,
  xpFor,
  type ConvoState,
} from './engine';
import type { Conversation } from './types';
import { getCourse } from '@/content';
import { useStore } from '@/store/useStore';
import { speak, cancelSpeech } from '@/audio/tts';
import { sfx } from '@/audio/sfx';

/* ============================================================================
   Shared conversation hook.
   ----------------------------------------------------------------------------
   Wraps the pure engine with the two things a screen needs: messages arriving
   over time rather than all at once, and (on a call) the other person actually
   speaking. Both the chat and the call use this, which is why they stay in step.
   ========================================================================== */

interface Options {
  /** Call mode speaks each incoming line aloud. */
  speakLines?: boolean;
}

export function useConversation(conversation: Conversation, { speakLines = false }: Options = {}) {
  const courseId = useStore((s) => s.courseId);
  const course = getCourse(courseId);
  const recordAnswer = useStore((s) => s.recordAnswer);

  const [state, setState] = useState<ConvoState>(() => startConversation(conversation));
  /** How many of `state.turns` have actually appeared on screen. */
  const [revealed, setRevealed] = useState(0);

  const vocabTargets = useMemo(
    () => new Map(course.vocab.map((v) => [v.id, v.target])),
    [course.vocab],
  );

  const speakRef = useRef(speakLines);
  speakRef.current = speakLines;
  const timerRef = useRef<number | undefined>(undefined);
  const reportedRef = useRef(false);

  /* --------------------------------------------------- timed reveal + voice */

  useEffect(() => {
    if (revealed >= state.turns.length) return;

    const turn = state.turns[revealed];
    // Your own messages appear instantly; theirs land with a beat of delay so
    // it reads like someone typing rather than a wall of text.
    const isMine = turn.from === 'me';

    const show = () => {
      setRevealed((r) => r + 1);
      if (!isMine) {
        if (speakRef.current) void speak(turn.text, { rate: 0.9 });
        else sfx.select();
      }
    };

    if (isMine) {
      show();
      return;
    }

    const delay = Math.min(2200, 550 + turn.text.length * 22);
    timerRef.current = window.setTimeout(show, delay);
    return () => window.clearTimeout(timerRef.current);
  }, [revealed, state.turns]);

  useEffect(() => () => cancelSpeech(), []);

  /* ------------------------------------------------------------ reporting */

  // Words the learner produced count as real practice — arguably the strongest
  // signal in the app, since they recalled them unprompted in a sentence.
  useEffect(() => {
    if (state.phase !== 'done' || reportedRef.current) return;
    if (revealed < state.turns.length) return;

    reportedRef.current = true;
    for (const vocabId of state.vocabUsed) recordAnswer([vocabId], 'good');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.phase, revealed, state.turns.length]);

  /* --------------------------------------------------------------- actions */

  const busy = revealed < state.turns.length;

  const submit = useCallback(
    (text: string) => {
      if (!text.trim() || state.phase === 'done') return;
      setState((s) => respond(s, conversation, text, vocabTargets));
    },
    [conversation, state.phase, vocabTargets],
  );

  const skip = useCallback(() => {
    if (state.phase === 'done') return;
    sfx.tap();
    setState((s) => skipBeat(s, conversation));
  }, [conversation, state.phase]);

  const restart = useCallback(() => {
    cancelSpeech();
    reportedRef.current = false;
    setRevealed(0);
    setState(startConversation(conversation));
  }, [conversation]);

  /** Replays the most recent incoming line. */
  const replay = useCallback(() => {
    const last = [...state.turns].reverse().find((t) => t.from === 'them');
    if (last) void speak(last.text, { rate: 0.8 });
  }, [state.turns]);

  return {
    state,
    turns: state.turns.slice(0, revealed),
    /** True while their reply is still landing — inputs disable, dots show. */
    busy,
    done: state.phase === 'done' && !busy,
    hint: hintFor(state, conversation),
    accuracy: accuracyOf(state),
    xp: xpFor(state),
    submit,
    skip,
    restart,
    replay,
  };
}
