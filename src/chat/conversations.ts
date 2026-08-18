import type { Conversation } from './types';
import { deConversations } from './conversationsDe';
import { mnConversations } from './conversationsMn';

/* ============================================================================
   CONVERSATIONS
   ----------------------------------------------------------------------------
   Free-form practice with a small cast. Each one is gated on vocabulary the
   learner has actually met, so nobody is ever asked a question using words the
   course hasn't taught yet.

   ⚠️ Same accuracy caveat as the lesson content: these were drafted with AI
   assistance and need a native speaker to check the register and phrasing
   before real learners see them. Conversation is where unnatural French is
   most obvious.
   ========================================================================== */

const PIM = {
  name: 'Pim',
  role: 'Your hedgehog',
  emoji: '🦔',
  isPim: true,
  color: '#ffb84d',
};

export const frConversations: Conversation[] = [
  /* ---------------------------------------------------------------- 1 */
  {
    id: 'pim-hello',
    title: 'Salut !',
    blurb: 'Pim wants to say hello and hear how you are.',
    persona: PIM,
    requires: ['bonjour', 'ca-va', 'je-mappelle'],
    beats: [
      {
        id: 'b1',
        says: 'Salut ! Ça va ?',
        saysNative: "Hi! How's it going?",
        nudge: 'Tu peux dire : « Ça va bien, merci. »',
        nudgeNative: 'You can say: "Ça va bien, merci."',
        accept: [
          {
            patterns: ['ça va bien merci', 'ça va bien', 'je vais bien', 'très bien merci'],
            native: "I'm doing well, thanks",
            reply: 'Super ! Moi aussi, ça va très bien.',
            replyNative: "Great! Me too, I'm doing very well.",
            vocab: ['ca-va', 'bien', 'merci'],
          },
          {
            patterns: ['comme ci comme ça', 'bof', 'ça va'],
            native: 'So-so',
            reply: 'Ah, comme ci comme ça… Ça va aller !',
            replyNative: "Ah, so-so… It'll be all right!",
            vocab: ['comme-ci-comme-ca'],
          },
          {
            patterns: ['ça ne va pas', 'ça va mal', 'je suis fatigué'],
            native: 'Not great',
            reply: 'Oh non ! Repose-toi bien.',
            replyNative: 'Oh no! Get some rest.',
            vocab: ['ne-pas', 'fatigue'],
          },
        ],
      },
      {
        id: 'b2',
        says: 'Comment tu t’appelles ?',
        saysNative: "What's your name?",
        nudge: 'Dis : « Je m’appelle… »',
        nudgeNative: 'Say: "Je m\'appelle…"',
        accept: [
          {
            patterns: ["je m'appelle", "moi c'est", 'je suis'],
            native: 'My name is…',
            reply: 'Enchanté ! Moi, c’est Pim.',
            replyNative: "Nice to meet you! I'm Pim.",
            vocab: ['je-mappelle', 'enchante'],
          },
        ],
      },
      {
        id: 'b3',
        says: 'Tu viens d’où ?',
        saysNative: 'Where are you from?',
        nudge: 'Essaie : « Je viens de… » ou « J’habite à… »',
        nudgeNative: 'Try: "Je viens de…" or "J\'habite à…"',
        accept: [
          {
            patterns: ['je viens de', "j'habite à", 'je suis américain', 'je suis anglais'],
            native: 'I come from…',
            reply: 'Ah, super ! Moi, j’habite dans la haie.',
            replyNative: 'Ah, great! I live in the hedge.',
            vocab: ['je-viens-de', 'habiter'],
          },
        ],
      },
      {
        id: 'b4',
        says: 'Qu’est-ce que tu fais aujourd’hui ?',
        saysNative: 'What are you doing today?',
        nudge: 'Par exemple : « Je vais au marché. »',
        nudgeNative: 'For example: "Je vais au marché."',
        accept: [
          {
            patterns: ['je vais au marché', 'je vais au cinéma', 'je vais manger', 'je vais travailler'],
            native: "I'm going to…",
            reply: 'Génial ! Bonne journée alors.',
            replyNative: 'Awesome! Have a good day then.',
            vocab: ['aller-futur', 'faire-tu-fais'],
          },
          {
            patterns: ['je travaille', 'je ne fais rien', 'je reste ici'],
            native: "I'm working / nothing much",
            reply: 'D’accord ! Ne travaille pas trop.',
            replyNative: "All right! Don't work too hard.",
            vocab: ['travailler', 'ne-rien'],
          },
        ],
      },
    ],
    farewell: 'À bientôt ! Tu parles très bien.',
    farewellNative: 'See you soon! You speak very well.',
  },

  /* ---------------------------------------------------------------- 2 */
  {
    id: 'lea-plans',
    title: 'On se retrouve ?',
    blurb: 'Léa is texting about the weekend.',
    persona: { name: 'Léa', role: 'Your friend', emoji: '👩', color: '#ff4f88' },
    requires: ['week-end', 'aller-futur', 'samedi', 'quelle-heure'],
    beats: [
      {
        id: 'b1',
        says: 'Coucou ! Qu’est-ce que tu fais ce week-end ?',
        saysNative: 'Hey! What are you doing this weekend?',
        nudge: 'Tu peux dire : « Je vais au cinéma. »',
        nudgeNative: 'You can say: "Je vais au cinéma."',
        accept: [
          {
            patterns: ['je vais au cinéma', 'je vais au restaurant', 'je vais à la plage'],
            native: "I'm going out",
            reply: 'Oh, super ! J’adore ça.',
            replyNative: 'Oh, great! I love that.',
            vocab: ['aller-futur', 'cinema'],
          },
          {
            patterns: ['je travaille', 'je dois travailler'],
            native: "I'm working",
            reply: 'Ah, dommage ! Tu travailles beaucoup.',
            replyNative: 'Ah, shame! You work a lot.',
            vocab: ['travailler'],
          },
          {
            patterns: ['je ne sais pas', 'rien'],
            native: "I don't know",
            reply: 'Ha ha ! Moi non plus.',
            replyNative: 'Ha ha! Me neither.',
            vocab: ['ne-pas', 'savoir'],
          },
        ],
      },
      {
        id: 'b2',
        says: 'On mange ensemble samedi ?',
        saysNative: 'Shall we eat together on Saturday?',
        nudge: 'Réponds : « Oui, avec plaisir ! » ou « Désolé, je ne peux pas. »',
        nudgeNative: 'Answer: "Oui, avec plaisir!" or "Désolé, je ne peux pas."',
        accept: [
          {
            patterns: ['oui avec plaisir', "oui d'accord", 'bien sûr', 'oui je veux bien'],
            native: 'Yes, gladly!',
            reply: 'Parfait ! Ça me fait plaisir.',
            replyNative: "Perfect! I'm glad.",
            vocab: ['bien-sur', 'manger'],
          },
          {
            patterns: ['non je ne peux pas', 'désolé je ne peux pas', 'je ne peux pas'],
            native: "Sorry, I can't",
            reply: 'Ah, pas grave ! Une autre fois.',
            replyNative: "Ah, no worries! Another time.",
            vocab: ['ne-pas', 'pouvoir-je-peux', 'desole'],
          },
        ],
      },
      {
        id: 'b3',
        says: 'À quelle heure ?',
        saysNative: 'At what time?',
        nudge: 'Par exemple : « À sept heures. »',
        nudgeNative: 'For example: "À sept heures."',
        accept: [
          {
            patterns: ['à sept heures', 'à huit heures', 'à midi', 'à six heures'],
            native: 'At seven / eight / noon',
            reply: 'Ça marche, c’est noté !',
            replyNative: "Works for me, it's in the diary!",
            vocab: ['quelle-heure', 'heure'],
          },
        ],
      },
      {
        id: 'b4',
        says: 'Et on se retrouve où ?',
        saysNative: 'And where shall we meet?',
        nudge: 'Essaie : « Au restaurant. » ou « À la gare. »',
        nudgeNative: 'Try: "Au restaurant." or "À la gare."',
        accept: [
          {
            patterns: ['au restaurant', 'à la gare', 'au café', 'chez moi'],
            native: 'At the restaurant / station / café',
            reply: 'Parfait ! À samedi alors.',
            replyNative: 'Perfect! See you Saturday then.',
            vocab: ['restaurant', 'gare', 'cafe'],
          },
        ],
      },
    ],
    farewell: 'À samedi ! 😊',
    farewellNative: 'See you Saturday!',
  },

  /* ---------------------------------------------------------------- 3 */
  {
    id: 'cafe-order',
    title: 'Au café',
    blurb: 'Order something and pay for it.',
    persona: { name: 'Serveur', role: 'Café waiter', emoji: '☕', color: '#4fe0b5' },
    requires: ['cafe', 'sil-vous-plait', 'combien'],
    beats: [
      {
        id: 'b1',
        says: 'Bonjour ! Vous désirez ?',
        saysNative: 'Hello! What would you like?',
        nudge: 'Dis : « Je voudrais un café, s’il vous plaît. »',
        nudgeNative: 'Say: "Je voudrais un café, s\'il vous plaît."',
        accept: [
          {
            patterns: ['je voudrais un café', "un café s'il vous plaît", 'un café'],
            native: 'A coffee, please',
            reply: 'Un café, très bien.',
            replyNative: 'One coffee, very good.',
            vocab: ['voudrais', 'cafe', 'sil-vous-plait'],
          },
          {
            patterns: ['une baguette', 'je voudrais une baguette', 'un croissant'],
            native: 'A baguette',
            reply: 'Une baguette, d’accord.',
            replyNative: 'A baguette, all right.',
            vocab: ['baguette', 'voudrais'],
          },
        ],
      },
      {
        id: 'b2',
        says: 'Et avec ceci ?',
        saysNative: 'Anything else?',
        nudge: 'Réponds : « Ce sera tout, merci. »',
        nudgeNative: 'Answer: "Ce sera tout, merci."',
        accept: [
          {
            patterns: ['ce sera tout merci', 'ce sera tout', "c'est tout merci"],
            native: "That'll be all",
            reply: 'Parfait. Ça fait trois euros cinquante.',
            replyNative: "Perfect. That's three euros fifty.",
            vocab: ['ce-sera-tout', 'merci'],
          },
          {
            patterns: ['une baguette aussi', 'et une baguette', 'un autre café'],
            native: 'And a baguette too',
            reply: 'Très bien. Ça fait cinq euros.',
            replyNative: 'Very good. That comes to five euros.',
            vocab: ['baguette', 'euro'],
          },
        ],
      },
      {
        id: 'b3',
        says: 'Vous payez comment ?',
        saysNative: 'How are you paying?',
        nudge: 'Tu peux dire : « Par carte. » ou « En espèces. »',
        nudgeNative: 'You can say: "Par carte." or "En espèces."',
        accept: [
          {
            patterns: ['par carte', 'avec la carte', 'vous acceptez la carte'],
            native: 'By card',
            reply: 'Oui, bien sûr. Voilà.',
            replyNative: 'Yes, of course. There you go.',
            vocab: ['carte', 'payer'],
          },
          {
            patterns: ['en espèces', 'voilà', 'voici'],
            native: 'In cash / here you go',
            reply: 'Merci beaucoup !',
            replyNative: 'Thank you very much!',
            vocab: ['especes', 'voila'],
          },
        ],
      },
    ],
    farewell: 'Merci, bonne journée !',
    farewellNative: 'Thank you, have a good day!',
  },

  /* ---------------------------------------------------------------- 4 */
  {
    id: 'pim-about-you',
    title: 'Parle-moi de toi',
    blurb: 'Pim is curious about your life.',
    persona: PIM,
    requires: ['habiter', 'travailler', 'aimer'],
    beats: [
      {
        id: 'b1',
        says: 'Tu habites où ?',
        saysNative: 'Where do you live?',
        nudge: 'Dis : « J’habite à… »',
        nudgeNative: 'Say: "J\'habite à…"',
        accept: [
          {
            patterns: ["j'habite à", 'je viens de', "j'habite en"],
            native: 'I live in…',
            reply: 'Ah ! J’aimerais visiter un jour.',
            replyNative: "Ah! I'd like to visit one day.",
            vocab: ['habiter'],
          },
        ],
      },
      {
        id: 'b2',
        says: 'Et tu travailles ?',
        saysNative: 'And do you work?',
        nudge: 'Réponds : « Oui, je travaille. » ou « Non, je suis étudiant. »',
        nudgeNative: 'Answer: "Oui, je travaille." or "Non, je suis étudiant."',
        accept: [
          {
            patterns: ['oui je travaille', 'je travaille'],
            native: 'Yes, I work',
            reply: 'Tu travailles beaucoup ? Repose-toi aussi !',
            replyNative: 'Do you work a lot? Get some rest too!',
            vocab: ['travailler'],
          },
          {
            patterns: ['je suis étudiant', 'non je suis étudiant', 'je ne travaille pas'],
            native: "I'm a student",
            reply: 'Étudiant ! Super. C’est difficile ?',
            replyNative: 'A student! Great. Is it hard?',
            vocab: ['etudiant', 'etre-je-suis'],
          },
        ],
      },
      {
        id: 'b3',
        says: 'Qu’est-ce que tu aimes ?',
        saysNative: 'What do you like?',
        nudge: 'Essaie : « J’aime la musique. »',
        nudgeNative: 'Try: "J\'aime la musique."',
        accept: [
          {
            patterns: ["j'aime la musique", "j'aime le sport", "j'aime le cinéma", "j'aime le café"],
            native: 'I like music / sport / films',
            reply: 'Moi aussi ! On a les mêmes goûts.',
            replyNative: 'Me too! We have the same taste.',
            vocab: ['aimer', 'musique', 'sport'],
          },
        ],
      },
      {
        id: 'b4',
        says: 'Tu aimes le français ?',
        saysNative: 'Do you like French?',
        nudge: 'Dis : « Oui, j’aime beaucoup ! »',
        nudgeNative: 'Say: "Oui, j\'aime beaucoup!"',
        accept: [
          {
            patterns: ["oui j'aime beaucoup", "oui j'aime le français", 'oui beaucoup'],
            native: 'Yes, a lot!',
            reply: 'Ça se voit ! Tu progresses vite.',
            replyNative: "I can tell! You're improving fast.",
            vocab: ['aimer', 'francais', 'beaucoup'],
          },
          {
            patterns: ["c'est difficile", "oui mais c'est difficile", 'un peu'],
            native: "It's hard",
            reply: 'C’est normal ! Petit à petit, ça vient.',
            replyNative: "That's normal! Bit by bit, it comes.",
            vocab: ['francais'],
          },
        ],
      },
    ],
    farewell: 'Merci pour la conversation ! À bientôt.',
    farewellNative: 'Thanks for the chat! See you soon.',
  },

  /* ---------------------------------------------------------------- 5 */
  {
    id: 'street-help',
    title: 'Dans la rue',
    blurb: 'Someone stops you to ask for directions.',
    persona: { name: 'Camille', role: 'A stranger', emoji: '🧭', color: '#7cc4ff' },
    requires: ['ou', 'gare', 'ne-pas', 'tout-droit'],
    beats: [
      {
        id: 'b1',
        says: 'Pardon, vous parlez français ?',
        saysNative: 'Sorry, do you speak French?',
        nudge: 'Tu peux dire : « Oui, un peu. »',
        nudgeNative: 'You can say: "Oui, un peu."',
        accept: [
          {
            patterns: ['oui un peu', 'oui je parle français', 'un peu'],
            native: 'Yes, a little',
            reply: 'Super ! Je vais parler lentement.',
            replyNative: "Great! I'll speak slowly.",
            vocab: ['parler', 'francais'],
          },
          {
            patterns: ['non je ne comprends pas', 'je ne comprends pas', 'non désolé'],
            native: "No, I don't understand",
            reply: 'Ah, pardon ! Je parle doucement alors.',
            replyNative: "Ah, sorry! I'll speak gently then.",
            vocab: ['ne-pas', 'comprendre'],
          },
        ],
      },
      {
        id: 'b2',
        says: 'Où est la gare, s’il vous plaît ?',
        saysNative: 'Where is the station, please?',
        nudge: 'Essaie : « C’est tout droit. » ou « À droite. »',
        nudgeNative: 'Try: "C\'est tout droit." or "À droite."',
        accept: [
          {
            patterns: ["c'est tout droit", 'tout droit', 'à droite', 'à gauche'],
            native: "It's straight ahead / left / right",
            reply: 'Ah, merci beaucoup !',
            replyNative: 'Ah, thank you very much!',
            vocab: ['tout-droit', 'a-droite', 'a-gauche'],
          },
          {
            patterns: ['je ne sais pas', 'désolé je ne sais pas'],
            native: "I don't know",
            reply: 'Ce n’est pas grave, merci quand même !',
            replyNative: "It doesn't matter, thanks anyway!",
            vocab: ['ne-pas', 'savoir'],
          },
        ],
      },
      {
        id: 'b3',
        says: 'C’est loin ?',
        saysNative: 'Is it far?',
        nudge: 'Réponds : « Non, ce n’est pas loin. »',
        nudgeNative: 'Answer: "Non, ce n\'est pas loin."',
        accept: [
          {
            patterns: ["non ce n'est pas loin", 'non pas loin', 'oui c\'est loin', 'non'],
            native: "No, it's not far",
            reply: 'Parfait, j’y vais à pied.',
            replyNative: "Perfect, I'll walk there.",
            vocab: ['loin', 'ne-pas'],
          },
        ],
      },
      {
        id: 'b4',
        says: 'Une dernière chose — quelle heure est-il ?',
        saysNative: 'One last thing — what time is it?',
        nudge: 'Dis : « Il est midi. » ou « Il est huit heures. »',
        nudgeNative: 'Say: "Il est midi." or "Il est huit heures."',
        accept: [
          {
            patterns: ['il est midi', 'il est huit heures', 'il est sept heures', 'il est minuit'],
            native: "It's noon / eight o'clock",
            reply: 'Oh là là, je suis en retard ! Merci !',
            replyNative: "Oh no, I'm late! Thank you!",
            vocab: ['quelle-heure', 'midi', 'heure'],
          },
        ],
      },
    ],
    farewell: 'Merci beaucoup, au revoir !',
    farewellNative: 'Thank you very much, goodbye!',
  },
];

/* -------------------------------------------------------------------------- */

/**
 * Conversations by course. A new language brings its own cast — the people you
 * practise with should belong to the place you are learning about.
 */
const BY_COURSE: Record<string, Conversation[]> = {
  fr: frConversations,
  de: deConversations,
  mn: mnConversations,
};

export function conversationsFor(courseId: string): Conversation[] {
  return BY_COURSE[courseId] ?? [];
}

/** Every conversation across every course — used by the content tests. */
export const allConversations: Conversation[] = Object.values(BY_COURSE).flat();

/** Which conversations the learner has the vocabulary for. */
export function availableConversations(
  known: Set<string>,
  courseId = 'fr',
): Conversation[] {
  return conversationsFor(courseId).filter((c) => c.requires.every((v) => known.has(v)));
}

/** How much of a conversation's required vocabulary the learner has met. */
export function readiness(conversation: Conversation, known: Set<string>): number {
  if (!conversation.requires.length) return 1;
  const have = conversation.requires.filter((v) => known.has(v)).length;
  return have / conversation.requires.length;
}
