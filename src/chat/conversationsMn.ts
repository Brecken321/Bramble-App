import type { Conversation } from './types';

/* ============================================================================
   MENARI CONVERSATIONS
   ----------------------------------------------------------------------------
   Menari's cast are not from anywhere, because Menari is not from anywhere.
   They are the people you would actually use it with: Pim, a sibling, someone
   at a market stall, someone who needs directions.

   The matcher (chat/matching.ts) works on content words with the grammatical
   glue stripped out. Menari's glue — ren, tal, ika, os, nir — is registered
   there as filler, so "ren feska gorlu" and "ren feska gorlu, prel" both land
   on the same beat.

   No native-speaker review is needed here, unlike French and German. What these
   DO need is to stay consistent with the lexicon: every Menari word below is a
   real dictionary entry, and the glossary test enforces it.
   ========================================================================== */

const PIM = {
  name: 'Pim',
  role: 'Your hedgehog',
  emoji: '🦔',
  isPim: true,
  color: '#ffb84d',
};

export const mnConversations: Conversation[] = [
  /* ---------------------------------------------------------------- 1 */
  {
    id: 'mn-pim-telu',
    title: 'Telu!',
    blurb: 'Pim says hello and wants to know who you are.',
    persona: PIM,
    requires: ['mn-telu', 'mn-tepa', 'mn-drun'],
    farewell: 'Telfa, drun! Tir mondem!',
    farewellNative: 'Goodbye, friend! Until tomorrow!',
    beats: [
      {
        id: 'b1',
        says: 'Telu! Ren ika Pim.',
        saysNative: 'Hello! I am Pim.',
        nudge: 'Tal mo lera: „Telu, Pim!“',
        nudgeNative: 'You can say: "Telu, Pim!"',
        accept: [
          {
            patterns: ['telu pim', 'telu', 'telu drun'],
            native: 'Hello, Pim!',
            reply: 'Chal bora! Mip ika tala tepa?',
            replyNative: 'Very good! What is your name?',
            vocab: ['mn-telu'],
          },
        ],
      },
      {
        id: 'b2',
        says: 'Mip ika tala tepa?',
        saysNative: 'What is your name?',
        nudge: 'Lera: „Rena tepa ika…“',
        nudgeNative: 'Say: "Rena tepa ika…"',
        accept: [
          {
            patterns: ['rena tepa ika', 'rena tepa'],
            native: 'My name is…',
            reply: 'Belka! Ren noli tala tepa.',
            replyNative: 'Welcome! I like your name.',
            vocab: ['mn-tepa', 'mn-rena'],
          },
        ],
      },
      {
        id: 'b3',
        says: 'Ta tal ika rena drun?',
        saysNative: 'Are you my friend?',
        nudge: 'Lera: „Nek, ren ika tala drun.“',
        nudgeNative: 'Say: "Nek, ren ika tala drun."',
        accept: [
          {
            patterns: ['nek ren ika tala drun', 'nek ren ika drun', 'nek drun'],
            native: 'Yes, I am your friend',
            reply: 'Ren ika chal sunta! Telfa, drun!',
            replyNative: 'I am very happy! Goodbye, friend!',
            vocab: ['mn-drun', 'mn-nek'],
          },
          {
            patterns: ['fal', 'fal nemor', 'ren fa gimo'],
            native: 'No / I do not know',
            reply: 'Nemor! Dral ren ika tala drun.',
            replyNative: 'Sorry! But I am your friend.',
            vocab: ['mn-fal', 'mn-fa'],
          },
        ],
      },
    ],
  },

  /* ---------------------------------------------------------------- 2 */
  {
    id: 'mn-lenka-kirel',
    title: 'Rena kirel',
    blurb: 'Mira asks about your family.',
    persona: { name: 'Mira', role: 'Your sister', emoji: '👧', color: '#ff4f88' },
    requires: ['mn-lenka', 'mn-lendo', 'mn-ordu', 'mn-balo'],
    farewell: 'Telfa! Ren noli tala kirel.',
    farewellNative: 'Goodbye! I like your family.',
    beats: [
      {
        id: 'b1',
        says: 'Telu! Ta tal balo len?',
        saysNative: 'Hello! Do you have a sibling?',
        nudge: 'Lera: „Nek, ren balo lenka.“',
        nudgeNative: 'Say: "Nek, ren balo lenka."',
        accept: [
          {
            patterns: ['nek ren balo lenka', 'ren balo lenka', 'nek ren balo lendo', 'ren balo lendo'],
            native: 'Yes, I have a sister / brother',
            reply: 'Ren kel! Ren balo tam leni.',
            replyNative: 'Me too! I have two siblings.',
            vocab: ['mn-lenka', 'mn-lendo', 'mn-balo'],
          },
        ],
      },
      {
        id: 'b2',
        says: 'Mid ika tala kirel kri?',
        saysNative: 'Where is your family now?',
        nudge: 'Lera: „Kimi ika nir gilba.“',
        nudgeNative: 'Say: "Kimi ika nir gilba."',
        accept: [
          {
            patterns: ['kimi ika nir gilba', 'nir gilba', 'kimi ika dif', 'kimi ika dof'],
            native: 'They are at home / here / there',
            reply: 'Bora! Rena ordu ika nir gilba kel.',
            replyNative: 'Good! My mother is at home too.',
            vocab: ['mn-gilba', 'mn-nir'],
          },
        ],
      },
      {
        id: 'b3',
        says: 'Ta tala lenka mepa Menari?',
        saysNative: 'Is your sister learning Menari?',
        nudge: 'Lera: „Nek, kim mepa Menari kel.“',
        nudgeNative: 'Say: "Nek, kim mepa Menari kel."',
        accept: [
          {
            patterns: ['nek kim mepa menari kel', 'nek kim mepa menari', 'kim mepa menari'],
            native: 'Yes, she is learning it too',
            reply: 'Chal bora! Reni ika Menari leruni.',
            replyNative: 'Very good! We are Menari speakers.',
            vocab: ['mn-mepa'],
          },
        ],
      },
    ],
  },

  /* ---------------------------------------------------------------- 3 */
  {
    id: 'mn-medra-pilka',
    title: 'Tir medra',
    blurb: 'Buy fruit and bread at the market stall.',
    persona: { name: 'Toran', role: 'Market seller', emoji: '🧺', color: '#12a37c' },
    requires: ['mn-feska', 'mn-telbu', 'mn-gorlu', 'mn-pelku'],
    farewell: 'Telfa! Tarba sim!',
    farewellNative: 'Goodbye! Come again!',
    beats: [
      {
        id: 'b1',
        says: 'Telu! Mip tal feska?',
        saysNative: 'Hello! What do you want?',
        nudge: 'Lera: „Ren feska telbu, prel.“',
        nudgeNative: 'Say: "Ren feska telbu, prel."',
        accept: [
          {
            patterns: ['ren feska telbu prel', 'ren feska telbu', 'ren feska gorlu', 'telbu prel'],
            native: 'I want fruit / bread, please',
            reply: 'Nek! Misa tal feska?',
            replyNative: 'Yes! How many do you want?',
            vocab: ['mn-feska', 'mn-telbu', 'mn-gorlu'],
          },
        ],
      },
      {
        id: 'b2',
        says: 'Misa tal feska?',
        saysNative: 'How many do you want?',
        nudge: 'Lera: „Ker, prel.“',
        nudgeNative: 'Say: "Ker, prel."',
        accept: [
          {
            patterns: ['ker prel', 'ker', 'tam prel', 'tam', 'lut prel', 'lut'],
            native: 'Three / two / five, please',
            reply: 'Bora. Lut pelku, prel.',
            replyNative: 'Good. Five coins, please.',
            vocab: ['mn-ker', 'mn-tam', 'mn-lut'],
          },
        ],
      },
      {
        id: 'b3',
        says: 'Lut pelku, prel.',
        saysNative: 'Five coins, please.',
        nudge: 'Lera: „Dif. Pendi!“',
        nudgeNative: 'Say: "Dif. Pendi!"',
        accept: [
          {
            patterns: ['dif pendi', 'pendi', 'dif', 'ren balo lut pelku'],
            native: 'Here you go. Thank you!',
            reply: 'Pendi chal! Telfa!',
            replyNative: 'Thank you very much! Goodbye!',
            vocab: ['mn-pendi', 'mn-pelku'],
          },
        ],
      },
    ],
  },

  /* ---------------------------------------------------------------- 4 */
  {
    id: 'mn-pim-mid',
    title: 'Mid ika seril?',
    blurb: 'Pim is lost and needs directions to the library.',
    persona: PIM,
    requires: ['mn-seril', 'mn-kelda', 'mn-tonda', 'mn-folma'],
    farewell: 'Pendi chal! Telfa!',
    farewellNative: 'Thank you very much! Goodbye!',
    beats: [
      {
        id: 'b1',
        says: 'Nemor! Ta tal mo folma ren?',
        saysNative: 'Sorry! Will you help me?',
        nudge: 'Lera: „Nek! Mip tal morna?“',
        nudgeNative: 'Say: "Nek! Mip tal morna?"',
        accept: [
          {
            patterns: ['nek mip tal morna', 'nek', 'nek ren mo folma tal'],
            native: 'Yes, what do you need?',
            reply: 'Ren fa gimo mid ika seril.',
            replyNative: 'I do not know where the library is.',
            vocab: ['mn-folma', 'mn-morna'],
          },
        ],
      },
      {
        id: 'b2',
        says: 'Mid ika seril?',
        saysNative: 'Where is the library?',
        nudge: 'Lera: „Kim ika kelda. Puna tonda.“',
        nudgeNative: 'Say: "Kim ika kelda. Puna tonda."',
        accept: [
          {
            patterns: ['kim ika kelda puna tonda', 'puna tonda', 'kim ika kelda', 'puna lorda', 'puna lorka'],
            native: 'It is near. Go straight ahead.',
            reply: 'Pendi! Os tel?',
            replyNative: 'Thank you! And then?',
            vocab: ['mn-kelda', 'mn-tonda', 'mn-puna'],
          },
        ],
      },
      {
        id: 'b3',
        says: 'Os tel?',
        saysNative: 'And then?',
        nudge: 'Lera: „Puna dalor tir randa.“',
        nudgeNative: 'Say: "Puna dalor tir randa."',
        accept: [
          {
            patterns: ['puna lorda tir randa', 'puna lorda', 'puna lorka tir randa', 'puna lorka'],
            native: 'Go right / left at the street',
            reply: 'Pendi chal! Tal ika bora drun.',
            replyNative: 'Thank you very much! You are a good friend.',
            vocab: ['mn-lorda', 'mn-lorka', 'mn-randa'],
          },
        ],
      },
    ],
  },
];
