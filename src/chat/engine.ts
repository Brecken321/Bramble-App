import { matchReply, wordsUsed } from './matching';
import type { Conversation } from './types';

/* ============================================================================
   CONVERSATION ENGINE
   ----------------------------------------------------------------------------
   A pure state machine. `respond()` takes the whole conversation state and what
   the learner just said, and returns the new state with every resulting message
   already appended. The screens are then only responsible for revealing those
   messages over time — the typing indicator on the chat, the spoken lines on
   the call — which is what keeps the same engine driving two very different
   interfaces.

   Nothing here touches React, the DOM, speech, or the clock.
   ========================================================================== */

export interface ChatTurn {
  id: number;
  from: 'them' | 'me';
  text: string;
  /** English, shown under their messages and on request for yours. */
  native?: string;
  /** Only on the learner's turns. */
  status?: 'good' | 'missed';
}

export type ConvoPhase = 'awaiting' | 'done';

export interface ConvoState {
  beatIndex: number;
  /** Failed attempts at the current beat. */
  attempts: number;
  phase: ConvoPhase;
  turns: ChatTurn[];
  /** Beats where the learner's answer landed. */
  landed: number;
  /** Beats resolved either way — the denominator for accuracy. */
  asked: number;
  /** Vocab ids the learner actually produced, for the SRS. */
  vocabUsed: string[];
  nextId: number;
}

/** Misses allowed on a beat before the conversation moves on regardless. */
const MAX_ATTEMPTS = 2;

export function startConversation(conversation: Conversation): ConvoState {
  const first = conversation.beats[0];
  return {
    beatIndex: 0,
    attempts: 0,
    phase: conversation.beats.length ? 'awaiting' : 'done',
    turns: first ? [{ id: 1, from: 'them', text: first.says, native: first.saysNative }] : [],
    landed: 0,
    asked: 0,
    vocabUsed: [],
    nextId: 2,
  };
}

export function currentBeat(state: ConvoState, conversation: Conversation) {
  return conversation.beats[state.beatIndex];
}

/**
 * Applies one learner utterance.
 *
 * - It lands → they reply to that specific answer, and the conversation moves on.
 * - It doesn't → a nudge, and the learner tries the same beat again.
 * - It doesn't twice → the model answer is shown and the conversation moves on
 *   anyway. Getting stuck on one question is what makes practice bots
 *   unbearable, so the conversation always keeps going.
 */
export function respond(
  state: ConvoState,
  conversation: Conversation,
  input: string,
  /** vocabId -> target phrase, for crediting words the learner produced. */
  vocabTargets?: Map<string, string>,
): ConvoState {
  const beat = currentBeat(state, conversation);
  if (state.phase === 'done' || !beat || !input.trim()) return state;

  const turns = [...state.turns];
  const vocabUsed = [...state.vocabUsed];
  let nextId = state.nextId;

  const addVocab = (ids: string[] | undefined) => {
    for (const id of ids ?? []) if (!vocabUsed.includes(id)) vocabUsed.push(id);
  };

  const match = matchReply(input, beat.accept);

  turns.push({
    id: nextId++,
    from: 'me',
    text: input.trim(),
    status: match ? 'good' : 'missed',
  });

  if (vocabTargets) addVocab(wordsUsed(input, vocabTargets));

  /* --- landed --- */
  if (match) {
    addVocab(match.option.vocab);
    turns.push({
      id: nextId++,
      from: 'them',
      text: match.option.reply,
      native: match.option.replyNative,
    });

    return advance(
      { ...state, turns, nextId, vocabUsed, landed: state.landed + 1, asked: state.asked + 1 },
      conversation,
    );
  }

  /* --- didn't land, but they get another go --- */
  const attempts = state.attempts + 1;

  if (attempts < MAX_ATTEMPTS) {
    turns.push({ id: nextId++, from: 'them', text: beat.nudge, native: beat.nudgeNative });
    return { ...state, turns, nextId, vocabUsed, attempts };
  }

  /* --- second miss: show how it's done and keep the conversation moving --- */
  const model = beat.accept[0];
  turns.push({
    id: nextId++,
    from: 'them',
    text: `Tu peux dire : « ${model.patterns[0]} »`,
    native: `You can say: "${model.patterns[0]}" — ${model.native}`,
  });
  turns.push({ id: nextId++, from: 'them', text: model.reply, native: model.replyNative });

  return advance(
    { ...state, turns, nextId, vocabUsed, asked: state.asked + 1 },
    conversation,
  );
}

/** Moves to the next beat, or closes the conversation out. */
function advance(state: ConvoState, conversation: Conversation): ConvoState {
  const beatIndex = state.beatIndex + 1;
  const turns = [...state.turns];
  let nextId = state.nextId;

  if (beatIndex >= conversation.beats.length) {
    turns.push({
      id: nextId++,
      from: 'them',
      text: conversation.farewell,
      native: conversation.farewellNative,
    });
    return { ...state, turns, nextId, beatIndex, attempts: 0, phase: 'done' };
  }

  const beat = conversation.beats[beatIndex];
  turns.push({ id: nextId++, from: 'them', text: beat.says, native: beat.saysNative });

  return { ...state, turns, nextId, beatIndex, attempts: 0, phase: 'awaiting' };
}

/** Lets the learner move past a beat they can't manage. */
export function skipBeat(state: ConvoState, conversation: Conversation): ConvoState {
  const beat = currentBeat(state, conversation);
  if (state.phase === 'done' || !beat) return state;

  const model = beat.accept[0];
  const turns = [...state.turns];
  let nextId = state.nextId;

  turns.push({
    id: nextId++,
    from: 'them',
    text: `Pas de souci ! On dit : « ${model.patterns[0]} »`,
    native: `No worries! You'd say: "${model.patterns[0]}" — ${model.native}`,
  });

  return advance({ ...state, turns, nextId, asked: state.asked + 1 }, conversation);
}

/** The model answer for the current beat, for the hint chip. */
export function hintFor(state: ConvoState, conversation: Conversation) {
  const beat = currentBeat(state, conversation);
  if (!beat) return null;
  return { text: beat.accept[0].patterns[0], native: beat.accept[0].native };
}

export function accuracyOf(state: ConvoState): number {
  return state.asked ? state.landed / state.asked : 0;
}

/** XP for a finished conversation — real production is worth more than a drill. */
export function xpFor(state: ConvoState): number {
  return Math.round(10 + state.landed * 5);
}
