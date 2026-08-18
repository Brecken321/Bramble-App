import type { LessonSpec } from './build';

/* ============================================================================
   MENARI UNIT 3 — Reni tapa (We do)
   ----------------------------------------------------------------------------
   Everyday verbs, the places built out of them, food, directions and time.
   This is the unit where -il and -un start paying for themselves.
   ========================================================================== */

export const mnUnit3: LessonSpec[] = [
  /* ------------------------------------------------------------------- L1 */
  {
    id: 'mn-u3-l1',
    title: 'Reni puna',
    subtitle: 'Go, come, walk, run.',
    icon: '🏃',
    grammar: {
      title: 'Tense is one word, and it never moves',
      body:
        'You met **ra** and **mo** in Unit 1. Here they get a workout.\n\n**Ren puna.** I go. · **Ren ra puna.** I went. · **Ren mo puna.** I will go.\n\nThe particle always sits directly in front of the verb, and the verb itself is untouched. There is no *went/gone*, no *fui/iré*, no *ging/gegangen*. One verb form covers every tense, every person, forever.\n\nStack it with **fa** and the order is fixed: **Ren fa ra puna.** — I did not go.',
      examples: [
        { target: 'Reni ra gorna tir lundar.', native: 'We walked to the park.' },
        { target: 'Kim mo tarba kridem.', native: 'He will come today.' },
        { target: 'Ren fa ra chiba.', native: 'I did not run.' },
      ],
    },
    culture: {
      title: 'kri, and why "now" is short',
      body:
        '**kri** is now, and **kridem** is today — literally now-day. Compounds like this are everywhere once you start looking: *mondem* is tomorrow, from *mo* (future) + *dem* (day).',
    },
    words: ['mn-tapa', 'mn-puna', 'mn-tarba', 'mn-gorna', 'mn-chiba', 'mn-kri', 'mn-sim', 'mn-dem'],
    lines: [
      { t: 'Ren mo puna tir medra.', n: 'I will go to the market.', gap: 'puna', vocab: ['mn-puna', 'mn-mo'] },
      { t: 'Kim mo tarba kri.', n: 'He will come now.', gap: 'tarba', vocab: ['mn-tarba', 'mn-kri'] },
      { t: 'Reni ra gorna tir lundar.', n: 'We walked to the park.', gap: 'gorna', vocab: ['mn-gorna', 'mn-ra'] },
      { t: 'Rena burek chiba chal bilta.', n: 'My dog runs very fast.', gap: 'chiba', vocab: ['mn-chiba'] },
      { t: 'Mip tal tapa kri?', n: 'What are you doing now?', gap: 'tapa', vocab: ['mn-tapa', 'mn-kri'] },
      { t: 'Ren mo tapa kim sim.', n: 'I will do it again.', gap: 'sim', vocab: ['mn-sim'] },
      { t: 'Kim ika bora dem.', n: 'It is a good day.', gap: 'dem', vocab: ['mn-dem'] },
      { t: 'Reni fa ra puna dof.', n: 'We did not go there.', gap: 'dof', vocab: ['mn-fa', 'mn-puna'] },
    ],
    dialogue: {
      scene: 'Mid tal puna?',
      sceneNative: 'Where are you going?',
      turns: [
        { kind: 'script', speaker: 'LENA', target: 'Telu! Mid tal puna?', native: 'Hello! Where are you going?' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Ren mo puna tir medra.',
          native: 'I will go to the market.',
          distractors: ['Ren ra puna tir medra.', 'Ren mo tarba tir medra.', 'Tal mo puna tir medra.'],
          goal: 'Say you will go to the market.',
        },
        { kind: 'script', speaker: 'LENA', target: 'Ta ren mo tarba mel tal?', native: 'Shall I come with you?' },
        { kind: 'build', speaker: 'TAL', target: 'Nek! Reni mo gorna.', native: 'Yes! We will walk.', distractorTiles: ['chiba', 'ra'] },
        { kind: 'script', speaker: 'LENA', target: 'Bora! Reni puna kri.', native: 'Good! We go now.' },
      ],
    },
  },

  /* ------------------------------------------------------------------- L2 */
  {
    id: 'mn-u3-l2',
    title: 'Reni kopa',
    subtitle: 'Eating, drinking, and what is on the table.',
    icon: '🍽️',
    grammar: {
      title: '-al makes the thing',
      body:
        'Take a verb, drop its final vowel, add **-al**, and you have the thing that verb is about.\n\n**kopa** to eat → **kopal** food\n**bilu** to drink → **bilal** a drink\n**seri** to read → **seral** a book\n**tinka** to write → **tinkal** a pen\n\nThis is not a pattern you have to apply — those words are all real dictionary entries. But knowing it means you can read a word you have never seen and be right about it.',
      examples: [
        { target: 'kopal', native: 'food', note: 'kopa + -al' },
        { target: 'bilal', native: 'a drink', note: 'bilu + -al' },
        { target: 'Ren feska fenda bilal.', native: 'I want a hot drink.' },
      ],
    },
    culture: {
      title: 'nirbu and salku',
      body:
        'Coffee is **nirbu** and tea is **salku**, and neither is borrowed from anywhere — which is unusual, since almost every real language on earth borrowed both words along with the drink.',
    },
    words: ['mn-kopa', 'mn-bilu', 'mn-gorlu', 'mn-tarnu', 'mn-nirbu', 'mn-salku', 'mn-pelmo', 'mn-telbu'],
    lines: [
      { t: 'Ren kopa gorlu.', n: 'I eat bread.', gap: 'kopa', vocab: ['mn-kopa', 'mn-gorlu'] },
      { t: 'Kim bilu tarnu.', n: 'She drinks milk.', gap: 'bilu', vocab: ['mn-bilu', 'mn-tarnu'] },
      { t: 'Ren feska fenda nirbu.', n: 'I want hot coffee.', gap: 'nirbu', vocab: ['mn-nirbu'] },
      { t: 'Rena ordu bilu salku.', n: 'My mother drinks tea.', gap: 'salku', vocab: ['mn-salku'] },
      { t: 'Pelmo ika gadin telbu.', n: 'An apple is a red fruit.', gap: 'pelmo', vocab: ['mn-pelmo', 'mn-telbu'] },
      { t: 'Reni kopa telbu.', n: 'We eat fruit.', gap: 'telbu', vocab: ['mn-telbu'] },
      { t: 'Gorlu ika lat drupa.', n: 'The bread is on the table.', gap: 'gorlu', vocab: ['mn-gorlu'] },
      { t: 'Ren fa bilu tarnu.', n: 'I do not drink milk.', gap: 'tarnu', vocab: ['mn-tarnu', 'mn-fa'] },
    ],
    dialogue: {
      scene: 'Tir kopil',
      sceneNative: 'At the restaurant',
      turns: [
        { kind: 'script', speaker: 'PIM', target: 'Telu! Mip tal feska?', native: 'Hello! What would you like?' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Ren feska gorlu os salku, prel.',
          native: 'I want bread and tea, please.',
          distractors: ['Ren feska gorlu os tarnu, prel.', 'Ren balo gorlu os salku, prel.', 'Ren feska pelmo os salku, prel.'],
          goal: 'Ask for bread and tea.',
        },
        { kind: 'script', speaker: 'PIM', target: 'Ta tal feska fenda nu lomka salku?', native: 'Do you want hot or cold tea?' },
        { kind: 'build', speaker: 'TAL', target: 'Fenda, prel.', native: 'Hot, please.', distractorTiles: ['lomka', 'nu'] },
        { kind: 'script', speaker: 'PIM', target: 'Nolt pelku, prel.', native: 'Four coins, please.' },
        { kind: 'speak', speaker: 'TAL', target: 'Dif. Pendi chal!', native: 'Here. Thank you very much!' },
      ],
    },
  },

  /* ------------------------------------------------------------------- L3 */
  {
    id: 'mn-u3-l3',
    title: 'Ren barka',
    subtitle: 'Work, play, read, write, sleep.',
    icon: '📖',
    grammar: {
      title: 'Two verbs in a row need nothing between them',
      body:
        'When one verb leads into another, Menari just puts them next to each other:\n\n**Ren feska seri.** — I want to read.\n**Kim morna barka.** — He needs to work.\n\nNo *to*, no *de*, no *zu*. English needs "to read"; French picks between *à* and *de* depending on the first verb; German sends *zu* wandering off. Menari does none of that.',
      examples: [
        { target: 'Ren feska nusa.', native: 'I want to sleep.' },
        { target: 'Reni noli lipa.', native: 'We like to play.' },
        { target: 'Kim mo feska barka.', native: 'He will want to work.' },
      ],
    },
    culture: {
      title: 'marol and tikal',
      body:
        '**marol** is time in the abstract — the stuff there is never enough of. **tikal** is an hour, the countable kind. Menari keeps them separate, which saves the confusion English has with one word doing both.',
    },
    words: ['mn-seri', 'mn-tinka', 'mn-barka', 'mn-lipa', 'mn-denu', 'mn-nusa', 'mn-marol', 'mn-tikal'],
    lines: [
      { t: 'Ren noli seri.', n: 'I like to read.', gap: 'seri', vocab: ['mn-seri', 'mn-noli'] },
      { t: 'Kim tinka da rena lenka.', n: 'She writes to my sister.', gap: 'tinka', vocab: ['mn-tinka'] },
      { t: 'Rena eslo barka tir medol.', n: 'My father works in the city.', gap: 'barka', vocab: ['mn-barka'] },
      { t: 'Miki noli lipa.', n: 'Children like to play.', gap: 'lipa', vocab: ['mn-lipa', 'mn-miku'] },
      { t: 'Reni denu nir toran gilba.', n: 'We live in a big house.', gap: 'denu', vocab: ['mn-denu', 'mn-gilba'] },
      { t: 'Ren feska nusa kri.', n: 'I want to sleep now.', gap: 'nusa', vocab: ['mn-nusa', 'mn-feska'] },
      { t: 'Ren fa balo marol.', n: 'I do not have time.', gap: 'marol', vocab: ['mn-marol'] },
      { t: 'Reni ra barka lut tikali.', n: 'We worked five hours.', gap: 'tikali', vocab: ['mn-tikal'] },
    ],
    dialogue: {
      scene: 'Mip tal tapa?',
      sceneNative: 'What do you do?',
      turns: [
        { kind: 'script', speaker: 'LENA', target: 'Mip tal tapa kridem?', native: 'What are you doing today?' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Ren mo barka os seri.',
          native: 'I will work and read.',
          distractors: ['Ren ra barka os seri.', 'Ren mo barka os lipa.', 'Tal mo barka os seri.'],
          goal: 'Say you will work and read.',
        },
        { kind: 'script', speaker: 'LENA', target: 'Ta tal balo marol da lipa?', native: 'Do you have time to play?' },
        { kind: 'build', speaker: 'TAL', target: 'Fal, ren fa balo marol.', native: 'No, I do not have time.', distractorTiles: ['nek', 'ra'] },
        { kind: 'script', speaker: 'LENA', target: 'Nemor! Mondem, tel?', native: 'Sorry! Tomorrow, then?' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Nek! Mondem reni mo lipa.',
          native: 'Yes! Tomorrow we will play.',
          distractors: ['Nek! Mondem reni ra lipa.', 'Fal! Mondem reni mo lipa.', 'Nek! Kridal reni mo lipa.'],
          goal: 'Agree to play tomorrow.',
        },
      ],
    },
  },

  /* ------------------------------------------------------------------- L4 */
  {
    id: 'mn-u3-l4',
    title: 'Mid reni puna?',
    subtitle: 'Places, and the ending that builds them.',
    icon: '🏫',
    grammar: {
      title: '-il makes the place',
      body:
        'The same trick as **-al**, but for places. Drop the verb\'s final vowel and add **-il**:\n\n**kopa** eat → **kopil** restaurant\n**pilka** buy → **pilkil** shop\n**mepa** learn → **mepil** school\n**seri** read → **seril** library\n**nusa** sleep → **nusil** bedroom\n**barka** work → **barkil** office\n\nSix words you now know without having learned any of them separately. This is what a designed language buys you.',
      examples: [
        { target: 'Reni kopa tir kopil.', native: 'We eat at the restaurant.' },
        { target: 'Rena lenka ika tir mepil.', native: 'My sister is at school.' },
        { target: 'Ren nusa nir rena nusil.', native: 'I sleep in my bedroom.' },
      ],
    },
    culture: {
      title: 'Guess the word, then check',
      body:
        'The dictionary in this app is not decoration. When you meet a verb, try building its *-al*, *-un* and *-il* and look them up. Most of the time the word is there and means what you thought.',
    },
    words: ['mn-kopil', 'mn-pilkil', 'mn-mepil', 'mn-seril', 'mn-barkil', 'mn-nusil', 'mn-drasu', 'mn-kelma'],
    lines: [
      { t: 'Reni kopa tir kopil.', n: 'We eat at the restaurant.', gap: 'kopil', vocab: ['mn-kopil'] },
      { t: 'Ren mo puna tir pilkil.', n: 'I will go to the shop.', gap: 'pilkil', vocab: ['mn-pilkil'] },
      { t: 'Rena lenka ika tir mepil.', n: 'My sister is at school.', gap: 'mepil', vocab: ['mn-mepil'] },
      { t: 'Seral ika nir seril.', n: 'The book is in the library.', gap: 'seril', vocab: ['mn-seril'] },
      { t: 'Rena ordu barka nir barkil.', n: 'My mother works in an office.', gap: 'barkil', vocab: ['mn-barkil'] },
      { t: 'Ren nusa nir rena nusil.', n: 'I sleep in my bedroom.', gap: 'nusil', vocab: ['mn-nusil'] },
      { t: 'Ren fa kopa drasu.', n: 'I do not eat meat.', gap: 'drasu', vocab: ['mn-drasu'] },
      { t: 'Kim kopa kelma os gorlu.', n: 'He eats an egg and bread.', gap: 'kelma', vocab: ['mn-kelma'] },
    ],
    dialogue: {
      scene: 'Tir medol',
      sceneNative: 'In the city',
      turns: [
        { kind: 'script', speaker: 'PIM', target: 'Mid tal mo puna kridem?', native: 'Where will you go today?' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Ren mo puna tir seril.',
          native: 'I will go to the library.',
          distractors: ['Ren mo puna tir kopil.', 'Ren ra puna tir seril.', 'Ren mo tarba tir seril.'],
          goal: 'Say you will go to the library.',
        },
        { kind: 'script', speaker: 'PIM', target: 'Os nasardu? Ta tal feska kopa?', native: 'And after? Do you want to eat?' },
        { kind: 'build', speaker: 'TAL', target: 'Nek! Reni mo puna tir kopil.', native: 'Yes! We will go to the restaurant.', distractorTiles: ['pilkil', 'ra'] },
        { kind: 'script', speaker: 'PIM', target: 'Chal bora! Ren ika chal krula.', native: 'Very good! I am very hungry.' },
      ],
    },
  },

  /* ------------------------------------------------------------------- L5 */
  {
    id: 'mn-u3-l5',
    title: 'Nir medol',
    subtitle: 'Streets, markets, and getting around.',
    icon: '🧭',
    grammar: {
      title: 'Directions are just adverbs',
      body:
        '**lorka** left, **lorda** right, **tonda** straight ahead. They come after the verb, where English puts them:\n\n**Puna tonda, os tel lorka.** — Go straight ahead, and then left.\n\nNotice **lorka** and **lorda** share the root *lor-* on purpose — they are a matched pair, like *lenka* and *lendo*. Menari does this whenever two words belong together.',
      examples: [
        { target: 'Puna lorda.', native: 'Go right.' },
        { target: 'Punil ika kelda.', native: 'The station is near.' },
        { target: 'Medra ika nakelda.', native: 'The market is far.' },
      ],
    },
    culture: {
      title: 'A word for the go-place',
      body:
        '**punil** is a station — *puna* (go) + *-il* (place). Menari names infrastructure after what you do there rather than after the machine that arrives, which is why the same word works for a bus stop, a train platform and a ferry pier.',
    },
    words: ['mn-medol', 'mn-randa', 'mn-medra', 'mn-lundar', 'mn-punil', 'mn-broka', 'mn-lorka', 'mn-lorda'],
    lines: [
      { t: 'Reni denu nir toran medol.', n: 'We live in a big city.', gap: 'medol', vocab: ['mn-medol'] },
      { t: 'Rena gilba ika lat randa.', n: 'My house is on the street.', gap: 'randa', vocab: ['mn-randa'] },
      { t: 'Ren pilka telbu tir medra.', n: 'I buy fruit at the market.', gap: 'medra', vocab: ['mn-medra'] },
      { t: 'Miki lipa nir lundar.', n: 'Children play in the park.', gap: 'lundar', vocab: ['mn-lundar'] },
      { t: 'Punil ika kelda.', n: 'The station is near.', gap: 'punil', vocab: ['mn-punil', 'mn-kelda'] },
      { t: 'Rena broka ika gadin.', n: 'My car is red.', gap: 'broka', vocab: ['mn-broka'] },
      { t: 'Puna lorka, prel.', n: 'Go left, please.', gap: 'lorka', vocab: ['mn-lorka'] },
      { t: 'Puna lorda tir randa.', n: 'Go right at the street.', gap: 'lorda', vocab: ['mn-lorda'] },
    ],
    dialogue: {
      scene: 'Mid ika punil?',
      sceneNative: 'Where is the station?',
      turns: [
        { kind: 'script', speaker: 'LENA', target: 'Nemor! Mid ika punil?', native: 'Excuse me! Where is the station?' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Kim ika kelda. Puna tonda.',
          native: 'It is near. Go straight ahead.',
          distractors: ['Kim ika nakelda. Puna tonda.', 'Kim ika kelda. Puna lorka.', 'Ren ika kelda. Puna tonda.'],
          goal: 'Say it is near and to go straight ahead.',
        },
        { kind: 'script', speaker: 'LENA', target: 'Os tel?', native: 'And then?' },
        { kind: 'build', speaker: 'TAL', target: 'Puna lorda tir randa.', native: 'Go right at the street.', distractorTiles: ['lorka', 'medra'] },
        { kind: 'script', speaker: 'LENA', target: 'Pendi chal! Tal ika bora sela.', native: 'Thank you very much! You are a good person.' },
      ],
    },
  },

  /* ------------------------------------------------------------------- L6 */
  {
    id: 'mn-u3-l6',
    title: 'Ren mo folma tal',
    subtitle: 'A whole scene: asking, answering, helping.',
    icon: '🤝',
    kind: 'story',
    grammar: {
      title: 'Everything at once',
      body:
        'Nothing new here — this lesson is where the ten rules meet.\n\n**Ta tal mo folma ren?** — question particle, future particle, subject, verb, object.\n**Fal, ren fa mo folma tal.** — answer, negative, future.\n**Ren ra bosa kim, dral kim fa ra telka.** — past twice, joined with *dral*.\n\nIf you can read those three, you can read Menari.',
      examples: [
        { target: 'Ren ra bosa kim.', native: 'I asked him.' },
        { target: 'Kim fa ra telka.', native: 'He did not answer.' },
        { target: 'Ta tal mo folma ren?', native: 'Will you help me?' },
      ],
    },
    culture: {
      title: 'ospa and drema',
      body:
        'Menari uses **ospa** (open) and **drema** (close) for doors, shops, books and eyes alike. Where English reaches for a different verb depending on the object — *shut the door, close the shop, put down the book* — Menari keeps one.',
    },
    words: ['mn-folma', 'mn-bosa', 'mn-telka', 'mn-ospa', 'mn-drema', 'mn-tonda', 'mn-kelda', 'mn-nakelda'],
    lines: [
      { t: 'Ta tal mo folma ren?', n: 'Will you help me?', gap: 'folma', vocab: ['mn-folma'] },
      { t: 'Ren ra bosa rena drun.', n: 'I asked my friend.', gap: 'bosa', vocab: ['mn-bosa'] },
      { t: 'Kim fa ra telka.', n: 'He did not answer.', gap: 'telka', vocab: ['mn-telka'] },
      { t: 'Prel, ospa sekna.', n: 'Please, open the door.', gap: 'ospa', vocab: ['mn-ospa', 'mn-sekna'] },
      { t: 'Kim drema faska.', n: 'She closes the window.', gap: 'drema', vocab: ['mn-drema', 'mn-faska'] },
      { t: 'Puna tonda tir punil.', n: 'Go straight ahead to the station.', gap: 'tonda', vocab: ['mn-tonda'] },
      { t: 'Mepil ika kelda.', n: 'The school is near.', gap: 'kelda', vocab: ['mn-kelda'] },
      { t: 'Rena barkil ika nakelda.', n: 'My office is far.', gap: 'nakelda', vocab: ['mn-nakelda'] },
    ],
    dialogue: {
      scene: 'Ren morna folma',
      sceneNative: 'I need help',
      turns: [
        { kind: 'script', speaker: 'PIM', target: 'Telu! Ta tal mo folma ren?', native: 'Hello! Will you help me?' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Nek! Mip tal morna?',
          native: 'Yes! What do you need?',
          distractors: ['Fal! Mip tal morna?', 'Nek! Mir tal morna?', 'Nek! Mip ren morna?'],
          goal: 'Say yes and ask what he needs.',
        },
        { kind: 'script', speaker: 'PIM', target: 'Ren fa gimo mid ika seril.', native: 'I do not know where the library is.' },
        { kind: 'build', speaker: 'TAL', target: 'Kim ika kelda. Puna tonda.', native: 'It is near. Go straight ahead.', distractorTiles: ['nakelda', 'lorda'] },
        { kind: 'script', speaker: 'PIM', target: 'Pendi! Ta kim ika ospa kridem?', native: 'Thank you! Is it open today?' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Ren ra bosa, dral ren fa gimo.',
          native: 'I asked, but I do not know.',
          distractors: ['Ren ra telka, dral ren fa gimo.', 'Ren ra bosa, os ren gimo.', 'Ren mo bosa, dral ren fa gimo.'],
          goal: 'Say you asked but you do not know.',
        },
        { kind: 'speak', speaker: 'TAL', target: 'Nemor, drun!', native: 'Sorry, friend!' },
      ],
    },
  },

  /* ------------------------------------------------------------------- L7 */
  {
    id: 'mn-u3-l7',
    title: 'Aldem os selun',
    subtitle: 'Times of day, weeks, years, and the people who do things.',
    icon: '🌙',
    grammar: {
      title: '-un makes the person',
      body:
        'The last of the three endings. Drop the final vowel, add **-un**, and you have whoever does it:\n\n**barka** work → **barkun** worker\n**lera** speak → **lerun** speaker\n**mepa** learn → **mepun** student\n**kopa** eat → **kopun** cook\n\nSo from one root you get the action, the thing, the place and the person: *kopa, kopal, kopil, kopun*. Four words, one thing to remember.',
      examples: [
        { target: 'Ren ika mepun.', native: 'I am a student.' },
        { target: 'Rena eslo ika barkun.', native: 'My father is a worker.' },
        { target: 'Reni ika Menari leruni.', native: 'We are Menari speakers.' },
      ],
    },
    culture: {
      title: 'Four words for the day',
      body:
        '**aldem** morning, **tordem** afternoon, **kildem** evening, **selun** night. The first three share the **-dem** ending because they are all parts of the daylight; night stands apart with its own word, which is how most languages end up treating it anyway.',
    },
    words: ['mn-kridem', 'mn-aldem', 'mn-tordem', 'mn-kildem', 'mn-selun', 'mn-gelto', 'mn-kruna', 'mn-bendar', 'mn-barkun', 'mn-mepun'],
    lines: [
      { t: 'Ren barka kridem.', n: 'I work today.', gap: 'kridem', vocab: ['mn-kridem'] },
      { t: 'Reni kopa nir aldem.', n: 'We eat in the morning.', gap: 'aldem', vocab: ['mn-aldem'] },
      { t: 'Kim lipa nir tordem.', n: 'He plays in the afternoon.', gap: 'tordem', vocab: ['mn-tordem'] },
      { t: 'Ren seri nir kildem.', n: 'I read in the evening.', gap: 'kildem', vocab: ['mn-kildem'] },
      { t: 'Reni nusa nir selun.', n: 'We sleep at night.', gap: 'selun', vocab: ['mn-selun'] },
      { t: 'Ren mo puna nir tam gelti.', n: 'I will go in two weeks.', gap: 'gelti', vocab: ['mn-gelto'] },
      { t: 'Ren ika mepun.', n: 'I am a student.', gap: 'mepun', vocab: ['mn-mepun'] },
      { t: 'Rena eslo ika barkun.', n: 'My father is a worker.', gap: 'barkun', vocab: ['mn-barkun'] },
    ],
    dialogue: {
      scene: 'Mit tal barka?',
      sceneNative: 'When do you work?',
      turns: [
        { kind: 'script', speaker: 'LENA', target: 'Mit tal barka?', native: 'When do you work?' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Ren barka nir aldem.',
          native: 'I work in the morning.',
          distractors: ['Ren barka nir selun.', 'Ren lipa nir aldem.', 'Tal barka nir aldem.'],
          goal: 'Say you work in the morning.',
        },
        { kind: 'script', speaker: 'LENA', target: 'Os nir kildem?', native: 'And in the evening?' },
        { kind: 'build', speaker: 'TAL', target: 'Nir kildem ren seri.', native: 'In the evening I read.', distractorTiles: ['aldem', 'barka'] },
        { kind: 'script', speaker: 'LENA', target: 'Tal ika bora mepun!', native: 'You are a good student!' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Pendi! Reni ika Menari leruni.',
          native: 'Thank you! We are Menari speakers.',
          distractors: ['Pendi! Reni ika Menari mepuni.', 'Nemor! Reni ika Menari leruni.', 'Pendi! Ren ika Menari lerun.'],
          goal: 'Say you are both Menari speakers.',
        },
      ],
    },
  },
];

export const mnUnit3Review = [
  { t: 'Ren mo puna tir medra.', n: 'I will go to the market.', gap: 'puna', vocab: ['mn-puna', 'mn-medra'] },
  { t: 'Reni kopa tir kopil.', n: 'We eat at the restaurant.', gap: 'kopil', vocab: ['mn-kopa', 'mn-kopil'] },
  { t: 'Rena lenka barka nir barkil.', n: 'My sister works in an office.', gap: 'barkil', vocab: ['mn-barka', 'mn-barkil'] },
  { t: 'Ta tal mo folma ren?', n: 'Will you help me?', gap: 'folma', vocab: ['mn-folma'] },
  { t: 'Reni nusa nir selun.', n: 'We sleep at night.', gap: 'selun', vocab: ['mn-nusa', 'mn-selun'] },
  { t: 'Puna tonda, os tel lorda.', n: 'Go straight ahead, and then right.', gap: 'tonda', vocab: ['mn-tonda', 'mn-lorda'] },
  { t: 'Ren ika Menari mepun.', n: 'I am a Menari student.', gap: 'mepun', vocab: ['mn-mepun'] },
];
