import type { LessonSpec } from './build';

/* ============================================================================
   MENARI UNIT 4 — Mis tal nurma? (How do you feel?)
   ----------------------------------------------------------------------------
   Feelings, opinions, and the whole apparatus of disagreeing with someone you
   live with. This is the unit where Menari stops being a phrasebook.
   ========================================================================== */

export const mnUnit4: LessonSpec[] = [
  /* ------------------------------------------------------------------- L1 */
  {
    id: 'mn-u4-l1',
    title: 'Mis tal nurma?',
    subtitle: 'Bored, scared, excited, worried.',
    icon: '🫧',
    grammar: {
      title: 'Feelings use ika, not a special verb',
      body:
        'English switches verbs depending on the feeling — you *are* bored but you *feel* sick. Menari does not. A feeling is an adjective and it goes with **ika**:\n\n**Ren ika lemta.** — I am bored.\n**Kim ika driska.** — She is scared.\n\n**nurma** (to feel) exists for when you want to ask about the feeling itself rather than name it: **Mis tal nurma?** — How do you feel?\n\nAnd because they are ordinary adjectives, **chal** works on all of them: *ren ika chal frila* — I am very tired.',
      examples: [
        { target: 'Ren ika lemta.', native: 'I am bored.' },
        { target: 'Tal ika chal tulba!', native: 'You are very excited!' },
        { target: 'Mis tal nurma kridem?', native: 'How do you feel today?' },
      ],
    },
    culture: {
      title: 'gorem is allowed to be small',
      body:
        '**gorem** covers everything from mildly irritated to properly furious. Menari does not have a separate polite word for being annoyed at someone, which means saying *ren ika gorem* to your sister is completely normal and not a declaration of war.',
    },
    words: ['mn-nurma', 'mn-lemta', 'mn-driska', 'mn-tulba', 'mn-kroma', 'mn-stapu', 'mn-gorem', 'mn-frila', 'mn-pemsu'],
    lines: [
      { t: 'Ren ika lemta.', n: 'I am bored.', gap: 'lemta', vocab: ['mn-lemta'] },
      { t: 'Mis tal nurma kridem?', n: 'How do you feel today?', gap: 'nurma', vocab: ['mn-nurma'] },
      { t: 'Rena lenka ika driska.', n: 'My sister is scared.', gap: 'driska', vocab: ['mn-driska'] },
      { t: 'Ren ika chal tulba!', n: 'I am very excited!', gap: 'tulba', vocab: ['mn-tulba'] },
      { t: 'Rena ordu ika kroma.', n: 'My mother is worried.', gap: 'kroma', vocab: ['mn-kroma'] },
      { t: 'Kim ika stapu.', n: 'He is surprised.', gap: 'stapu', vocab: ['mn-stapu'] },
      { t: 'Ren ika gorem os frila.', n: 'I am angry and tired.', gap: 'gorem', vocab: ['mn-gorem', 'mn-frila'] },
      { t: 'Kri ren ika pemsu.', n: 'Now I am calm.', gap: 'pemsu', vocab: ['mn-pemsu'] },
    ],
    dialogue: {
      scene: 'Mip ika?',
      sceneNative: "What's wrong?",
      turns: [
        { kind: 'script', speaker: 'MIRA', target: 'Telu! Mis tal nurma?', native: 'Hello! How do you feel?' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Ren ika chal lemta.',
          native: 'I am very bored.',
          distractors: ['Ren ika chal tulba.', 'Tal ika chal lemta.', 'Ren ika chal pemsu.'],
          goal: 'Say you are very bored.',
        },
        { kind: 'script', speaker: 'MIRA', target: 'Ren kel! Os rena lendo ika gorem.', native: 'Me too! And my brother is angry.' },
        { kind: 'build', speaker: 'TAL', target: 'Mik kim ika gorem?', native: 'Why is he angry?', distractorTiles: ['mid', 'frila'] },
        { kind: 'script', speaker: 'MIRA', target: 'Ren fa gimo. Kim ika chal frila.', native: 'I do not know. He is very tired.' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Kim mo ika pemsu brisu.',
          native: 'He will be calm soon.',
          distractors: ['Kim ra ika pemsu brisu.', 'Kim mo ika gorem brisu.', 'Ren mo ika pemsu brisu.'],
          goal: 'Say he will be calm soon.',
        },
      ],
    },
  },

  /* ------------------------------------------------------------------- L2 */
  {
    id: 'mn-u4-l2',
    title: 'Ren kenta…',
    subtitle: 'Agree, disagree, and say why.',
    icon: '💭',
    grammar: {
      title: 'No word for "that"',
      body:
        'When one sentence sits inside another, Menari just runs them together:\n\n**Ren kenta kim ika drefu.** — I think (that) he is right.\n**Ren gimo tal ika gorem.** — I know (that) you are angry.\n\nEnglish lets you drop *that*; French makes *que* compulsory; German makes *dass* compulsory *and* sends the verb to the end. Menari has no word to drop in the first place.\n\n**groska** (because) and **silda** (if) work the same way — the second sentence just carries on in normal order.',
      examples: [
        { target: 'Ren kenta tal ika drefu.', native: 'I think you are right.' },
        { target: 'Ren ika gorem groska tal ra felka.', native: 'I am angry because you lied.' },
        { target: 'Silda tal pluska, lem puna.', native: "If you agree, let's go." },
      ],
    },
    culture: {
      title: 'kental — the thing you think',
      body:
        'An opinion is a **kental**: *kenta* (to think) plus **-al**, the ending that turns a verb into the thing it produces. Food is an eat-thing, a book is a read-thing, and an opinion is a think-thing. Once you notice the pattern you stop having to learn these separately.',
    },
    words: ['mn-pluska', 'mn-napluska', 'mn-drefu', 'mn-nadrefu', 'mn-prostu', 'mn-felsa', 'mn-kental', 'mn-groska', 'mn-silda'],
    lines: [
      { t: 'Ren pluska mel tal.', n: 'I agree with you.', gap: 'pluska', vocab: ['mn-pluska'] },
      { t: 'Ren napluska mel kim.', n: 'I disagree with him.', gap: 'napluska', vocab: ['mn-napluska'] },
      { t: 'Tal ika drefu.', n: 'You are right.', gap: 'drefu', vocab: ['mn-drefu'] },
      { t: 'Ren ra ika nadrefu.', n: 'I was wrong.', gap: 'nadrefu', vocab: ['mn-nadrefu'] },
      { t: 'Prostu kim mo tarba.', n: 'Maybe he will come.', gap: 'prostu', vocab: ['mn-prostu'] },
      { t: 'Felsa ren mo folma tal.', n: 'Of course I will help you.', gap: 'felsa', vocab: ['mn-felsa'] },
      { t: 'Mip ika tala kental?', n: 'What is your opinion?', gap: 'kental', vocab: ['mn-kental'] },
      { t: 'Ren ika gorem groska tal ra felka.', n: 'I am angry because you lied.', gap: 'groska', vocab: ['mn-groska'] },
    ],
    dialogue: {
      scene: 'Ta tal pluska?',
      sceneNative: 'Do you agree?',
      turns: [
        { kind: 'script', speaker: 'PIM', target: 'Ren kenta Menari ika terga. Ta tal pluska?', native: 'I think Menari is easy. Do you agree?' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Nek, ren pluska mel tal.',
          native: 'Yes, I agree with you.',
          distractors: ['Nek, ren napluska mel tal.', 'Fal, ren pluska mel tal.', 'Nek, ren pluska mel kim.'],
          goal: 'Say you agree with him.',
        },
        { kind: 'script', speaker: 'PIM', target: 'Mik?', native: 'Why?' },
        { kind: 'build', speaker: 'TAL', target: 'Groska leni ika nedo.', native: 'Because the words are short.', distractorTiles: ['silda', 'toran'] },
        { kind: 'script', speaker: 'PIM', target: 'Felsa! Tal ika drefu.', native: 'Of course! You are right.' },
        { kind: 'speak', speaker: 'TAL', target: 'Prostu ren ika drefu!', native: 'Maybe I am right!' },
      ],
    },
  },

  /* ------------------------------------------------------------------- L3 */
  {
    id: 'mn-u4-l3',
    title: 'Boresa kra tal',
    subtitle: 'Better, best, and what you like most.',
    icon: '🏆',
    grammar: {
      title: 'Two endings: -esa and -osa',
      body:
        'Any adjective takes **-esa** for "more" and **-osa** for "most". Nothing else changes.\n\n**bora** good → **boresa** better → **borosa** best\n**toran** big → **toranesa** bigger → **toranosa** biggest\n**bilta** fast → **biltesa** faster → **biltosa** fastest\n\nA word ending in a vowel drops it first, exactly like the other endings.\n\nTo compare, use **kra** (than), in English order:\n\n**Rena burek ika biltesa kra tala nimla.** — My dog is faster than your cat.\n\nNo *more/most*, no *plus/le plus*, no irregular *good/better/best*.',
      examples: [
        { target: 'boresa', native: 'better', note: 'bora + -esa' },
        { target: 'Ren ika toranesa kra tal.', native: 'I am bigger than you.' },
        { target: 'Kim ika rena borosa drun.', native: 'She is my best friend.' },
      ],
    },
    culture: {
      title: 'gruska and nanoli',
      body:
        'There are two ways to not like something. **nanoli** is the ordinary one — *na-* plus *noli*, and it means anything from "not keen" to "would rather not". **gruska** is proper hatred and Menari expects you to mean it.\n\nSiblings mostly want *nanoli*.',
    },
    words: ['mn-kra', 'mn-boresa', 'mn-borosa', 'mn-pramu', 'mn-nomka', 'mn-gruska', 'mn-nanoli', 'mn-morska', 'mn-namorska'],
    lines: [
      { t: 'Ren ika toranesa kra tal.', n: 'I am bigger than you.', gap: 'kra', vocab: ['mn-kra'] },
      { t: 'Kim ika rena borosa drun.', n: 'She is my best friend.', gap: 'borosa', vocab: ['mn-borosa'] },
      { t: 'Rena seral ika boresa.', n: 'My book is better.', gap: 'boresa', vocab: ['mn-boresa'] },
      { t: 'Nelfi ika rena pramu.', n: 'Blue is my favourite.', gap: 'pramu', vocab: ['mn-pramu'] },
      { t: 'Ren nomka salku.', n: 'I prefer tea.', gap: 'nomka', vocab: ['mn-nomka'] },
      { t: 'Ren gruska sindo.', n: 'I hate rain.', gap: 'gruska', vocab: ['mn-gruska'] },
      { t: 'Ren nanoli lomka tulan.', n: 'I dislike cold water.', gap: 'nanoli', vocab: ['mn-nanoli'] },
      { t: 'Tal balo morska seral.', n: 'You have many books.', gap: 'morska', vocab: ['mn-morska'] },
    ],
    dialogue: {
      scene: 'Mip ika tala pramu?',
      sceneNative: 'What is your favourite?',
      turns: [
        { kind: 'script', speaker: 'MIRA', target: 'Mip ika tala pramu krenal?', native: 'What is your favourite song?' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Ren fa gimo. Ren balo morska.',
          native: 'I do not know. I have many.',
          distractors: ['Ren gimo. Ren balo morska.', 'Ren fa gimo. Ren balo namorska.', 'Tal fa gimo. Tal balo morska.'],
          goal: 'Say you do not know — you have many.',
        },
        { kind: 'script', speaker: 'MIRA', target: 'Rena ika boresa kra tala!', native: 'Mine is better than yours!' },
        { kind: 'build', speaker: 'TAL', target: 'Fal! Rena ika borosa.', native: 'No! Mine is the best.', distractorTiles: ['boresa', 'kra'] },
        { kind: 'script', speaker: 'MIRA', target: 'Tal ika chal grentu.', native: 'You are very annoying.' },
        { kind: 'speak', speaker: 'TAL', target: 'Ren gimo. Ren noli tal.', native: 'I know. I love you.' },
      ],
    },
  },

  /* ------------------------------------------------------------------- L4 */
  {
    id: 'mn-u4-l4',
    title: 'Raska ren!',
    subtitle: 'Tell me. Jokes, secrets and shouting.',
    icon: '🤫',
    grammar: {
      title: 'An order is just the verb',
      body:
        'To tell someone to do something, drop the pronoun and lead with the verb:\n\n**Raska ren!** — Tell me!\n**Stroma!** — Stop!\n**Lomsa ren!** — Leave me alone!\n\nThat is the whole imperative. There is no separate command form to learn, and **prel** (please) softens any of them: *Stroma, prel.*\n\nTo tell someone **not** to, put **fa** in front as usual: **Fa branda!** — Don\'t shout!',
      examples: [
        { target: 'Raska ren tala skunda!', native: 'Tell me your secret!' },
        { target: 'Fa branda, prel.', native: "Don't shout, please." },
        { target: 'Soki ren!', native: 'Listen to me!' },
      ],
    },
    culture: {
      title: 'A word for word',
      body:
        '**leral** is *lera* (to speak) plus **-al** — a speak-thing, a word. And a **raskal** is a tell-thing, a story. Menari builds most of its abstract nouns this way, which is why the dictionary has entries you can decode before you have ever seen them.',
    },
    words: ['mn-raska', 'mn-raskal', 'mn-leral', 'mn-skunda', 'mn-prilka', 'mn-felka', 'mn-gilsa', 'mn-nombra', 'mn-branda'],
    lines: [
      { t: 'Raska ren tala skunda!', n: 'Tell me your secret!', gap: 'raska', vocab: ['mn-raska', 'mn-skunda'] },
      { t: 'Rena ordu raska bora raskal.', n: 'My mother tells a good story.', gap: 'raskal', vocab: ['mn-raskal'] },
      { t: 'Ren fa gimo tal leral.', n: 'I do not know that word.', gap: 'leral', vocab: ['mn-leral'] },
      { t: 'Kim balo toran skunda.', n: 'She has a big secret.', gap: 'skunda', vocab: ['mn-skunda'] },
      { t: 'Tala prilka ika chal gilsu.', n: 'Your joke is very funny.', gap: 'prilka', vocab: ['mn-prilka'] },
      { t: 'Fa felka da ren.', n: 'Do not lie to me.', gap: 'felka', vocab: ['mn-felka'] },
      { t: 'Reni gilsa melki.', n: 'We laugh together.', gap: 'gilsa', vocab: ['mn-gilsa'] },
      { t: 'Fa branda, prel!', n: 'Do not shout, please!', gap: 'branda', vocab: ['mn-branda'] },
    ],
    dialogue: {
      scene: 'Rena skunda',
      sceneNative: 'My secret',
      turns: [
        { kind: 'script', speaker: 'MIRA', target: 'Ren balo skunda. Dral fa raska da rena ordu!', native: 'I have a secret. But do not tell my mother!' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Raska ren, prel!',
          native: 'Tell me, please!',
          distractors: ['Fa raska ren, prel!', 'Raska kim, prel!', 'Branda ren, prel!'],
          goal: 'Ask her to tell you.',
        },
        { kind: 'script', speaker: 'MIRA', target: 'Ren ra briska tala plikal.', native: 'I broke your phone.' },
        { kind: 'build', speaker: 'TAL', target: 'Tal fa ika gilsu!', native: 'You are not funny!', distractorTiles: ['ren', 'drefu'] },
        { kind: 'script', speaker: 'MIRA', target: 'Nemor! Kim ika prilka.', native: 'Sorry! It is a joke.' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Fa felka da ren sim!',
          native: 'Do not lie to me again!',
          distractors: ['Felka da ren sim!', 'Fa raska da ren sim!', 'Fa felka da kim sim!'],
          goal: 'Tell her not to lie to you again.',
        },
      ],
    },
  },

  /* ------------------------------------------------------------------- L5 */
  {
    id: 'mn-u4-l5',
    title: 'Kim ika napardu!',
    subtitle: 'That is not fair. Arguing, and stopping.',
    icon: '⚡',
    grammar: {
      title: 'na- is doing a lot of work by now',
      body:
        'You have met it on adjectives. It works just as well on nouns and verbs, and this lesson leans on it hard:\n\n**pardu** fair → **napardu** unfair\n**pluska** agree → **napluska** disagree\n**briska** break → **nabriska** fix\n**nusa** sleep → **nanusa** wake up\n\nThat last pair is worth sitting with. Menari does not have a separate word for waking up — it is simply the opposite of sleeping, and the prefix says so.',
      examples: [
        { target: 'Kim ika napardu!', native: 'That is not fair!' },
        { target: 'Lomsa ren!', native: 'Leave me alone!' },
        { target: 'Reni ra grelka, dral kri reni ika bora.', native: 'We argued, but now we are fine.' },
      ],
    },
    culture: {
      title: 'solmu comes after nemor',
      body:
        '**nemor** is what you say when you are sorry. **solmu** is what the other person does about it — to forgive. Menari keeps them apart, and the second one is a verb you use on somebody: *Ren solmu tal.* — I forgive you.\n\nIt is a slightly formal thing to say out loud, which is exactly why it lands.',
    },
    words: ['mn-grentu', 'mn-grenta', 'mn-stroma', 'mn-lomsa', 'mn-pardu', 'mn-napardu', 'mn-grelka', 'mn-solmu', 'mn-mena'],
    lines: [
      { t: 'Tal ika chal grentu!', n: 'You are very annoying!', gap: 'grentu', vocab: ['mn-grentu'] },
      { t: 'Fa grenta ren!', n: 'Do not annoy me!', gap: 'grenta', vocab: ['mn-grenta'] },
      { t: 'Stroma, prel!', n: 'Stop, please!', gap: 'stroma', vocab: ['mn-stroma'] },
      { t: 'Lomsa ren, prel.', n: 'Leave me alone, please.', gap: 'lomsa', vocab: ['mn-lomsa'] },
      { t: 'Kim fa ika pardu.', n: 'That is not fair.', gap: 'pardu', vocab: ['mn-pardu'] },
      { t: 'Tal ika napardu!', n: 'You are unfair!', gap: 'napardu', vocab: ['mn-napardu'] },
      { t: 'Reni ra grelka sim.', n: 'We argued again.', gap: 'grelka', vocab: ['mn-grelka'] },
      { t: 'Ren solmu tal.', n: 'I forgive you.', gap: 'solmu', vocab: ['mn-solmu'] },
    ],
    dialogue: {
      scene: 'Reni grelka',
      sceneNative: 'We argue',
      turns: [
        { kind: 'script', speaker: 'MIRA', target: 'Tal ra rulka rena kopal! Kim ika napardu!', native: 'You took my food! That is not fair!' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Nemor! Ren fa ra gimo.',
          native: 'Sorry! I did not know.',
          distractors: ['Nemor! Ren ra gimo.', 'Felsa! Ren fa ra gimo.', 'Nemor! Tal fa ra gimo.'],
          goal: 'Apologise and say you did not know.',
        },
        { kind: 'script', speaker: 'MIRA', target: 'Tal ika chal grentu.', native: 'You are very annoying.' },
        { kind: 'build', speaker: 'TAL', target: 'Lem mena kopal.', native: "Let's share the food.", distractorTiles: ['grelka', 'fa'] },
        { kind: 'script', speaker: 'MIRA', target: 'Bora. Ren solmu tal.', native: 'Fine. I forgive you.' },
        { kind: 'speak', speaker: 'TAL', target: 'Pendi! Reni fa mo grelka sim.', native: 'Thank you! We will not argue again.' },
      ],
    },
  },

  /* ------------------------------------------------------------------- L6 */
  {
    id: 'mn-u4-l6',
    title: 'Nirsa, prel',
    subtitle: 'A whole evening: loud, quiet, true and false.',
    icon: '🌘',
    kind: 'story',
    grammar: {
      title: 'Stacking what you know',
      body:
        'Nothing new. This lesson is the point at which the pieces start arriving in the same sentence:\n\n**Ren fa ra sompa groska ren ika chal frila.**\n— I did not remember because I am very tired.\n\nRead it left to right: *ren* (I) *fa ra* (did not) *sompa* (remember) *groska* (because) *ren ika chal frila* (I am very tired). Every piece is one you already have, and none of them changed shape to be there.',
      examples: [
        { target: 'Kim ra raska, dral kim ra felka.', native: 'He told me, but he lied.' },
        { target: 'Ren praska, dral tal fa ra tarba.', native: 'I waited, but you did not come.' },
        { target: 'Ta kim ika tunda?', native: 'Is it true?' },
      ],
    },
    culture: {
      title: 'nirsa is a request, not a criticism',
      body:
        'Asking for quiet — *nirsa, prel* — is neutral in Menari. It carries none of the edge that "be quiet" does in English, and it is what you say in a room where someone is reading. If you want the sharp version, that is **stroma**.',
    },
    words: ['mn-nirsa', 'mn-nanirsa', 'mn-tunda', 'mn-natunda', 'mn-sompa', 'mn-nasompa', 'mn-praska', 'mn-dranka', 'mn-krula'],
    lines: [
      { t: 'Nirsa, prel. Ren seri.', n: 'Quiet, please. I am reading.', gap: 'nirsa', vocab: ['mn-nirsa'] },
      { t: 'Tala krendu ika chal nanirsa.', n: 'Your music is very loud.', gap: 'nanirsa', vocab: ['mn-nanirsa'] },
      { t: 'Ta kim ika tunda?', n: 'Is it true?', gap: 'tunda', vocab: ['mn-tunda'] },
      { t: 'Fal, kim ika natunda.', n: 'No, it is false.', gap: 'natunda', vocab: ['mn-natunda'] },
      { t: 'Ren sompa tala tepa.', n: 'I remember your name.', gap: 'sompa', vocab: ['mn-sompa'] },
      { t: 'Ren ra nasompa rena mepal.', n: 'I forgot my homework.', gap: 'nasompa', vocab: ['mn-nasompa'] },
      { t: 'Ren ra praska tos tikali!', n: 'I waited ten hours!', gap: 'praska', vocab: ['mn-praska'] },
      { t: 'Ren ika krula. Lem dranka sim.', n: "I am hungry. Let's try again.", gap: 'krula', vocab: ['mn-krula', 'mn-dranka'] },
    ],
    dialogue: {
      scene: 'Nir kildem',
      sceneNative: 'In the evening',
      turns: [
        { kind: 'script', speaker: 'MIRA', target: 'Tala krendu ika chal nanirsa!', native: 'Your music is very loud!' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Nemor! Ren fa ra sompa.',
          native: 'Sorry! I forgot.',
          distractors: ['Nemor! Ren ra sompa.', 'Felsa! Ren fa ra sompa.', 'Nemor! Tal fa ra sompa.'],
          goal: 'Apologise and say you forgot.',
        },
        { kind: 'script', speaker: 'MIRA', target: 'Ren stulka seri. Nirsa, prel.', native: 'I have to read. Quiet, please.' },
        { kind: 'build', speaker: 'TAL', target: 'Ta tal ika krula?', native: 'Are you hungry?', distractorTiles: ['frila', 'mid'] },
        { kind: 'script', speaker: 'MIRA', target: 'Nek! Ren ra praska pendal kildem.', native: 'Yes! I have been waiting all evening.' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Lem kopa melki.',
          native: "Let's eat together.",
          distractors: ['Lem kopa namelki.', 'Lem seri melki.', 'Ren kopa melki.'],
          goal: "Suggest eating together.",
        },
        { kind: 'speak', speaker: 'TAL', target: 'Ren solmu tal, lenka.', native: 'I forgive you, sister.' },
      ],
    },
  },

  /* ------------------------------------------------------------------- L7 */
  {
    id: 'mn-u4-l7',
    title: 'Ren mirska…',
    subtitle: 'Wondering, promising, finding and losing.',
    icon: '🔮',
    grammar: {
      title: 'mirska keeps the mi- family honest',
      body:
        '**mirska** (to wonder) starts with **mi-** like every question word, and it is used the same way — with a question word after it:\n\n**Ren mirska mid kim ika.** — I wonder where he is.\n**Ren mirska mik tal ra puna.** — I wonder why you left.\n\nOnce again nothing is reordered. The question word keeps its normal place at the front of its own clause, and the clause just follows.',
      examples: [
        { target: 'Ren mirska mit kim mo tarba.', native: 'I wonder when he will come.' },
        { target: 'Ren prumka.', native: 'I promise.' },
        { target: 'Ren ra golta tala koldar.', native: 'I found your key.' },
      ],
    },
    culture: {
      title: 'Two ways to lose',
      body:
        '**nedra** is losing an object — your key, your bag. **nagrasta** is losing a game, and it is built from *grasta* (to win) with the opposite prefix. Menari keeps them separate on purpose: they are not the same feeling.',
    },
    words: ['mn-mirska', 'mn-prumka', 'mn-golta', 'mn-nedra', 'mn-pelin', 'mn-gunta', 'mn-solmar', 'mn-nasolmar', 'mn-soldra'],
    lines: [
      { t: 'Ren mirska mid kim ika.', n: 'I wonder where he is.', gap: 'mirska', vocab: ['mn-mirska'] },
      { t: 'Ren prumka. Ren fa mo raska.', n: 'I promise. I will not tell.', gap: 'prumka', vocab: ['mn-prumka'] },
      { t: 'Ren ra golta tala koldar.', n: 'I found your key.', gap: 'golta', vocab: ['mn-golta'] },
      { t: 'Ren ra nedra rena grondu.', n: 'I lost my bag.', gap: 'nedra', vocab: ['mn-nedra'] },
      { t: 'Pelin ren ika lemta.', n: 'Sometimes I am bored.', gap: 'pelin', vocab: ['mn-pelin'] },
      { t: 'Reni grelka gunta.', n: 'We argue often.', gap: 'gunta', vocab: ['mn-gunta'] },
      { t: 'Ren solmar noli tal.', n: 'I always love you.', gap: 'solmar', vocab: ['mn-solmar'] },
      { t: 'Ren nasolmar felka.', n: 'I never lie.', gap: 'nasolmar', vocab: ['mn-nasolmar'] },
    ],
    dialogue: {
      scene: 'Mid ika rena grondu?',
      sceneNative: 'Where is my bag?',
      turns: [
        { kind: 'script', speaker: 'MIRA', target: 'Ren ra nedra rena grondu. Ta tal ra malu kim?', native: 'I lost my bag. Have you seen it?' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Fal, dral ren mo folma tal.',
          native: 'No, but I will help you.',
          distractors: ['Nek, dral ren mo folma tal.', 'Fal, dral tal mo folma ren.', 'Fal, dral ren ra folma tal.'],
          goal: 'Say no, but you will help.',
        },
        { kind: 'script', speaker: 'MIRA', target: 'Pendi! Ren mirska mid kim ika.', native: 'Thank you! I wonder where it is.' },
        { kind: 'build', speaker: 'TAL', target: 'Prostu kim ika nir tala nusil.', native: 'Maybe it is in your bedroom.', distractorTiles: ['felsa', 'foran'] },
        { kind: 'script', speaker: 'MIRA', target: 'Nek! Ren ra golta kim! Pendi chal!', native: 'Yes! I found it! Thank you very much!' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Ren solmar folma tal.',
          native: 'I always help you.',
          distractors: ['Ren nasolmar folma tal.', 'Tal solmar folma ren.', 'Ren solmar grenta tal.'],
          goal: 'Say you always help her.',
        },
      ],
    },
  },
];

export const mnUnit4Review = [
  { t: 'Ren ika chal lemta kridem.', n: 'I am very bored today.', gap: 'lemta', vocab: ['mn-lemta'] },
  { t: 'Ren pluska mel tal.', n: 'I agree with you.', gap: 'pluska', vocab: ['mn-pluska'] },
  { t: 'Rena seral ika boresa kra tala.', n: 'My book is better than yours.', gap: 'boresa', vocab: ['mn-boresa', 'mn-kra'] },
  { t: 'Raska ren tala skunda!', n: 'Tell me your secret!', gap: 'raska', vocab: ['mn-raska', 'mn-skunda'] },
  { t: 'Stroma! Kim ika napardu.', n: 'Stop! That is unfair.', gap: 'napardu', vocab: ['mn-stroma', 'mn-napardu'] },
  { t: 'Ren solmu tal, lenka.', n: 'I forgive you, sister.', gap: 'solmu', vocab: ['mn-solmu'] },
  { t: 'Ren solmar noli tal.', n: 'I always love you.', gap: 'solmar', vocab: ['mn-solmar'] },
];
