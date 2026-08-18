import type { LessonSpec } from './build';

/* ============================================================================
   MENARI UNIT 1 — Telu! (Hello!)
   ----------------------------------------------------------------------------
   Greetings, pronouns, family, and the two things that make Menari sentences
   work: word order that is already English, and verbs that never change.

   Each lesson is authored as words + sentences + one scene. `build.ts` expands
   that into 26 exercises covering all eight types, which the part splitter then
   deals into three sittings of fifteen.
   ========================================================================== */

export const mnUnit1: LessonSpec[] = [
  /* ------------------------------------------------------------------- L1 */
  {
    id: 'mn-u1-l1',
    title: 'Telu!',
    subtitle: 'Say hello, say thank you, say sorry.',
    icon: '👋',
    grammar: {
      title: 'One word, one sound, always',
      body:
        'Menari is written exactly as it sounds, with no silent letters and no exceptions. **Every letter has one job.**\n\n**a** as in *father* · **e** as in *bed* · **i** as in *see* · **o** as in *go* · **u** as in *food*\n\nAnd the stress is **always on the first syllable**. *TE-lu. PEN-di. NE-mor.* There is nothing to memorise and no accent marks to type — which is the whole idea.\n\nLook at **telfa**. It is *telu* (hello) with **fa** (not) on the end: literally "not-hello". You will meet **fa** again as the word that makes any sentence negative.',
      examples: [
        { target: 'telu', native: 'hello', note: 'TE-lu' },
        { target: 'telfa', native: 'goodbye', note: 'TEL-fa — "not-hello"' },
        { target: 'pendi', native: 'thank you', note: 'PEN-di' },
      ],
    },
    culture: {
      title: 'A language with no strangers in it',
      body:
        'Menari has no formal and informal "you", no polite verb forms, and no honorifics. There is one word for hello and you use it with everyone — a sibling, a teacher, someone you have never met.\n\nThat is a deliberate choice rather than an oversight. Most of the difficulty in learning French or German early on is not vocabulary, it is working out which version of a sentence you are allowed to say to the person in front of you. Menari simply does not have that layer.',
    },
    words: ['mn-telu', 'mn-telfa', 'mn-pendi', 'mn-prel', 'mn-nemor', 'mn-nek', 'mn-fal', 'mn-ren', 'mn-ika', 'mn-drun'],
    lines: [
      { t: 'Telu, drun!', n: 'Hello, friend!', gap: 'drun', vocab: ['mn-telu', 'mn-drun'] },
      { t: 'Ren ika drun.', n: 'I am a friend.', gap: 'ika', vocab: ['mn-ren', 'mn-ika', 'mn-drun'] },
      { t: 'Nek, ren ika drun.', n: 'Yes, I am a friend.', gap: 'nek', vocab: ['mn-nek', 'mn-ren'] },
      { t: 'Telfa, drun!', n: 'Goodbye, friend!', gap: 'telfa', vocab: ['mn-telfa'] },
      { t: 'Pendi, drun!', n: 'Thank you, friend!', gap: 'pendi', vocab: ['mn-pendi'] },
      { t: 'Fal, nemor.', n: 'No, sorry.', gap: 'nemor', vocab: ['mn-fal', 'mn-nemor'] },
      { t: 'Prel, drun.', n: 'Please, friend.', gap: 'prel', vocab: ['mn-prel'] },
      { t: 'Ren ika Pim.', n: 'I am Pim.', gap: 'ren', vocab: ['mn-ren', 'mn-ika'] },
    ],
    dialogue: {
      scene: 'Tir sekna',
      sceneNative: 'At the door',
      turns: [
        { kind: 'script', speaker: 'PIM', target: 'Telu! Ren ika Pim.', native: 'Hello! I am Pim.' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Telu, Pim!',
          native: 'Hello, Pim!',
          distractors: ['Telfa, Pim!', 'Nemor, Pim!', 'Fal, Pim!'],
          goal: 'Greet Pim back.',
        },
        { kind: 'script', speaker: 'PIM', target: 'Ta tal ika drun?', native: 'Are you a friend?' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Nek, ren ika drun.',
          native: 'Yes, I am a friend.',
          distractors: ['Fal, ren ika drun.', 'Nek, ren ika Pim.', 'Nemor, ren ika drun.'],
          goal: 'Say yes, you are a friend.',
        },
        { kind: 'script', speaker: 'PIM', target: 'Pendi! Telfa!', native: 'Thank you! Goodbye!' },
        {
          kind: 'build',
          speaker: 'TAL',
          target: 'Telfa, drun!',
          native: 'Goodbye, friend!',
          distractorTiles: ['Telu,', 'Pendi'],
        },
      ],
    },
  },

  /* ------------------------------------------------------------------- L2 */
  {
    id: 'mn-u1-l2',
    title: 'Ren os tal',
    subtitle: 'Every pronoun, and the verb that never changes.',
    icon: '🫱',
    grammar: {
      title: 'Verbs never change. Ever.',
      body:
        'This is the single biggest thing Menari gives you for free.\n\n**ren ika · tal ika · kim ika · reni ika · tali ika · kimi ika**\n\nOne form. No *am/is/are*, no *suis/es/est*, no *bin/bist/ist*. Whatever the verb is, it looks the same for everybody, forever.\n\nThe plural pronouns are just the singular ones with **-i** on the end — the same **-i** that makes any noun plural. Learn *ren*, and *reni* comes free.',
      examples: [
        { target: 'ren ika', native: 'I am' },
        { target: 'reni ika', native: 'we are', note: 'ren + -i' },
        { target: 'kimi ika dif', native: 'they are here' },
      ],
    },
    culture: {
      title: 'One word for he, she and they',
      body:
        '**kim** covers he, she, it and a single they. Menari does not mark gender anywhere — not on pronouns, not on nouns, not on adjectives.\n\nThat means you can talk about someone without having decided anything about them, and it means there is no gender to memorise alongside every noun. Anyone who has fought with *der/die/das* knows how much work that removes.',
    },
    words: ['mn-tal', 'mn-kim', 'mn-reni', 'mn-tali', 'mn-kimi', 'mn-os', 'mn-dif', 'mn-dof', 'mn-kel'],
    lines: [
      { t: 'Tal ika drun.', n: 'You are a friend.', gap: 'tal', vocab: ['mn-tal'] },
      { t: 'Kim ika dif.', n: 'He is here.', gap: 'dif', vocab: ['mn-kim', 'mn-dif'] },
      { t: 'Reni ika dif.', n: 'We are here.', gap: 'reni', vocab: ['mn-reni'] },
      { t: 'Kimi ika dof.', n: 'They are there.', gap: 'dof', vocab: ['mn-kimi', 'mn-dof'] },
      { t: 'Ren os tal ika dif.', n: 'You and I are here.', gap: 'os', vocab: ['mn-os'] },
      { t: 'Tali ika drun.', n: 'You are friends.', gap: 'tali', vocab: ['mn-tali'] },
      { t: 'Kim kel ika dif.', n: 'He is here too.', gap: 'kel', vocab: ['mn-kel'] },
      { t: 'Reni os kimi ika dof.', n: 'We and they are there.', gap: 'kimi', vocab: ['mn-reni', 'mn-kimi'] },
    ],
    dialogue: {
      scene: 'Nir lundar',
      sceneNative: 'In the park',
      turns: [
        { kind: 'script', speaker: 'PIM', target: 'Telu! Ta tal ika dif?', native: 'Hello! Are you here?' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Nek, ren ika dif.',
          native: 'Yes, I am here.',
          distractors: ['Nek, ren ika dof.', 'Fal, tal ika dif.', 'Nek, kim ika dif.'],
          goal: 'Say yes, you are here.',
        },
        { kind: 'script', speaker: 'PIM', target: 'Os kimi? Kimi ika dof.', native: 'And them? They are there.' },
        {
          kind: 'build',
          speaker: 'TAL',
          target: 'Reni ika dif.',
          native: 'We are here.',
          distractorTiles: ['dof', 'kimi'],
        },
        { kind: 'script', speaker: 'PIM', target: 'Bora! Reni os kimi ika drun.', native: 'Good! We and they are friends.' },
        { kind: 'speak', speaker: 'TAL', target: 'Nek! Pendi, Pim!', native: 'Yes! Thank you, Pim!' },
      ],
    },
  },

  /* ------------------------------------------------------------------- L3 */
  {
    id: 'mn-u1-l3',
    title: 'Rena tepa',
    subtitle: 'Say your name, ask for someone else’s.',
    icon: '🪪',
    grammar: {
      title: 'Add -a to make it yours',
      body:
        'Take any pronoun and add **-a**. That is the whole possessive system.\n\n**ren** I → **rena** my · **tal** you → **tala** your · **kim** he/she → **kima** his/her\n\nAnd it works on the plurals too: *reni* → *renia* (our).\n\nThe possessive goes in front of the thing owned, exactly like English: **rena tepa** — my name.',
      examples: [
        { target: 'rena tepa', native: 'my name' },
        { target: 'tala drun', native: 'your friend' },
        { target: 'kima tepa ika Pim', native: 'his name is Pim' },
      ],
    },
    culture: {
      title: 'Question words all start the same way',
      body:
        'Every question word in Menari begins with **mi-**: *mip* (what), *mir* (who), *mid* (where), *mit* (when), *mik* (why), *mis* (how), *misa* (how many).\n\nSo you never have to wonder whether a word is a question word — you can hear it in the first syllable. Learn the pattern once and seven words arrive together.',
    },
    words: ['mn-rena', 'mn-tala', 'mn-kima', 'mn-tepa', 'mn-sela', 'mn-gimo', 'mn-mip', 'mn-mir', 'mn-chal'],
    lines: [
      { t: 'Rena tepa ika Pim.', n: 'My name is Pim.', gap: 'tepa', vocab: ['mn-rena', 'mn-tepa'] },
      { t: 'Mip ika tala tepa?', n: 'What is your name?', gap: 'mip', vocab: ['mn-mip', 'mn-tala'] },
      { t: 'Mir ika kim?', n: 'Who is he?', gap: 'mir', vocab: ['mn-mir'] },
      { t: 'Kima tepa ika Lena.', n: 'Her name is Lena.', gap: 'kima', vocab: ['mn-kima', 'mn-tepa'] },
      { t: 'Ren gimo tala tepa.', n: 'I know your name.', gap: 'gimo', vocab: ['mn-gimo', 'mn-tala'] },
      { t: 'Kim ika bora sela.', n: 'She is a good person.', gap: 'sela', vocab: ['mn-sela'] },
      { t: 'Tal ika chal bora drun.', n: 'You are a very good friend.', gap: 'chal', vocab: ['mn-chal'] },
      { t: 'Ren gimo kima tepa.', n: 'I know his name.', gap: 'gimo', vocab: ['mn-gimo', 'mn-kima'] },
    ],
    dialogue: {
      scene: 'Tir mepil',
      sceneNative: 'At the school',
      turns: [
        { kind: 'script', speaker: 'LENA', target: 'Telu! Mip ika tala tepa?', native: 'Hello! What is your name?' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Rena tepa ika Dan.',
          native: 'My name is Dan.',
          distractors: ['Tala tepa ika Dan.', 'Rena drun ika Dan.', 'Mip ika rena tepa?'],
          goal: 'Tell her your name.',
        },
        { kind: 'script', speaker: 'LENA', target: 'Belka! Rena tepa ika Lena.', native: 'Welcome! My name is Lena.' },
        {
          kind: 'build',
          speaker: 'TAL',
          target: 'Ren gimo tala tepa.',
          native: 'I know your name.',
          distractorTiles: ['rena', 'mip'],
        },
        { kind: 'script', speaker: 'LENA', target: 'Os mir ika kim?', native: 'And who is he?' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Kima tepa ika Pim.',
          native: 'His name is Pim.',
          distractors: ['Rena tepa ika Pim.', 'Kim gimo Pim.', 'Mir ika Pim?'],
          goal: 'Say his name is Pim.',
        },
      ],
    },
  },

  /* ------------------------------------------------------------------- L4 */
  {
    id: 'mn-u1-l4',
    title: 'Rena kirel',
    subtitle: 'Mother, father, sister, brother.',
    icon: '👨‍👩‍👧',
    grammar: {
      title: 'One root, two words: len',
      body:
        '**len** means sibling. **lenka** is a sister and **lendo** is a brother — but *len* on its own is a perfectly good word, and often the more natural one.\n\n**Ren balo tam leni.** — I have two siblings.\n\nMenari does this a lot: a short root, and words built off it. It is why the vocabulary stays small while the number of things you can say does not.\n\nNote **balo** (to have). Like every Menari verb, it never changes: *ren balo, kimi balo, tali balo*.',
      examples: [
        { target: 'rena lenka', native: 'my sister' },
        { target: 'rena lendo', native: 'my brother' },
        { target: 'Ren balo lenka.', native: 'I have a sister.' },
      ],
    },
    culture: {
      title: 'Why sister and brother came this early',
      body:
        'Most courses bury family vocabulary somewhere around unit four. Menari puts it in the first unit on purpose, because a language you are learning with your sister should let you talk about her by the end of the first evening.\n\n**Rena lenka mepa Menari kel.** — My sister is learning Menari too.',
    },
    words: ['mn-kirel', 'mn-ordu', 'mn-eslo', 'mn-len', 'mn-lenka', 'mn-lendo', 'mn-miku', 'mn-balo', 'mn-mepa'],
    lines: [
      { t: 'Ren balo lenka.', n: 'I have a sister.', gap: 'balo', vocab: ['mn-balo', 'mn-lenka'] },
      { t: 'Rena lendo ika dif.', n: 'My brother is here.', gap: 'lendo', vocab: ['mn-lendo'] },
      { t: 'Rena ordu gimo tala tepa.', n: 'My mother knows your name.', gap: 'ordu', vocab: ['mn-ordu'] },
      { t: 'Kima eslo ika drun.', n: 'His father is a friend.', gap: 'eslo', vocab: ['mn-eslo'] },
      { t: 'Rena kirel ika dif.', n: 'My family is here.', gap: 'kirel', vocab: ['mn-kirel'] },
      { t: 'Rena lenka mepa Menari.', n: 'My sister is learning Menari.', gap: 'mepa', vocab: ['mn-mepa', 'mn-lenka'] },
      { t: 'Kim balo tam leni.', n: 'She has two siblings.', gap: 'leni', vocab: ['mn-len', 'mn-balo'] },
      { t: 'Rena miku ika dof.', n: 'My child is there.', gap: 'miku', vocab: ['mn-miku'] },
    ],
    dialogue: {
      scene: 'Nir gilba',
      sceneNative: 'At home',
      turns: [
        { kind: 'script', speaker: 'LENA', target: 'Ta tal balo len?', native: 'Do you have a sibling?' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Nek, ren balo lenka.',
          native: 'Yes, I have a sister.',
          distractors: ['Fal, ren balo lenka.', 'Nek, ren ika lenka.', 'Nek, tal balo lenka.'],
          goal: 'Say yes, you have a sister.',
        },
        { kind: 'script', speaker: 'LENA', target: 'Bora! Mip ika kima tepa?', native: 'Good! What is her name?' },
        {
          kind: 'build',
          speaker: 'TAL',
          target: 'Kima tepa ika Mira.',
          native: 'Her name is Mira.',
          distractorTiles: ['rena', 'gimo'],
        },
        { kind: 'script', speaker: 'LENA', target: 'Ta kim mepa Menari kel?', native: 'Is she learning Menari too?' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Nek, kim mepa Menari kel.',
          native: 'Yes, she is learning Menari too.',
          distractors: ['Fal, kim mepa Menari.', 'Nek, ren mepa Menari.', 'Nek, kim gimo Menari.'],
          goal: 'Say yes, she is learning it too.',
        },
      ],
    },
  },

  /* ------------------------------------------------------------------- L5 */
  {
    id: 'mn-u1-l5',
    title: 'Toran os nedo',
    subtitle: 'Describe people and things.',
    icon: '🎨',
    grammar: {
      title: 'Adjectives go first, and never change',
      body:
        'Menari puts the adjective **before** the noun, exactly where English puts it:\n\n**toran burek** — a big dog · **bora drun** — a good friend\n\nThis is one of the places Menari deliberately follows English rather than French or Spanish, which would both say *dog big*. And because there is no gender and no number agreement, the adjective is the same word every single time. *bora tuko, bora nesa, bora drun, bora seli* — one form.\n\nStack them with **os** if you need two: *toran os bora burek*.',
      examples: [
        { target: 'toran burek', native: 'a big dog' },
        { target: 'chal nedo miku', native: 'a very small child' },
        { target: 'nabora dem', native: 'a bad day', note: 'na- flips any word' },
      ],
    },
    culture: {
      title: 'na- does the work of a hundred words',
      body:
        'Rather than a separate word for every opposite, Menari puts **na-** on the front: *bora* good → *nabora* bad, *sunta* happy → *nasunta* sad, *kelda* near → *nakelda* far.\n\nIt means you can produce a word you have never been taught and be understood. It also means the dictionary is full of words you can already read.',
    },
    words: ['mn-tuko', 'mn-nesa', 'mn-bora', 'mn-nabora', 'mn-toran', 'mn-nedo', 'mn-selma', 'mn-nu', 'mn-dral'],
    lines: [
      { t: 'Kim ika bora tuko.', n: 'He is a good man.', gap: 'tuko', vocab: ['mn-tuko', 'mn-bora'] },
      { t: 'Kim ika selma nesa.', n: 'She is a beautiful woman.', gap: 'selma', vocab: ['mn-selma', 'mn-nesa'] },
      { t: 'Rena drun ika toran.', n: 'My friend is big.', gap: 'toran', vocab: ['mn-toran'] },
      { t: 'Rena miku ika nedo.', n: 'My child is small.', gap: 'nedo', vocab: ['mn-nedo'] },
      { t: 'Kim ika nabora drun.', n: 'He is a bad friend.', gap: 'nabora', vocab: ['mn-nabora'] },
      { t: 'Tal ika toran nu nedo?', n: 'Are you big or small?', gap: 'nu', vocab: ['mn-nu'] },
      { t: 'Ren ika nedo dral chal bora.', n: 'I am small but very good.', gap: 'dral', vocab: ['mn-dral', 'mn-chal'] },
      { t: 'Rena ordu ika chal selma.', n: 'My mother is very beautiful.', gap: 'ordu', vocab: ['mn-selma'] },
    ],
    dialogue: {
      scene: 'Tir medra',
      sceneNative: 'At the market',
      turns: [
        { kind: 'script', speaker: 'PIM', target: 'Malu! Toran burek os nedo nimla.', native: 'Look! A big dog and a small cat.' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Kim ika chal selma!',
          native: 'It is very beautiful!',
          distractors: ['Kim ika chal nabora!', 'Ren ika chal selma!', 'Kim ika nedo tuko!'],
          goal: 'Say it is very beautiful.',
        },
        { kind: 'script', speaker: 'PIM', target: 'Ta tal noli toran nu nedo?', native: 'Do you like big or small?' },
        {
          kind: 'build',
          speaker: 'TAL',
          target: 'Ren noli nedo.',
          native: 'I like small.',
          distractorTiles: ['toran', 'kim'],
        },
        { kind: 'script', speaker: 'PIM', target: 'Ren kel! Bora dem.', native: 'Me too! A good day.' },
      ],
    },
  },

  /* ------------------------------------------------------------------- L6 */
  {
    id: 'mn-u1-l6',
    title: 'Ren noli tal',
    subtitle: 'A whole conversation about how you feel.',
    icon: '💛',
    kind: 'story',
    grammar: {
      title: 'Subject, verb, object — the English order',
      body:
        'Menari sentences run in the order you already think in:\n\n**Ren** *(who)* **noli** *(what they do)* **rena lenka** *(who it is done to)*.\n\nThat is the rule, and there is no second rule hiding behind it. No verb jumping to the end of a clause the way German does, no object pronouns leaping in front of the verb the way French does. If you can build the English sentence, the Menari one is the same shape.\n\n**Ren malu tal.** I see you. **Tal soki ren.** You hear me.',
      examples: [
        { target: 'Ren noli tal.', native: 'I like you.' },
        { target: 'Rena lenka malu burek.', native: 'My sister sees a dog.' },
        { target: 'Kimi soki reni.', native: 'They hear us.' },
      ],
    },
    culture: {
      title: 'noli covers a lot of ground',
      body:
        '**noli** stretches from "quite like" to "love". Menari does not split those the way English does, so *ren noli tal* is what you say to a friend and to family alike, and nothing awkward happens.\n\nIf you need to be emphatic, that is what **chal** is for: **Ren chal noli tal.**',
    },
    words: ['mn-noli', 'mn-malu', 'mn-soki', 'mn-lera', 'mn-sunta', 'mn-nasunta', 'mn-mel', 'mn-mis', 'mn-belka'],
    lines: [
      { t: 'Ren noli rena lenka.', n: 'I like my sister.', gap: 'noli', vocab: ['mn-noli', 'mn-lenka'] },
      { t: 'Ren malu tala drun.', n: 'I see your friend.', gap: 'malu', vocab: ['mn-malu'] },
      { t: 'Tal soki ren.', n: 'You hear me.', gap: 'soki', vocab: ['mn-soki'] },
      { t: 'Reni lera Menari.', n: 'We speak Menari.', gap: 'lera', vocab: ['mn-lera'] },
      { t: 'Ren ika chal sunta.', n: 'I am very happy.', gap: 'sunta', vocab: ['mn-sunta', 'mn-chal'] },
      { t: 'Kim ika nasunta.', n: 'He is sad.', gap: 'nasunta', vocab: ['mn-nasunta'] },
      { t: 'Ren lera mel rena lendo.', n: 'I speak with my brother.', gap: 'mel', vocab: ['mn-mel', 'mn-lendo'] },
      { t: 'Mis ika tal?', n: 'How are you?', gap: 'mis', vocab: ['mn-mis'] },
    ],
    dialogue: {
      scene: 'Mis ika tal?',
      sceneNative: 'How are you?',
      turns: [
        { kind: 'script', speaker: 'PIM', target: 'Telu, drun! Mis ika tal?', native: 'Hello, friend! How are you?' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Ren ika chal sunta!',
          native: 'I am very happy!',
          distractors: ['Ren ika chal nasunta!', 'Tal ika chal sunta!', 'Ren ika chal nedo!'],
          goal: 'Say you are very happy.',
        },
        { kind: 'script', speaker: 'PIM', target: 'Bora! Mik?', native: 'Good! Why?' },
        {
          kind: 'build',
          speaker: 'TAL',
          target: 'Ren lera Menari mel rena lenka.',
          native: 'I speak Menari with my sister.',
          distractorTiles: ['malu', 'kimi'],
        },
        { kind: 'script', speaker: 'PIM', target: 'Chal bora! Ren noli tal os tala lenka.', native: 'Very good! I like you and your sister.' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Reni kel noli tal!',
          native: 'We like you too!',
          distractors: ['Ren kel malu tal!', 'Reni kel soki tal!', 'Kimi kel noli tal!'],
          goal: 'Say you both like him too.',
        },
        { kind: 'speak', speaker: 'TAL', target: 'Belka, Pim!', native: 'Welcome, Pim!' },
      ],
    },
  },

  /* ------------------------------------------------------------------- L7 */
  {
    id: 'mn-u1-l7',
    title: 'Ta tal gimo?',
    subtitle: 'Ask questions, say no, and talk about yesterday.',
    icon: '❓',
    grammar: {
      title: 'Three little words: ta, fa, ra',
      body:
        'These three do the work that whole verb tables do in other languages, and none of them changes anything else in the sentence.\n\n**ta** at the front makes a yes/no question.\n  *Tal gimo.* You know. → **Ta** *tal gimo?* Do you know?\n\n**fa** before the verb makes it negative.\n  *Ren gimo.* I know. → *Ren* **fa** *gimo.* I do not know.\n\n**ra** before the verb puts it in the past, and **mo** puts it in the future.\n  *Ren* **ra** *lera.* I spoke. · *Ren* **mo** *lera.* I will speak.\n\nThey stack in that order: **Ta tal ra malu kim?** — Did you see him?',
      examples: [
        { target: 'Ta tal gimo?', native: 'Do you know?' },
        { target: 'Ren fa gimo.', native: 'I do not know.' },
        { target: 'Ren ra malu tala lenka.', native: 'I saw your sister.' },
      ],
    },
    culture: {
      title: 'No question mark needed, but keep it anyway',
      body:
        '**ta** already tells you a question is coming, so Menari does not strictly need the question mark. The writing system keeps it because it helps a reader scanning a page, and because it costs nothing.\n\nThe same is true of *fa*: once it is there, nothing else in the sentence has to change. Compare that with English, which drags in a whole extra verb — "do" — just to say *I do not know*.',
    },
    words: ['mn-ta', 'mn-fa', 'mn-ra', 'mn-mo', 'mn-mid', 'mn-mit', 'mn-mik', 'mn-kimi'],
    lines: [
      { t: 'Ta tal gimo rena tepa?', n: 'Do you know my name?', gap: 'ta', vocab: ['mn-ta', 'mn-gimo'] },
      { t: 'Ren fa gimo.', n: 'I do not know.', gap: 'fa', vocab: ['mn-fa'] },
      { t: 'Ren ra malu tala lenka.', n: 'I saw your sister.', gap: 'ra', vocab: ['mn-ra', 'mn-malu'] },
      { t: 'Reni mo lera Menari.', n: 'We will speak Menari.', gap: 'mo', vocab: ['mn-mo', 'mn-lera'] },
      { t: 'Mid ika tala kirel?', n: 'Where is your family?', gap: 'mid', vocab: ['mn-mid'] },
      { t: 'Mit tal mo tarba?', n: 'When will you come?', gap: 'mit', vocab: ['mn-mit'] },
      { t: 'Mik tal ika nasunta?', n: 'Why are you sad?', gap: 'mik', vocab: ['mn-mik'] },
      { t: 'Kimi fa ra soki reni.', n: 'They did not hear us.', gap: 'kimi', vocab: ['mn-kimi', 'mn-fa'] },
    ],
    dialogue: {
      scene: 'Mid ika kim?',
      sceneNative: 'Where is he?',
      turns: [
        { kind: 'script', speaker: 'LENA', target: 'Telu! Ta tal ra malu Pim?', native: 'Hello! Did you see Pim?' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Fal, ren fa ra malu kim.',
          native: 'No, I did not see him.',
          distractors: ['Nek, ren fa ra malu kim.', 'Fal, ren ra malu kim.', 'Fal, kim fa ra malu ren.'],
          goal: 'Say no, you did not see him.',
        },
        { kind: 'script', speaker: 'LENA', target: 'Mid ika kim?', native: 'Where is he?' },
        {
          kind: 'build',
          speaker: 'TAL',
          target: 'Ren fa gimo.',
          native: 'I do not know.',
          distractorTiles: ['ra', 'ta'],
        },
        { kind: 'script', speaker: 'LENA', target: 'Mit kim mo tarba?', native: 'When will he come?' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Kim mo tarba kridem.',
          native: 'He will come today.',
          distractors: ['Kim ra tarba kridem.', 'Kim fa tarba kridem.', 'Ren mo tarba kridem.'],
          goal: 'Say he will come today.',
        },
      ],
    },
  },
];

/** Sentences the unit review draws its production drills from. */
export const mnUnit1Review = [
  { t: 'Rena tepa ika Pim.', n: 'My name is Pim.', vocab: ['mn-tepa'] },
  { t: 'Ren balo lenka os lendo.', n: 'I have a sister and a brother.', vocab: ['mn-lenka', 'mn-lendo'] },
  { t: 'Reni lera Menari.', n: 'We speak Menari.', vocab: ['mn-lera'] },
  { t: 'Ta tal gimo rena ordu?', n: 'Do you know my mother?', vocab: ['mn-gimo', 'mn-ordu'] },
  { t: 'Ren fa ra malu kim.', n: 'I did not see him.', vocab: ['mn-fa', 'mn-malu'] },
  { t: 'Kim ika chal bora drun.', n: 'He is a very good friend.', vocab: ['mn-bora'] },
  { t: 'Rena lenka ika chal sunta.', n: 'My sister is very happy.', vocab: ['mn-sunta'] },
];
