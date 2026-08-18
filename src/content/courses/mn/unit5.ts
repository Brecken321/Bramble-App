import type { LessonSpec } from './build';

/* ============================================================================
   MENARI UNIT 5 — Lem lipa! (Let's play!)
   ----------------------------------------------------------------------------
   Plans, permission, games, chores and screens. The unit that lets two people
   organise an afternoon together entirely in Menari.
   ========================================================================== */

export const mnUnit5: LessonSpec[] = [
  /* ------------------------------------------------------------------- L1 */
  {
    id: 'mn-u5-l1',
    title: 'Lem puna!',
    subtitle: "Let's, can, and have to.",
    icon: '✨',
    grammar: {
      title: 'lem, dulka, stulka',
      body:
        '**lem** goes at the very front and means "let\'s". No pronoun needed:\n\n**Lem puna!** — Let\'s go! · **Lem lipa melki!** — Let\'s play together!\n\n**dulka** (can) and **stulka** (must) are ordinary verbs, and the verb after them needs nothing between:\n\n**Ren dulka glida.** — I can swim.\n**Ren stulka puna kri.** — I have to go now.\n\nThey take **ra**, **mo** and **fa** like any other verb: *Ren fa dulka tarba* — I cannot come. *Ren ra stulka barka* — I had to work.',
      examples: [
        { target: 'Lem puna foran!', native: "Let's go outside!" },
        { target: 'Ta tal dulka tarba?', native: 'Can you come?' },
        { target: 'Ren fa dulka. Ren stulka barka.', native: 'I cannot. I have to work.' },
      ],
    },
    culture: {
      title: 'drusa is about permission, dulka is about ability',
      body:
        'English blurs these — "can I have a biscuit" is really about permission. Menari does not. **dulka** is whether you are able; **drusa** is whether you are allowed.\n\n**Ren dulka ospa sekna.** — I can open the door (I am strong enough).\n**Ren ika drusa ospa sekna.** — I am allowed to open the door.',
    },
    words: ['mn-lem', 'mn-dulka', 'mn-stulka', 'mn-drusa', 'mn-nadrusa', 'mn-perna', 'mn-brisu', 'mn-pastu', 'mn-felnu'],
    lines: [
      { t: 'Lem puna foran!', n: "Let's go outside!", gap: 'lem', vocab: ['mn-lem'] },
      { t: 'Ta tal dulka tarba?', n: 'Can you come?', gap: 'dulka', vocab: ['mn-dulka'] },
      { t: 'Ren stulka barka kridem.', n: 'I have to work today.', gap: 'stulka', vocab: ['mn-stulka'] },
      { t: 'Ren ika drusa lipa.', n: 'I am allowed to play.', gap: 'drusa', vocab: ['mn-drusa'] },
      { t: 'Tal ika nadrusa puna dof.', n: 'You are not allowed to go there.', gap: 'nadrusa', vocab: ['mn-nadrusa'] },
      { t: 'Ta tal ika perna?', n: 'Are you ready?', gap: 'perna', vocab: ['mn-perna'] },
      { t: 'Kim mo tarba brisu.', n: 'He will come soon.', gap: 'brisu', vocab: ['mn-brisu'] },
      { t: 'Reni mo lipa pastu.', n: 'We will play later.', gap: 'pastu', vocab: ['mn-pastu'] },
    ],
    dialogue: {
      scene: 'Lem puna!',
      sceneNative: "Let's go!",
      turns: [
        { kind: 'script', speaker: 'MIRA', target: 'Lem puna foran! Ta tal ika felnu?', native: "Let's go outside! Are you free?" },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Fal, ren stulka barka.',
          native: 'No, I have to work.',
          distractors: ['Nek, ren stulka barka.', 'Fal, ren dulka barka.', 'Fal, tal stulka barka.'],
          goal: 'Say no, you have to work.',
        },
        { kind: 'script', speaker: 'MIRA', target: 'Os pastu? Ta tal dulka tarba nir kildem?', native: 'And later? Can you come in the evening?' },
        { kind: 'build', speaker: 'TAL', target: 'Nek! Ren mo ika felnu brisu.', native: 'Yes! I will be free soon.', distractorTiles: ['fa', 'pastu'] },
        { kind: 'script', speaker: 'MIRA', target: 'Chal bora! Ren mo praska.', native: 'Very good! I will wait.' },
      ],
    },
  },

  /* ------------------------------------------------------------------- L2 */
  {
    id: 'mn-u5-l2',
    title: 'Rena tolna!',
    subtitle: 'My turn. Winning, losing and cheating.',
    icon: '🎲',
    grammar: {
      title: 'Whose turn it is',
      body:
        'A turn is a **tolna**, and whose it is uses the ordinary possessive:\n\n**Rena tolna!** — My turn! · **Tala tolna.** — Your turn.\n\nThat is a complete Menari sentence with no verb in it, and it is correct. Because there is no word for "is", a possessive plus a noun stands on its own perfectly well — the same way **Rena lenka.** answers *who is that?*\n\n**grasta** is to win and **nagrasta** is to lose, built with the prefix you already know.',
      examples: [
        { target: 'Rena tolna!', native: 'My turn!' },
        { target: 'Ren ra grasta!', native: 'I won!' },
        { target: 'Tal ra fraska!', native: 'You cheated!' },
      ],
    },
    culture: {
      title: 'fraska is an accusation',
      body:
        'Calling someone a cheat is a real accusation in Menari as anywhere else, but there is no softer word for it — no "you fudged it". If you want to take the edge off, that is what **prilka** (joke) is for: *Kim ika prilka!* — I\'m joking!',
    },
    words: ['mn-grasta', 'mn-nagrasta', 'mn-tolna', 'mn-skelma', 'mn-paska', 'mn-brenka', 'mn-gomba', 'mn-grepa', 'mn-nolma'],
    lines: [
      { t: 'Ren ra grasta!', n: 'I won!', gap: 'grasta', vocab: ['mn-grasta'] },
      { t: 'Tal ra nagrasta sim.', n: 'You lost again.', gap: 'nagrasta', vocab: ['mn-nagrasta'] },
      { t: 'Rena tolna, prel!', n: 'My turn, please!', gap: 'tolna', vocab: ['mn-tolna'] },
      { t: 'Lem skelma nir lundar.', n: "Let's hide in the park.", gap: 'skelma', vocab: ['mn-skelma'] },
      { t: 'Rena burek paska rena nimla.', n: 'My dog chases my cat.', gap: 'paska', vocab: ['mn-paska'] },
      { t: 'Miki brenka os chiba.', n: 'The children jump and run.', gap: 'brenka', vocab: ['mn-brenka'] },
      { t: 'Ren balo tegra gomba.', n: 'I have a new ball.', gap: 'gomba', vocab: ['mn-gomba'] },
      { t: 'Rena grepa ika borosa.', n: 'My team is the best.', gap: 'grepa', vocab: ['mn-grepa'] },
    ],
    dialogue: {
      scene: 'Reni lipa',
      sceneNative: 'We play',
      turns: [
        { kind: 'script', speaker: 'MIRA', target: 'Rena tolna! Ren mo grasta.', native: 'My turn! I will win.' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Fal! Kim ika rena tolna.',
          native: 'No! It is my turn.',
          distractors: ['Nek! Kim ika rena tolna.', 'Fal! Kim ika tala tolna.', 'Fal! Kim ika kima tolna.'],
          goal: 'Say it is your turn.',
        },
        { kind: 'script', speaker: 'MIRA', target: 'Tal ra lipa tam marol! Kim ika napardu.', native: 'You played twice! That is unfair.' },
        { kind: 'build', speaker: 'TAL', target: 'Tal ra fraska!', native: 'You cheated!', distractorTiles: ['grasta', 'ren'] },
        { kind: 'script', speaker: 'MIRA', target: 'Fal! Ren nasolmar fraska.', native: 'No! I never cheat.' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Bora. Lem dranka sim.',
          native: "Fine. Let's try again.",
          distractors: ['Bora. Lem stroma sim.', 'Bora. Ren dranka sim.', 'Bora. Lem grelka sim.'],
          goal: 'Suggest trying again.',
        },
      ],
    },
  },

  /* ------------------------------------------------------------------- L3 */
  {
    id: 'mn-u5-l3',
    title: 'Melki nu namelki',
    subtitle: 'Together, alone, before and after.',
    icon: '🧩',
    grammar: {
      title: 'Words built out of prepositions',
      body:
        '**melki** (together) is **mel** (with) plus an ending, and **namelki** (alone) puts the opposite prefix on top of it. Two derivations stacked on one small word.\n\nThe same applies to time: **sardu** (before) and **nasardu** (after) are a matched pair, and **treska** (between) sits with them.\n\n**Reni kopa sardu reni puna.** — We eat before we go.\n\nNotice again that the second clause needs nothing to introduce it.',
      examples: [
        { target: 'Lem lipa melki!', native: "Let's play together!" },
        { target: 'Ren nomka barka namelki.', native: 'I prefer to work alone.' },
        { target: 'Reni kopa sardu reni puna.', native: 'We eat before we go.' },
      ],
    },
    culture: {
      title: 'mondem and predem',
      body:
        '**mondem** is tomorrow — *mo* (the future particle) plus *dem* (day). **predem** is yesterday. The language builds its calendar out of the same three or four pieces it builds everything else from, which is why there is so little of it to memorise.',
    },
    words: ['mn-melki', 'mn-namelki', 'mn-nafelnu', 'mn-nolba', 'mn-mondem', 'mn-predem', 'mn-sardu', 'mn-nasardu', 'mn-treska'],
    lines: [
      { t: 'Lem lipa melki!', n: "Let's play together!", gap: 'melki', vocab: ['mn-melki'] },
      { t: 'Ren nomka barka namelki.', n: 'I prefer to work alone.', gap: 'namelki', vocab: ['mn-namelki'] },
      { t: 'Ren ika nafelnu kridem.', n: 'I am busy today.', gap: 'nafelnu', vocab: ['mn-nafelnu'] },
      { t: 'Reni mo nolba tir punil.', n: 'We will meet at the station.', gap: 'nolba', vocab: ['mn-nolba'] },
      { t: 'Mondem ren mo ika felnu.', n: 'Tomorrow I will be free.', gap: 'mondem', vocab: ['mn-mondem'] },
      { t: 'Predem reni ra grelka.', n: 'Yesterday we argued.', gap: 'predem', vocab: ['mn-predem'] },
      { t: 'Reni kopa sardu reni puna.', n: 'We eat before we go.', gap: 'sardu', vocab: ['mn-sardu'] },
      { t: 'Nasardu reni mo molsa molsal.', n: 'After, we will watch a video.', gap: 'nasardu', vocab: ['mn-nasardu'] },
    ],
    dialogue: {
      scene: 'Mit reni nolba?',
      sceneNative: 'When shall we meet?',
      turns: [
        { kind: 'script', speaker: 'PIM', target: 'Ta tal ika felnu kridem?', native: 'Are you free today?' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Fal, ren ika nafelnu. Dral mondem, nek!',
          native: 'No, I am busy. But tomorrow, yes!',
          distractors: ['Fal, ren ika felnu. Dral mondem, nek!', 'Nek, ren ika nafelnu. Dral mondem, nek!', 'Fal, ren ika nafelnu. Dral predem, nek!'],
          goal: 'Say you are busy today but free tomorrow.',
        },
        { kind: 'script', speaker: 'PIM', target: 'Bora! Mid reni mo nolba?', native: 'Good! Where shall we meet?' },
        { kind: 'build', speaker: 'TAL', target: 'Lem nolba tir punil.', native: "Let's meet at the station.", distractorTiles: ['medra', 'sardu'] },
        { kind: 'script', speaker: 'PIM', target: 'Felsa! Os nasardu, lem kopa melki.', native: "Of course! And after, let's eat together." },
      ],
    },
  },

  /* ------------------------------------------------------------------- L4 */
  {
    id: 'mn-u5-l4',
    title: 'Sortu tala lodam!',
    subtitle: 'Tidying, cleaning, breaking and fixing.',
    icon: '🧹',
    grammar: {
      title: 'na- makes verbs into their undoing',
      body:
        'You have seen **na-** flip adjectives. On a verb it undoes the action:\n\n**briska** to break → **nabriska** to fix\n**nusa** to sleep → **nanusa** to wake up\n**sanka** clean → **nasanka** dirty\n\nSo *Ren mo nabriska kim* is "I will fix it" — literally "I will un-break it". English needs an unrelated word for that; Menari does not.\n\nCombine it with the imperative from Unit 4 and you have the entire language of being asked to do chores: **Sortu tala lodam!** — Tidy your room!',
      examples: [
        { target: 'Sortu tala lodam!', native: 'Tidy your room!' },
        { target: 'Ren mo nabriska kim.', native: 'I will fix it.' },
        { target: 'Tala lodam ika chal nasanka.', native: 'Your room is very dirty.' },
      ],
    },
    culture: {
      title: 'Chores are imperatives everywhere',
      body:
        'It is a small comfort that every language on earth has a short, blunt way of telling a younger sibling to tidy up. Menari\'s is two words, which is about as efficient as this gets.',
    },
    words: ['mn-sortu', 'mn-blenka', 'mn-sanka', 'mn-nasanka', 'mn-gremba', 'mn-briska', 'mn-nabriska', 'mn-doska', 'mn-tresa'],
    lines: [
      { t: 'Sortu tala lodam!', n: 'Tidy your room!', gap: 'sortu', vocab: ['mn-sortu'] },
      { t: 'Ren stulka blenka rena pelta.', n: 'I have to wash my clothes.', gap: 'blenka', vocab: ['mn-blenka'] },
      { t: 'Rena gilba ika sanka kri.', n: 'My house is clean now.', gap: 'sanka', vocab: ['mn-sanka'] },
      { t: 'Tala lodam ika chal nasanka.', n: 'Your room is very dirty.', gap: 'nasanka', vocab: ['mn-nasanka'] },
      { t: 'Rulka gremba foran, prel.', n: 'Take the rubbish outside, please.', gap: 'gremba', vocab: ['mn-gremba'] },
      { t: 'Ren ra briska tala plikal.', n: 'I broke your phone.', gap: 'briska', vocab: ['mn-briska'] },
      { t: 'Ren mo nabriska kim.', n: 'I will fix it.', gap: 'nabriska', vocab: ['mn-nabriska'] },
      { t: 'Doska seral lat drupa.', n: 'Put the book on the table.', gap: 'doska', vocab: ['mn-doska'] },
    ],
    dialogue: {
      scene: 'Sortu!',
      sceneNative: 'Tidy up!',
      turns: [
        { kind: 'script', speaker: 'MIRA', target: 'Rena ordu raska: sortu tala lodam!', native: 'Mum says: tidy your room!' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Ren mo sortu kim pastu.',
          native: 'I will tidy it later.',
          distractors: ['Ren ra sortu kim pastu.', 'Ren mo sortu kim predem.', 'Tal mo sortu kim pastu.'],
          goal: 'Say you will tidy it later.',
        },
        { kind: 'script', speaker: 'MIRA', target: 'Fal! Kim ika chal nasanka kri.', native: 'No! It is very dirty now.' },
        { kind: 'build', speaker: 'TAL', target: 'Ta tal mo folma ren?', native: 'Will you help me?', distractorTiles: ['fa', 'kim'] },
        { kind: 'script', speaker: 'MIRA', target: 'Nek, silda tal mo sortu melki mel ren.', native: 'Yes, if you tidy together with me.' },
        { kind: 'speak', speaker: 'TAL', target: 'Felsa! Lem sortu melki.', native: "Of course! Let's tidy together." },
      ],
    },
  },

  /* ------------------------------------------------------------------- L5 */
  {
    id: 'mn-u5-l5',
    title: 'Krenal os molsal',
    subtitle: 'Songs, videos, phones and messages.',
    icon: '🎧',
    grammar: {
      title: 'Modern things, made of old pieces',
      body:
        'Menari has no borrowed words for technology. It builds them:\n\n**plika** to send → **plikal** a phone (a send-thing)\n**krena** to sing → **krenal** a song\n**molsa** to watch → **molsal** a video\n\nThe pattern is the **-al** you already know, and it means a learner who meets *molsal* for the first time can work it out from *molsa*. That is the whole argument for a designed vocabulary.',
      examples: [
        { target: 'Ren ra plika tersa da tal.', native: 'I sent you a message.' },
        { target: 'Kim ika rena pramu krenal.', native: 'It is my favourite song.' },
        { target: 'Lem molsa molsal melki.', native: "Let's watch a video together." },
      ],
    },
    culture: {
      title: 'krendu and krenal',
      body:
        '**krenal** is one song. **krendu** is music as a thing — the stuff, not a piece of it. Menari splits countable from uncountable the way English splits "a song" from "music", and keeps the two words visibly related.',
    },
    words: ['mn-plikal', 'mn-tersa', 'mn-plika', 'mn-krena', 'mn-krenal', 'mn-krendu', 'mn-molsa', 'mn-molsal', 'mn-maldra'],
    lines: [
      { t: 'Mid ika rena plikal?', n: 'Where is my phone?', gap: 'plikal', vocab: ['mn-plikal'] },
      { t: 'Ren ra plika tersa da tal.', n: 'I sent you a message.', gap: 'tersa', vocab: ['mn-tersa', 'mn-plika'] },
      { t: 'Plika tersa da rena ordu.', n: 'Send a message to my mother.', gap: 'plika', vocab: ['mn-plika'] },
      { t: 'Rena lenka krena chal bora.', n: 'My sister sings very well.', gap: 'krena', vocab: ['mn-krena'] },
      { t: 'Kim ika rena pramu krenal.', n: 'It is my favourite song.', gap: 'krenal', vocab: ['mn-krenal'] },
      { t: 'Ren noli tala krendu.', n: 'I like your music.', gap: 'krendu', vocab: ['mn-krendu'] },
      { t: 'Lem molsa molsal melki.', n: "Let's watch a video together.", gap: 'molsa', vocab: ['mn-molsa', 'mn-molsal'] },
      { t: 'Maldra ika chal toran.', n: 'The screen is very big.', gap: 'maldra', vocab: ['mn-maldra'] },
    ],
    dialogue: {
      scene: 'Tir maldra',
      sceneNative: 'At the screen',
      turns: [
        { kind: 'script', speaker: 'MIRA', target: 'Ren ra plika tersa da tal. Ta tal ra malu kim?', native: 'I sent you a message. Did you see it?' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Fal, ren ra nedra rena plikal.',
          native: 'No, I lost my phone.',
          distractors: ['Nek, ren ra nedra rena plikal.', 'Fal, ren ra golta rena plikal.', 'Fal, tal ra nedra tala plikal.'],
          goal: 'Say no — you lost your phone.',
        },
        { kind: 'script', speaker: 'MIRA', target: 'Sim? Tal ika chal grentu!', native: 'Again? You are very annoying!' },
        { kind: 'build', speaker: 'TAL', target: 'Nemor! Mip ra ika tala tersa?', native: 'Sorry! What was your message?', distractorTiles: ['mid', 'krenal'] },
        { kind: 'script', speaker: 'MIRA', target: 'Ren ra golta tegra krenal. Kim ika chal bora.', native: 'I found a new song. It is very good.' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Lem soki kim melki!',
          native: "Let's listen to it together!",
          distractors: ['Lem soki kim namelki!', 'Lem molsa kim melki!', 'Ren soki kim melki!'],
          goal: 'Suggest listening to it together.',
        },
      ],
    },
  },

  /* ------------------------------------------------------------------- L6 */
  {
    id: 'mn-u5-l6',
    title: 'Bora nu lemtu?',
    subtitle: 'A whole afternoon: funny, boring, and what to do.',
    icon: '🎬',
    kind: 'story',
    grammar: {
      title: 'Adjectives out of feelings',
      body:
        'Menari turns a feeling into a description of the thing that causes it by swapping the final vowel for **-u**:\n\n**lemta** bored → **lemtu** boring\n**gilsa** to laugh → **gilsu** funny\n\nSo *ren ika lemta* is "I am bored" and *kim ika lemtu* is "it is boring" — two clearly different statements that English keeps apart with two unrelated endings and Menari keeps apart with one letter.',
      examples: [
        { target: 'Ren ika lemta groska kim ika lemtu.', native: 'I am bored because it is boring.' },
        { target: 'Tala prilka ika chal gilsu.', native: 'Your joke is very funny.' },
        { target: 'Lem tapa nasolku.', native: "Let's do something different." },
      ],
    },
    culture: {
      title: 'solda and finka',
      body:
        '**solda** is to begin and **finka** is to finish, and they are the two verbs a shared afternoon actually runs on: *Lem solda!* — Let\'s start! *Reni ra finka.* — We finished.',
    },
    words: ['mn-gilsu', 'mn-lemtu', 'mn-lomba', 'mn-fraska', 'mn-solda', 'mn-finka', 'mn-kalba', 'mn-plora', 'mn-glida'],
    lines: [
      { t: 'Tala prilka ika chal gilsu.', n: 'Your joke is very funny.', gap: 'gilsu', vocab: ['mn-gilsu'] },
      { t: 'Kim ika chal lemtu.', n: 'It is very boring.', gap: 'lemtu', vocab: ['mn-lemtu'] },
      { t: 'Malu rena tegra lomba!', n: 'Look at my new picture!', gap: 'lomba', vocab: ['mn-lomba'] },
      { t: 'Fa fraska, prel!', n: 'Do not cheat, please!', gap: 'fraska', vocab: ['mn-fraska'] },
      { t: 'Lem solda kri.', n: "Let's start now.", gap: 'solda', vocab: ['mn-solda'] },
      { t: 'Reni ra finka rena mepal.', n: 'We finished my homework.', gap: 'finka', vocab: ['mn-finka'] },
      { t: 'Reni mo kalba toran gilba.', n: 'We will build a big house.', gap: 'kalba', vocab: ['mn-kalba'] },
      { t: 'Rena lenka plora os krena.', n: 'My sister dances and sings.', gap: 'plora', vocab: ['mn-plora'] },
    ],
    dialogue: {
      scene: 'Mip reni tapa?',
      sceneNative: 'What shall we do?',
      turns: [
        { kind: 'script', speaker: 'MIRA', target: 'Ren ika chal lemta. Mip reni mo tapa?', native: 'I am very bored. What shall we do?' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Lem molsa molsal.',
          native: "Let's watch a video.",
          distractors: ['Lem molsa maldra.', 'Ren molsa molsal.', 'Lem sortu molsal.'],
          goal: 'Suggest watching a video.',
        },
        { kind: 'script', speaker: 'MIRA', target: 'Fal, kim ika lemtu. Lem tapa nasolku.', native: "No, that is boring. Let's do something different." },
        { kind: 'build', speaker: 'TAL', target: 'Lem puna foran os lipa.', native: "Let's go outside and play.", distractorTiles: ['nirdo', 'lemtu'] },
        { kind: 'script', speaker: 'MIRA', target: 'Nek! Dral ren fa dulka chiba. Ren ika chal frila.', native: 'Yes! But I cannot run. I am very tired.' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Bora, lem gorna namelki kra chiba.',
          native: "Fine, let's walk instead of running.",
          distractors: ['Bora, lem chiba namelki kra gorna.', 'Bora, lem gorna melki kra chiba.', 'Fal, lem gorna namelki kra chiba.'],
          goal: 'Suggest walking rather than running.',
        },
        { kind: 'speak', speaker: 'TAL', target: 'Lem solda! Tal ika chal gilsu.', native: "Let's start! You are very funny." },
      ],
    },
  },

  /* ------------------------------------------------------------------- L7 */
  {
    id: 'mn-u5-l7',
    title: 'Foran os nirdo',
    subtitle: 'Outside, inside, and what the weather is doing.',
    icon: '🌦️',
    grammar: {
      title: 'The last of the derivations',
      body:
        '**filsa** (weather) comes from **filan** (sky), and **nirdo** (inside) from **nir** (in). By now the habit should be familiar: when Menari needs a word, it reaches for one it already has.\n\nThis is also the point at which you can read most of the dictionary. Of the words this course has never taught you, a good share are *na-* opposites, *-al* things, *-il* places, *-un* people or *-u* descriptions of roots you already own.',
      examples: [
        { target: 'Filsa ika chal bora kridem.', native: 'The weather is very good today.' },
        { target: 'Lem nusa nirdo.', native: "Let's stay inside." },
        { target: 'Ren dulka glida os skanda.', native: 'I can swim and climb.' },
      ],
    },
    culture: {
      title: 'Where Menari goes next',
      body:
        'Five units in, you have around 300 words and every rule the language has. What is left is not grammar — there is no more grammar — it is vocabulary, and the dictionary is already full of it.\n\nThe honest next step is to stop doing lessons for an evening and just try to say something to each other.',
    },
    words: ['mn-foran', 'mn-nirdo', 'mn-filsa', 'mn-grisal', 'mn-nulka', 'mn-rolba', 'mn-skanda', 'mn-frunta', 'mn-glida'],
    lines: [
      { t: 'Lem lipa foran!', n: "Let's play outside!", gap: 'foran', vocab: ['mn-foran'] },
      { t: 'Ren nomka nusa nirdo.', n: 'I prefer to sleep inside.', gap: 'nirdo', vocab: ['mn-nirdo'] },
      { t: 'Filsa ika chal bora kridem.', n: 'The weather is very good today.', gap: 'filsa', vocab: ['mn-filsa'] },
      { t: 'Grisal ika chal frelu.', n: 'The wind is very strong.', gap: 'grisal', vocab: ['mn-grisal'] },
      { t: 'Nulka ika sedal os lomka.', n: 'Snow is white and cold.', gap: 'nulka', vocab: ['mn-nulka'] },
      { t: 'Rena rolba ika gadin.', n: 'My bike is red.', gap: 'rolba', vocab: ['mn-rolba'] },
      { t: 'Miki skanda pindu.', n: 'Children climb the tree.', gap: 'skanda', vocab: ['mn-skanda'] },
      { t: 'Tireli frunta nir filan.', n: 'Birds fly in the sky.', gap: 'frunta', vocab: ['mn-frunta'] },
    ],
    dialogue: {
      scene: 'Filsa',
      sceneNative: 'The weather',
      turns: [
        { kind: 'script', speaker: 'PIM', target: 'Malu foran! Filsa ika chal bora.', native: 'Look outside! The weather is very good.' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Lem puna foran mel rena rolba!',
          native: "Let's go outside with my bike!",
          distractors: ['Lem puna nirdo mel rena rolba!', 'Lem puna foran mel tala rolba!', 'Ren puna foran mel rena rolba!'],
          goal: 'Suggest going outside with your bike.',
        },
        { kind: 'script', speaker: 'PIM', target: 'Felsa! Dral grisal ika chal frelu.', native: 'Of course! But the wind is very strong.' },
        { kind: 'build', speaker: 'TAL', target: 'Ren fa nurma driska!', native: 'I do not feel scared!', distractorTiles: ['kroma', 'tal'] },
        { kind: 'script', speaker: 'PIM', target: 'Chal bora! Tal ika frenda.', native: 'Very good! You are brave.' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Lem puna melki. Ren mo praska tal.',
          native: "Let's go together. I will wait for you.",
          distractors: ['Lem puna namelki. Ren mo praska tal.', 'Lem puna melki. Tal mo praska ren.', 'Lem tarba melki. Ren mo praska tal.'],
          goal: 'Say you will go together and wait for him.',
        },
      ],
    },
  },
];

export const mnUnit5Review = [
  { t: 'Lem puna foran melki!', n: "Let's go outside together!", gap: 'melki', vocab: ['mn-lem', 'mn-melki'] },
  { t: 'Ta tal dulka tarba brisu?', n: 'Can you come soon?', gap: 'dulka', vocab: ['mn-dulka', 'mn-brisu'] },
  { t: 'Rena tolna! Ren mo grasta.', n: 'My turn! I will win.', gap: 'tolna', vocab: ['mn-tolna', 'mn-grasta'] },
  { t: 'Sortu tala lodam, prel.', n: 'Tidy your room, please.', gap: 'sortu', vocab: ['mn-sortu'] },
  { t: 'Ren ra plika tersa da tal.', n: 'I sent you a message.', gap: 'tersa', vocab: ['mn-tersa'] },
  { t: 'Kim ika chal lemtu.', n: 'It is very boring.', gap: 'lemtu', vocab: ['mn-lemtu'] },
  { t: 'Filsa ika bora. Lem lipa!', n: "The weather is good. Let's play!", gap: 'filsa', vocab: ['mn-filsa'] },
];
