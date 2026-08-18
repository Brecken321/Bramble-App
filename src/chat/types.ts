/* ============================================================================
   CONVERSATION SCHEMA
   ----------------------------------------------------------------------------
   A conversation is a sequence of beats. At each beat the other person says
   something and waits; the learner answers however they like, by voice or by
   typing, and the engine works out which of the expected replies they meant.

   This is deliberately NOT a rigid script. The learner is never shown a list of
   sentences to pick from — they say something, and matching is forgiving enough
   that any reasonable phrasing lands (see ./matching.ts). The reply options
   exist to give the other person something specific to say back.
   ========================================================================== */

export interface ReplyOption {
  /**
   * Phrasings that count as "this reply". The first is the model answer, shown
   * if the learner asks for a hint.
   */
  patterns: string[];
  /** English gloss for the hint chip. */
  native: string;
  /** What the other person says back to this particular answer. */
  reply: string;
  replyNative: string;
  /** Vocabulary this reply exercises; reported to the SRS on a good match. */
  vocab?: string[];
}

export interface Beat {
  id: string;
  /** What the other person says to open this beat. */
  says: string;
  saysNative: string;
  /** The answers this beat is listening for. */
  accept: ReplyOption[];
  /** Said when the learner's answer doesn't land, before they try again. */
  nudge: string;
  nudgeNative: string;
}

export interface Persona {
  /** Display name in the contacts list and on the call. */
  name: string;
  /** One line of who they are. */
  role: string;
  /** Rendered as the avatar when it isn't Pim. */
  emoji: string;
  /** Pim has his own mascot avatar rather than an emoji. */
  isPim?: boolean;
  /** Accent colour for their bubbles and call frame. */
  color: string;
}

export interface Conversation {
  id: string;
  title: string;
  /** Shown as the message preview in the contacts list. */
  blurb: string;
  persona: Persona;
  /**
   * Vocabulary the learner should have met before this is offered. Keeps a
   * conversation from asking for words that have never been taught.
   */
  requires: string[];
  beats: Beat[];
  /** Said once the last beat is done. */
  farewell: string;
  farewellNative: string;
}
