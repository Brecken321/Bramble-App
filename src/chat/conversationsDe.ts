import type { Conversation } from './types';

/* ============================================================================
   GERMAN CONVERSATIONS
   ----------------------------------------------------------------------------
   Its own cast — the people you practise with should belong to the place you
   are learning about. Pim comes along because he is the app's mascot rather
   than a French character.

   ⚠️ Same accuracy caveat as the German lesson content: drafted with AI
   assistance, needs a native speaker to check register and word order before
   real learners see it. Conversation is where unnatural German shows up most.
   ========================================================================== */

const PIM = {
  name: 'Pim',
  role: 'Your hedgehog',
  emoji: '🦔',
  isPim: true,
  color: '#ffb84d',
};

export const deConversations: Conversation[] = [
  /* ---------------------------------------------------------------- 1 */
  {
    id: 'de-pim-hallo',
    title: 'Hallo!',
    blurb: 'Pim wants to say hello and hear how you are.',
    persona: PIM,
    requires: ['de-hallo', 'de-wie-gehts', 'de-ich-heisse'],
    beats: [
      {
        id: 'b1',
        says: "Hallo! Wie geht's?",
        saysNative: 'Hi! How are you?',
        nudge: 'Du kannst sagen: „Danke, gut.“',
        nudgeNative: 'You can say: "Danke, gut."',
        accept: [
          {
            patterns: ['danke gut', 'mir geht es gut', 'sehr gut danke', 'gut danke'],
            native: 'Fine, thanks',
            reply: 'Super! Mir geht es auch gut.',
            replyNative: "Great! I'm doing well too.",
            vocab: ['de-gut', 'de-danke'],
          },
          {
            patterns: ['es geht', 'nicht so gut', 'ich bin müde'],
            native: 'So-so',
            reply: 'Oh, das tut mir leid. Ruh dich aus!',
            replyNative: "Oh, I'm sorry. Get some rest!",
            vocab: ['de-es-geht', 'de-muede'],
          },
        ],
      },
      {
        id: 'b2',
        says: 'Wie heißt du?',
        saysNative: "What's your name?",
        nudge: 'Sag: „Ich heiße…“',
        nudgeNative: 'Say: "Ich heiße…"',
        accept: [
          {
            patterns: ['ich heiße', 'mein name ist', 'ich bin'],
            native: 'My name is…',
            reply: 'Freut mich! Ich heiße Pim.',
            replyNative: "Nice to meet you! My name is Pim.",
            vocab: ['de-ich-heisse', 'de-freut-mich'],
          },
        ],
      },
      {
        id: 'b3',
        says: 'Woher kommst du?',
        saysNative: 'Where are you from?',
        nudge: 'Versuch: „Ich komme aus…“ oder „Ich wohne in…“',
        nudgeNative: 'Try: "Ich komme aus…" or "Ich wohne in…"',
        accept: [
          {
            patterns: ['ich komme aus', 'ich wohne in', 'ich bin aus'],
            native: 'I come from…',
            reply: 'Ah, schön! Ich wohne in der Hecke.',
            replyNative: 'Ah, lovely! I live in the hedge.',
            vocab: ['de-ich-komme-aus', 'de-wohnen'],
          },
        ],
      },
      {
        id: 'b4',
        says: 'Was machst du heute?',
        saysNative: 'What are you doing today?',
        nudge: 'Zum Beispiel: „Ich gehe ins Kino.“',
        nudgeNative: 'For example: "Ich gehe ins Kino."',
        accept: [
          {
            patterns: ['ich gehe ins kino', 'ich gehe zum markt', 'ich arbeite', 'ich lerne deutsch'],
            native: "I'm going out / working",
            reply: 'Toll! Dann schönen Tag!',
            replyNative: 'Great! Have a good day then!',
            vocab: ['de-gehen', 'de-arbeiten', 'de-lernen'],
          },
          {
            patterns: ['ich mache nichts', 'ich weiß nicht', 'nichts'],
            native: 'Nothing much',
            reply: 'Auch gut! Ruhe ist wichtig.',
            replyNative: 'Also good! Rest matters.',
            vocab: ['de-nichts', 'de-machen'],
          },
        ],
      },
    ],
    farewell: 'Bis bald! Du sprichst sehr gut.',
    farewellNative: 'See you soon! You speak very well.',
  },

  /* ---------------------------------------------------------------- 2 */
  {
    id: 'de-lena-plans',
    title: 'Treffen wir uns?',
    blurb: 'Lena is texting about the weekend.',
    persona: { name: 'Lena', role: 'Your friend', emoji: '👩', color: '#ff4f88' },
    requires: ['de-wochenende', 'de-samstag', 'de-gehen', 'de-wie-spaet'],
    beats: [
      {
        id: 'b1',
        says: 'Hey! Was machst du am Wochenende?',
        saysNative: 'Hey! What are you doing at the weekend?',
        nudge: 'Du kannst sagen: „Ich gehe ins Kino.“',
        nudgeNative: 'You can say: "Ich gehe ins Kino."',
        accept: [
          {
            patterns: ['ich gehe ins kino', 'ich gehe ins restaurant', 'ich gehe zum markt'],
            native: "I'm going out",
            reply: 'Oh, super! Das mag ich auch.',
            replyNative: 'Oh, great! I like that too.',
            vocab: ['de-gehen', 'de-kino'],
          },
          {
            patterns: ['ich arbeite', 'ich muss arbeiten'],
            native: "I'm working",
            reply: 'Schade! Du arbeitest zu viel.',
            replyNative: 'Shame! You work too much.',
            vocab: ['de-arbeiten', 'de-ich-muss'],
          },
        ],
      },
      {
        id: 'b2',
        says: 'Essen wir am Samstag zusammen?',
        saysNative: 'Shall we eat together on Saturday?',
        nudge: 'Antworte: „Ja, gern!“ oder „Leider kann ich nicht.“',
        nudgeNative: 'Answer: "Ja, gern!" or "Leider kann ich nicht."',
        accept: [
          {
            patterns: ['ja gern', 'ja natürlich', 'sehr gern', 'ja super'],
            native: 'Yes, gladly!',
            reply: 'Perfekt! Ich freue mich.',
            replyNative: "Perfect! I'm looking forward to it.",
            vocab: ['de-natuerlich', 'de-essen'],
          },
          {
            patterns: ['leider kann ich nicht', 'ich kann nicht', 'nein leider nicht'],
            native: "Sorry, I can't",
            reply: 'Kein Problem! Ein anderes Mal.',
            replyNative: 'No problem! Another time.',
            vocab: ['de-ich-kann', 'de-nicht', 'de-kein-problem'],
          },
        ],
      },
      {
        id: 'b3',
        says: 'Um wie viel Uhr?',
        saysNative: 'At what time?',
        nudge: 'Zum Beispiel: „Um sieben Uhr.“',
        nudgeNative: 'For example: "Um sieben Uhr."',
        accept: [
          {
            patterns: ['um sieben uhr', 'um acht uhr', 'um sechs uhr', 'um zwölf uhr'],
            native: 'At seven / eight',
            reply: 'Alles klar, das passt!',
            replyNative: 'All right, that works!',
            vocab: ['de-uhr', 'de-sieben'],
          },
        ],
      },
      {
        id: 'b4',
        says: 'Und wo treffen wir uns?',
        saysNative: 'And where shall we meet?',
        nudge: 'Versuch: „Im Restaurant.“ oder „Am Bahnhof.“',
        nudgeNative: 'Try: "Im Restaurant." or "Am Bahnhof."',
        accept: [
          {
            patterns: ['im restaurant', 'am bahnhof', 'im café', 'bei mir'],
            native: 'At the restaurant / station',
            reply: 'Super! Bis Samstag dann.',
            replyNative: 'Great! See you Saturday then.',
            vocab: ['de-restaurant', 'de-bahnhof'],
          },
        ],
      },
    ],
    farewell: 'Bis Samstag! 😊',
    farewellNative: 'See you Saturday!',
  },

  /* ---------------------------------------------------------------- 3 */
  {
    id: 'de-cafe-order',
    title: 'Im Café',
    blurb: 'Order something and pay for it.',
    persona: { name: 'Kellner', role: 'Café waiter', emoji: '☕', color: '#4fe0b5' },
    requires: ['de-bitte', 'de-ich-moechte', 'de-bezahlen'],
    beats: [
      {
        id: 'b1',
        says: 'Guten Tag! Was möchten Sie?',
        saysNative: 'Hello! What would you like?',
        nudge: 'Sag: „Ich möchte einen Kaffee, bitte.“',
        nudgeNative: 'Say: "Ich möchte einen Kaffee, bitte."',
        accept: [
          {
            patterns: ['ich möchte einen kaffee', 'einen kaffee bitte', 'ein kaffee bitte'],
            native: 'A coffee, please',
            reply: 'Einen Kaffee, sehr gern.',
            replyNative: 'One coffee, of course.',
            vocab: ['de-ich-moechte', 'de-bitte'],
          },
          {
            patterns: ['ich möchte ein brötchen', 'ein brötchen bitte', 'ein brot bitte'],
            native: 'A bread roll, please',
            reply: 'Ein Brötchen, alles klar.',
            replyNative: 'A bread roll, all right.',
            vocab: ['de-broetchen', 'de-ich-moechte'],
          },
        ],
      },
      {
        id: 'b2',
        says: 'Sonst noch etwas?',
        saysNative: 'Anything else?',
        nudge: 'Antworte: „Das wär’s, danke.“',
        nudgeNative: 'Answer: "Das wär\'s, danke."',
        accept: [
          {
            patterns: ["das wär's danke", 'das ist alles danke', 'nein danke'],
            native: "That'll be all",
            reply: 'Gut. Das macht vier Euro fünfzig.',
            replyNative: "Good. That's four euros fifty.",
            vocab: ['de-das-waers', 'de-danke'],
          },
          {
            patterns: ['ein wasser bitte', 'auch ein brötchen', 'noch einen kaffee'],
            native: 'And a water too',
            reply: 'Sehr gern. Das macht sechs Euro.',
            replyNative: 'With pleasure. That comes to six euros.',
            vocab: ['de-bitte', 'de-euro'],
          },
        ],
      },
      {
        id: 'b3',
        says: 'Wie möchten Sie bezahlen?',
        saysNative: 'How would you like to pay?',
        nudge: 'Du kannst sagen: „Mit Karte.“ oder „Bar, bitte.“',
        nudgeNative: 'You can say: "Mit Karte." or "Bar, bitte."',
        accept: [
          {
            patterns: ['mit karte', 'kann ich mit karte bezahlen', 'karte bitte'],
            native: 'By card',
            reply: 'Ja, natürlich. Bitte schön.',
            replyNative: 'Yes, of course. Here you are.',
            vocab: ['de-karte', 'de-bezahlen'],
          },
          {
            patterns: ['bar bitte', 'bar', 'bitte schön'],
            native: 'In cash',
            reply: 'Danke schön!',
            replyNative: 'Thank you very much!',
            vocab: ['de-bar', 'de-bezahlen'],
          },
        ],
      },
    ],
    farewell: 'Danke, schönen Tag noch!',
    farewellNative: 'Thanks, have a good day!',
  },

  /* ---------------------------------------------------------------- 4 */
  {
    id: 'de-pim-about-you',
    title: 'Erzähl mir von dir',
    blurb: 'Pim is curious about your life.',
    persona: PIM,
    requires: ['de-wohnen', 'de-arbeiten', 'de-lieben'],
    beats: [
      {
        id: 'b1',
        says: 'Wo wohnst du?',
        saysNative: 'Where do you live?',
        nudge: 'Sag: „Ich wohne in…“',
        nudgeNative: 'Say: "Ich wohne in…"',
        accept: [
          {
            patterns: ['ich wohne in', 'ich komme aus', 'ich lebe in'],
            native: 'I live in…',
            reply: 'Ah! Da möchte ich mal hin.',
            replyNative: "Ah! I'd like to go there sometime.",
            vocab: ['de-wohnen'],
          },
        ],
      },
      {
        id: 'b2',
        says: 'Und arbeitest du?',
        saysNative: 'And do you work?',
        nudge: 'Antworte: „Ja, ich arbeite.“ oder „Nein, ich bin Student.“',
        nudgeNative: 'Answer: "Ja, ich arbeite." or "Nein, ich bin Student."',
        accept: [
          {
            patterns: ['ja ich arbeite', 'ich arbeite'],
            native: 'Yes, I work',
            reply: 'Arbeitest du viel? Ruh dich auch aus!',
            replyNative: 'Do you work a lot? Get some rest too!',
            vocab: ['de-arbeiten'],
          },
          {
            patterns: ['ich bin student', 'nein ich bin student', 'ich lerne'],
            native: "I'm a student",
            reply: 'Student! Super. Ist es schwer?',
            replyNative: 'A student! Great. Is it hard?',
            vocab: ['de-student', 'de-ich-bin'],
          },
        ],
      },
      {
        id: 'b3',
        says: 'Was machst du gern?',
        saysNative: 'What do you like doing?',
        nudge: 'Versuch: „Ich höre gern Musik.“',
        nudgeNative: 'Try: "Ich höre gern Musik."',
        accept: [
          {
            patterns: ['ich höre gern musik', 'ich spiele gern fußball', 'ich lese gern', 'ich liebe musik'],
            native: 'I like music / football',
            reply: 'Ich auch! Wir haben denselben Geschmack.',
            replyNative: 'Me too! We have the same taste.',
            vocab: ['de-hoeren', 'de-musik', 'de-spielen'],
          },
        ],
      },
      {
        id: 'b4',
        says: 'Magst du Deutsch?',
        saysNative: 'Do you like German?',
        nudge: 'Sag: „Ja, sehr!“',
        nudgeNative: 'Say: "Ja, sehr!"',
        accept: [
          {
            patterns: ['ja sehr', 'ja ich liebe deutsch', 'ja sehr gern'],
            native: 'Yes, a lot!',
            reply: 'Das merkt man! Du wirst schnell besser.',
            replyNative: "I can tell! You're improving fast.",
            vocab: ['de-lieben', 'de-deutsch'],
          },
          {
            patterns: ['es ist schwer', 'ja aber es ist schwer', 'ein bisschen'],
            native: "It's hard",
            reply: 'Das ist normal! Schritt für Schritt.',
            replyNative: "That's normal! Step by step.",
            vocab: ['de-deutsch'],
          },
        ],
      },
    ],
    farewell: 'Danke für das Gespräch! Bis bald.',
    farewellNative: 'Thanks for the chat! See you soon.',
  },

  /* ---------------------------------------------------------------- 5 */
  {
    id: 'de-street-help',
    title: 'Auf der Straße',
    blurb: 'Someone stops you to ask for directions.',
    persona: { name: 'Frau Weber', role: 'A stranger', emoji: '🧭', color: '#7cc4ff' },
    requires: ['de-wo', 'de-bahnhof', 'de-nicht', 'de-geradeaus'],
    beats: [
      {
        id: 'b1',
        says: 'Entschuldigung, sprechen Sie Deutsch?',
        saysNative: 'Excuse me, do you speak German?',
        nudge: 'Du kannst sagen: „Ja, ein bisschen.“',
        nudgeNative: 'You can say: "Ja, ein bisschen."',
        accept: [
          {
            patterns: ['ja ein bisschen', 'ja ich spreche deutsch', 'ein bisschen'],
            native: 'Yes, a little',
            reply: 'Super! Ich spreche langsam.',
            replyNative: "Great! I'll speak slowly.",
            vocab: ['de-sprechen', 'de-deutsch'],
          },
          {
            patterns: ['nein ich verstehe nicht', 'ich verstehe nicht', 'nein leider nicht'],
            native: "No, I don't understand",
            reply: 'Ach, entschuldigung! Dann langsam.',
            replyNative: "Oh, sorry! Slowly then.",
            vocab: ['de-verstehen', 'de-nicht'],
          },
        ],
      },
      {
        id: 'b2',
        says: 'Wo ist der Bahnhof, bitte?',
        saysNative: 'Where is the station, please?',
        nudge: 'Versuch: „Geradeaus.“ oder „Rechts.“',
        nudgeNative: 'Try: "Geradeaus." or "Rechts."',
        accept: [
          {
            patterns: ['geradeaus', 'es ist geradeaus', 'rechts', 'links'],
            native: "It's straight ahead / left / right",
            reply: 'Ah, vielen Dank!',
            replyNative: 'Ah, thank you very much!',
            vocab: ['de-geradeaus', 'de-rechts', 'de-links'],
          },
          {
            patterns: ['ich weiß nicht', 'leider weiß ich nicht'],
            native: "I don't know",
            reply: 'Macht nichts, trotzdem danke!',
            replyNative: "It doesn't matter, thanks anyway!",
            vocab: ['de-wissen', 'de-macht-nichts'],
          },
        ],
      },
      {
        id: 'b3',
        says: 'Ist es weit?',
        saysNative: 'Is it far?',
        nudge: 'Antworte: „Nein, nicht weit.“',
        nudgeNative: 'Answer: "Nein, nicht weit."',
        accept: [
          {
            patterns: ['nein nicht weit', 'nicht weit', 'ja es ist weit', 'nein'],
            native: "No, it's not far",
            reply: 'Perfekt, dann gehe ich zu Fuß.',
            replyNative: "Perfect, I'll walk then.",
            vocab: ['de-weit', 'de-nicht'],
          },
        ],
      },
      {
        id: 'b4',
        says: 'Noch eine Frage — wie spät ist es?',
        saysNative: 'One more question — what time is it?',
        nudge: 'Sag: „Es ist acht Uhr.“',
        nudgeNative: 'Say: "Es ist acht Uhr."',
        accept: [
          {
            patterns: ['es ist acht uhr', 'es ist zwölf uhr', 'es ist sieben uhr', 'acht uhr'],
            native: "It's eight o'clock",
            reply: 'Oh je, ich bin spät! Danke!',
            replyNative: "Oh no, I'm late! Thank you!",
            vocab: ['de-wie-spaet', 'de-uhr'],
          },
        ],
      },
    ],
    farewell: 'Vielen Dank, auf Wiedersehen!',
    farewellNative: 'Thank you very much, goodbye!',
  },
];
