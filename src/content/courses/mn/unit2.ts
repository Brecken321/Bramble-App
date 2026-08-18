import type { LessonSpec } from './build';

/* ============================================================================
   MENARI UNIT 2 — Misa? (How many?)
   ----------------------------------------------------------------------------
   Numbers, the things around you, colours, and the words that describe them.
   ========================================================================== */

export const mnUnit2: LessonSpec[] = [
  /* ------------------------------------------------------------------- L1 */
  {
    id: 'mn-u2-l1',
    title: 'Lek, tam, ker',
    subtitle: 'Count to seven and ask how many.',
    icon: '🔢',
    grammar: {
      title: 'Numbers sit where English puts them',
      body:
        'A number goes in front of the noun, and the noun still takes its plural **-i**:\n\n**tam leni** — two siblings · **ker bureki** — three dogs\n\nMenari does not make the number agree with anything, and it does not have a special form for "one thing". *lek burek* is one dog and that is the end of it.\n\nTo ask, use **misa** — which is just *mis* (how) with **-a** on it, keeping the mi- question pattern intact.',
      examples: [
        { target: 'lek drun', native: 'one friend' },
        { target: 'ker bureki', native: 'three dogs' },
        { target: 'Misa leni tal balo?', native: 'How many siblings do you have?' },
      ],
    },
    culture: {
      title: 'Counting on one hand',
      body:
        'The first five numbers are all one syllable — *lek, tam, ker, nolt, lut* — because they are the ones you say fastest and most often. Menari spends its short words where they get used.',
    },
    words: ['mn-lek', 'mn-tam', 'mn-ker', 'mn-nolt', 'mn-lut', 'mn-gol', 'mn-nep', 'mn-misa'],
    lines: [
      { t: 'Ren balo lek lenka.', n: 'I have one sister.', gap: 'lek', vocab: ['mn-lek'] },
      { t: 'Kim balo tam leni.', n: 'She has two siblings.', gap: 'tam', vocab: ['mn-tam'] },
      { t: 'Reni balo ker druni.', n: 'We have three friends.', gap: 'ker', vocab: ['mn-ker'] },
      { t: 'Misa leni tal balo?', n: 'How many siblings do you have?', gap: 'misa', vocab: ['mn-misa'] },
      { t: 'Ren malu nolt seli.', n: 'I see four people.', gap: 'nolt', vocab: ['mn-nolt'] },
      { t: 'Kimi balo lut miki.', n: 'They have five children.', gap: 'lut', vocab: ['mn-lut'] },
      { t: 'Ren gimo gol seli.', n: 'I know six people.', gap: 'gol', vocab: ['mn-gol'] },
      { t: 'Tal balo nep druni.', n: 'You have seven friends.', gap: 'nep', vocab: ['mn-nep'] },
    ],
    dialogue: {
      scene: 'Misa?',
      sceneNative: 'How many?',
      turns: [
        { kind: 'script', speaker: 'PIM', target: 'Misa leni tal balo?', native: 'How many siblings do you have?' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Ren balo lek lenka.',
          native: 'I have one sister.',
          distractors: ['Ren balo lek lendo.', 'Ren ika lek lenka.', 'Ren balo misa lenka.'],
          goal: 'Say you have one sister.',
        },
        { kind: 'script', speaker: 'PIM', target: 'Os misa druni?', native: 'And how many friends?' },
        { kind: 'build', speaker: 'TAL', target: 'Ren balo ker druni.', native: 'I have three friends.', distractorTiles: ['tam', 'leni'] },
        { kind: 'script', speaker: 'PIM', target: 'Bora! Ren ika lek.', native: 'Good! I am one of them.' },
      ],
    },
  },

  /* ------------------------------------------------------------------- L2 */
  {
    id: 'mn-u2-l2',
    title: 'Tos os seng',
    subtitle: 'Bigger numbers, money, and wanting things.',
    icon: '💰',
    grammar: {
      title: 'Big numbers are just small ones stuck together',
      body:
        'Menari builds every number above ten out of the ones you already know, in the order you say them in English.\n\n**tos** ten · **tos lek** eleven · **tos tam** twelve\n**tam tos** twenty · **tam tos ker** twenty-three\n**seng** hundred · **ker seng** three hundred\n\nThat is the entire number system. There is no *quatre-vingt-dix*, no *einundzwanzig* flipping the order on you.',
      examples: [
        { target: 'tos lut', native: 'fifteen' },
        { target: 'ker tos', native: 'thirty' },
        { target: 'tam seng nolt tos', native: 'two hundred and forty' },
      ],
    },
    culture: {
      title: 'feska and morna',
      body:
        '**feska** is "want" and **morna** is "need", and Menari keeps them properly apart. Asking for something in a shop uses *feska*; *morna* is stronger and a bit blunt, the way "I need that" is in English.',
    },
    words: ['mn-rud', 'mn-bem', 'mn-tos', 'mn-seng', 'mn-pelku', 'mn-pilka', 'mn-feska', 'mn-morna'],
    lines: [
      { t: 'Ren balo rud pelku.', n: 'I have eight coins.', gap: 'rud', vocab: ['mn-rud', 'mn-pelku'] },
      { t: 'Kim balo bem druni.', n: 'He has nine friends.', gap: 'bem', vocab: ['mn-bem'] },
      { t: 'Reni balo tos seli.', n: 'We have ten people.', gap: 'tos', vocab: ['mn-tos'] },
      { t: 'Ren feska seng pelku.', n: 'I want a hundred coins.', gap: 'seng', vocab: ['mn-seng'] },
      { t: 'Ren feska tulan.', n: 'I want water.', gap: 'feska', vocab: ['mn-feska'] },
      { t: 'Ren morna pelku.', n: 'I need money.', gap: 'morna', vocab: ['mn-morna', 'mn-pelku'] },
      { t: 'Reni pilka seral.', n: 'We buy a book.', gap: 'pilka', vocab: ['mn-pilka'] },
      { t: 'Tal fa morna pelku.', n: 'You do not need money.', gap: 'pelku', vocab: ['mn-morna'] },
    ],
    dialogue: {
      scene: 'Tir pilkil',
      sceneNative: 'At the shop',
      turns: [
        { kind: 'script', speaker: 'PIM', target: 'Telu! Mip tal feska?', native: 'Hello! What do you want?' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Ren feska seral, prel.',
          native: 'I want a book, please.',
          distractors: ['Ren morna seral, prel.', 'Ren feska pelku, prel.', 'Tal feska seral, prel.'],
          goal: 'Ask for a book politely.',
        },
        { kind: 'script', speaker: 'PIM', target: 'Tos pelku, prel.', native: 'Ten coins, please.' },
        { kind: 'build', speaker: 'TAL', target: 'Ren balo tos pelku.', native: 'I have ten coins.', distractorTiles: ['seng', 'feska'] },
        { kind: 'script', speaker: 'PIM', target: 'Pendi! Telfa!', native: 'Thank you! Goodbye!' },
      ],
    },
  },

  /* ------------------------------------------------------------------- L3 */
  {
    id: 'mn-u2-l3',
    title: 'Nir gilba',
    subtitle: 'Rooms, doors, and where things are.',
    icon: '🏠',
    grammar: {
      title: 'nir, lat, tir — in, on, at',
      body:
        'Prepositions go in front of the noun, like English, and never change the word after them. There is no case to worry about.\n\n**nir gilba** in the house · **lat drupa** on the table · **tir sekna** at the door\n\nRemember there is no word for "the": *nir gilba* is both "in a house" and "in the house", and the situation tells you which.',
      examples: [
        { target: 'nir lodam', native: 'in the room' },
        { target: 'lat gemla', native: 'on the chair' },
        { target: 'Rena burek ika lat drupa.', native: 'My dog is on the table.' },
      ],
    },
    culture: {
      title: 'Why there is no "the"',
      body:
        'Articles are the single most common source of small mistakes for learners of French, German and Spanish, and they carry almost no information. Menari drops them.\n\nThe cost is that "I see a dog" and "I see the dog" look identical. In practice you never notice, because context has already told you which dog.',
    },
    words: ['mn-gilba', 'mn-lodam', 'mn-sekna', 'mn-faska', 'mn-drupa', 'mn-gemla', 'mn-nir', 'mn-lat'],
    lines: [
      { t: 'Ren ika nir gilba.', n: 'I am in the house.', gap: 'gilba', vocab: ['mn-gilba', 'mn-nir'] },
      { t: 'Rena burek ika nir lodam.', n: 'My dog is in the room.', gap: 'lodam', vocab: ['mn-lodam'] },
      { t: 'Seral ika lat drupa.', n: 'The book is on the table.', gap: 'drupa', vocab: ['mn-drupa', 'mn-lat'] },
      { t: 'Kim ika lat gemla.', n: 'She is on the chair.', gap: 'gemla', vocab: ['mn-gemla'] },
      { t: 'Sekna ika toran.', n: 'The door is big.', gap: 'sekna', vocab: ['mn-sekna'] },
      { t: 'Faska ika nedo.', n: 'The window is small.', gap: 'faska', vocab: ['mn-faska'] },
      { t: 'Rena kirel ika nir gilba.', n: 'My family is in the house.', gap: 'nir', vocab: ['mn-nir'] },
      { t: 'Pelku ika lat drupa.', n: 'The money is on the table.', gap: 'lat', vocab: ['mn-lat', 'mn-pelku'] },
    ],
    dialogue: {
      scene: 'Mid ika seral?',
      sceneNative: 'Where is the book?',
      turns: [
        { kind: 'script', speaker: 'LENA', target: 'Mid ika rena seral?', native: 'Where is my book?' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Kim ika lat drupa.',
          native: 'It is on the table.',
          distractors: ['Kim ika nir drupa.', 'Kim ika lat sekna.', 'Ren ika lat drupa.'],
          goal: 'Say it is on the table.',
        },
        { kind: 'script', speaker: 'LENA', target: 'Fal, kim fa ika dof.', native: 'No, it is not there.' },
        { kind: 'build', speaker: 'TAL', target: 'Kim ika nir lodam.', native: 'It is in the room.', distractorTiles: ['lat', 'gemla'] },
        { kind: 'script', speaker: 'LENA', target: 'Nek! Pendi, drun!', native: 'Yes! Thank you, friend!' },
      ],
    },
  },

  /* ------------------------------------------------------------------- L4 */
  {
    id: 'mn-u2-l4',
    title: 'Nokri',
    subtitle: 'Animals, trees and flowers.',
    icon: '🐾',
    grammar: {
      title: 'The plural is always -i',
      body:
        'Every noun in Menari makes its plural the same way: add **-i**.\n\n**burek** dog → **bureki** dogs\n**tirel** bird → **tireli** birds\n**sela** person → **seli** people — a word ending in a vowel drops it first\n\nThere is no irregular plural anywhere in the language. No *children*, no *mice*, no *chevaux*.',
      examples: [
        { target: 'nimlai', native: 'cats' },
        { target: 'pindui', native: 'trees' },
        { target: 'ker tireli', native: 'three birds' },
      ],
    },
    culture: {
      title: 'Pim is a samek',
      body:
        'The Menari word for hedgehog is **samek**, and it is in the dictionary even though no lesson teaches it yet. That is what the greyed-out entries are for: real words, waiting.',
    },
    words: ['mn-nokra', 'mn-burek', 'mn-nimla', 'mn-tirel', 'mn-skelu', 'mn-pindu', 'mn-tenki', 'mn-tir'],
    lines: [
      { t: 'Ren balo toran burek.', n: 'I have a big dog.', gap: 'burek', vocab: ['mn-burek'] },
      { t: 'Rena nimla ika nedo.', n: 'My cat is small.', gap: 'nimla', vocab: ['mn-nimla'] },
      { t: 'Ren malu ker tireli.', n: 'I see three birds.', gap: 'tireli', vocab: ['mn-tirel'] },
      { t: 'Skeli ika nir tulan.', n: 'Fish are in the water.', gap: 'skeli', vocab: ['mn-skelu'] },
      { t: 'Pindu ika chal toran.', n: 'The tree is very big.', gap: 'pindu', vocab: ['mn-pindu'] },
      { t: 'Tenki ika selma.', n: 'The flower is beautiful.', gap: 'tenki', vocab: ['mn-tenki'] },
      { t: 'Nokri ika tir gilba.', n: 'The animals are at the house.', gap: 'nokri', vocab: ['mn-nokra', 'mn-tir'] },
      { t: 'Rena lenka ika tir mepil.', n: 'My sister is at school.', gap: 'tir', vocab: ['mn-tir'] },
    ],
    dialogue: {
      scene: 'Nir lundar',
      sceneNative: 'In the park',
      turns: [
        { kind: 'script', speaker: 'PIM', target: 'Malu! Toran pindu os tam tireli.', native: 'Look! A big tree and two birds.' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Ren malu kimi kel.',
          native: 'I see them too.',
          distractors: ['Ren soki kimi kel.', 'Ren malu kim kel.', 'Tal malu kimi kel.'],
          goal: 'Say you see them too.',
        },
        { kind: 'script', speaker: 'PIM', target: 'Ta tal balo nokra?', native: 'Do you have an animal?' },
        { kind: 'build', speaker: 'TAL', target: 'Nek, ren balo nedo nimla.', native: 'Yes, I have a small cat.', distractorTiles: ['toran', 'burek'] },
        { kind: 'script', speaker: 'PIM', target: 'Chal selma!', native: 'Very beautiful!' },
      ],
    },
  },

  /* ------------------------------------------------------------------- L5 */
  {
    id: 'mn-u2-l5',
    title: 'Gadin os nelfi',
    subtitle: 'Colours.',
    icon: '🌈',
    grammar: {
      title: 'Colours are adjectives, so they go first',
      body:
        'Nothing new to learn here — a colour behaves like any other adjective. Before the noun, never changing:\n\n**gadin tenki** a red flower · **korim nimla** a black cat · **tam nelfi seral** two blue books\n\nWhen the number and the colour are both there, the number comes first: *number, then adjective, then noun.* Exactly English.',
      examples: [
        { target: 'pormu pindu', native: 'a green tree' },
        { target: 'ker sedal tireli', native: 'three white birds' },
        { target: 'Rena burek ika korim.', native: 'My dog is black.' },
      ],
    },
    culture: {
      title: 'Six colours, and that is on purpose',
      body:
        'Menari ships six colour words. Anything finer than that gets built: *nedo gadin* for a lighter red, *korim nelfi* for navy. A small vocabulary that combines beats a large one you have to memorise.',
    },
    words: ['mn-gadin', 'mn-nelfi', 'mn-pormu', 'mn-tesku', 'mn-korim', 'mn-sedal', 'mn-seral', 'mn-tulan'],
    lines: [
      { t: 'Rena tenki ika gadin.', n: 'My flower is red.', gap: 'gadin', vocab: ['mn-gadin'] },
      { t: 'Ren balo nelfi seral.', n: 'I have a blue book.', gap: 'nelfi', vocab: ['mn-nelfi', 'mn-seral'] },
      { t: 'Pindu ika pormu.', n: 'The tree is green.', gap: 'pormu', vocab: ['mn-pormu'] },
      { t: 'Biska ika tesku.', n: 'The sun is yellow.', gap: 'tesku', vocab: ['mn-tesku'] },
      { t: 'Rena nimla ika korim.', n: 'My cat is black.', gap: 'korim', vocab: ['mn-korim'] },
      { t: 'Tulan ika sedal.', n: 'The water is white.', gap: 'sedal', vocab: ['mn-sedal', 'mn-tulan'] },
      { t: 'Ren feska tam gadin tenki.', n: 'I want two red flowers.', gap: 'tenki', vocab: ['mn-gadin'] },
      { t: 'Ren malu ker sedal tireli.', n: 'I see three white birds.', gap: 'sedal', vocab: ['mn-sedal'] },
    ],
    dialogue: {
      scene: 'Tir medra',
      sceneNative: 'At the market',
      turns: [
        { kind: 'script', speaker: 'LENA', target: 'Mip tal feska? Reni balo gadin os nelfi tenki.', native: 'What do you want? We have red and blue flowers.' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Ren feska tam gadin tenki.',
          native: 'I want two red flowers.',
          distractors: ['Ren feska tam nelfi tenki.', 'Ren balo tam gadin tenki.', 'Ren feska tam gadin seral.'],
          goal: 'Ask for two red flowers.',
        },
        { kind: 'script', speaker: 'LENA', target: 'Bora! Lut pelku, prel.', native: 'Good! Five coins, please.' },
        { kind: 'build', speaker: 'TAL', target: 'Ren balo lut pelku.', native: 'I have five coins.', distractorTiles: ['gol', 'feska'] },
        { kind: 'script', speaker: 'LENA', target: 'Pendi! Kimi ika chal selma.', native: 'Thank you! They are very beautiful.' },
      ],
    },
  },

  /* ------------------------------------------------------------------- L6 */
  {
    id: 'mn-u2-l6',
    title: 'Tegra os prusa',
    subtitle: 'A whole scene: giving, taking, hot and cold.',
    icon: '♨️',
    kind: 'story',
    grammar: {
      title: 'da — to, for, and who gets it',
      body:
        '**da** marks the person something is given to or done for, and it goes after the object, exactly where English puts "to":\n\n**Ren soma seral da tal.** — I give a book to you.\n**Kim tapa kopal da reni.** — She makes food for us.\n\nMenari never moves the pronoun in front of the verb the way French does with *je te le donne*. The order stays the order you already know.',
      examples: [
        { target: 'Ren soma pelku da kim.', native: 'I give money to him.' },
        { target: 'Kim rulka seral tek ren.', native: 'He takes a book from me.' },
        { target: 'Reni tapa kopal da tali.', native: 'We make food for you.' },
      ],
    },
    culture: {
      title: 'Hot food, cold water',
      body:
        '**fenda** and **lomka** are used for temperature and nothing else. Menari does not say a person is "cold" to mean unfriendly, or "hot" to mean attractive — those are English habits, and a beginner tripping over them is exactly what this language is designed to avoid.',
    },
    words: ['mn-kopal', 'mn-tegra', 'mn-prusa', 'mn-fenda', 'mn-lomka', 'mn-soma', 'mn-rulka', 'mn-da'],
    lines: [
      { t: 'Ren soma seral da tal.', n: 'I give a book to you.', gap: 'soma', vocab: ['mn-soma', 'mn-da'] },
      { t: 'Kim rulka kopal tek drupa.', n: 'He takes food from the table.', gap: 'rulka', vocab: ['mn-rulka', 'mn-kopal'] },
      { t: 'Kopal ika fenda.', n: 'The food is hot.', gap: 'fenda', vocab: ['mn-fenda'] },
      { t: 'Tulan ika lomka.', n: 'The water is cold.', gap: 'lomka', vocab: ['mn-lomka'] },
      { t: 'Rena seral ika tegra.', n: 'My book is new.', gap: 'tegra', vocab: ['mn-tegra'] },
      { t: 'Rena gilba ika prusa.', n: 'My house is old.', gap: 'prusa', vocab: ['mn-prusa'] },
      { t: 'Reni soma kopal da kimi.', n: 'We give food to them.', gap: 'da', vocab: ['mn-soma', 'mn-da'] },
      { t: 'Ren feska fenda kopal.', n: 'I want hot food.', gap: 'kopal', vocab: ['mn-kopal', 'mn-fenda'] },
    ],
    dialogue: {
      scene: 'Fenda kopal',
      sceneNative: 'Hot food',
      turns: [
        { kind: 'script', speaker: 'PIM', target: 'Telu! Ren tapa kopal da tal.', native: 'Hello! I am making food for you.' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Pendi, Pim! Ren ika chal sunta.',
          native: 'Thank you, Pim! I am very happy.',
          distractors: ['Nemor, Pim! Ren ika chal sunta.', 'Pendi, Pim! Ren ika chal nasunta.', 'Pendi, Pim! Tal ika chal sunta.'],
          goal: 'Thank him and say you are very happy.',
        },
        { kind: 'script', speaker: 'PIM', target: 'Kim ika chal fenda. Ta tal feska lomka tulan?', native: 'It is very hot. Do you want cold water?' },
        { kind: 'build', speaker: 'TAL', target: 'Nek, prel. Ren feska lomka tulan.', native: 'Yes, please. I want cold water.', distractorTiles: ['fenda', 'kopal'] },
        { kind: 'script', speaker: 'PIM', target: 'Dif. Ren soma kim da tal.', native: 'Here. I give it to you.' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Tal ika chal bora drun.',
          native: 'You are a very good friend.',
          distractors: ['Tal ika chal nabora drun.', 'Ren ika chal bora drun.', 'Tal ika chal prusa drun.'],
          goal: 'Tell him he is a very good friend.',
        },
        { kind: 'speak', speaker: 'TAL', target: 'Pendi chal, Pim!', native: 'Thank you very much, Pim!' },
      ],
    },
  },

  /* ------------------------------------------------------------------- L7 */
  {
    id: 'mn-u2-l7',
    title: 'Bilta os dunta',
    subtitle: 'Fast, slow, long, short — and the sky.',
    icon: '☀️',
    grammar: {
      title: 'na- again, and why it is worth trusting',
      body:
        'You have already met **na-** on *nabora* and *nasunta*. It is completely regular, so every adjective in the language comes with its opposite for free:\n\n**bilta** fast → **nabilta** slow\n**dunta** long → **nadunta** short\n**kelda** near → **nakelda** far\n\nIf you know one, you know both. And when you meet an unfamiliar word starting with *na-*, strip it off and you can usually work the rest out.',
      examples: [
        { target: 'bilta broka', native: 'a fast car' },
        { target: 'nadunta dal', native: 'a short day' },
        { target: 'Kim ika nabilta.', native: 'He is slow.' },
      ],
    },
    culture: {
      title: 'kenta — to think',
      body:
        '**kenta** introduces an opinion, and Menari just runs the second sentence straight on: **Ren kenta kim ika bora.** — I think he is good. There is no *that*, no *que*, no *dass*. One less word, one less rule.',
    },
    words: ['mn-bilta', 'mn-nabilta', 'mn-dunta', 'mn-nadunta', 'mn-biska', 'mn-nelam', 'mn-filan', 'mn-sindo', 'mn-tek', 'mn-kenta'],
    lines: [
      { t: 'Rena burek ika chal bilta.', n: 'My dog is very fast.', gap: 'bilta', vocab: ['mn-bilta'] },
      { t: 'Rena nimla ika nabilta.', n: 'My cat is slow.', gap: 'nabilta', vocab: ['mn-nabilta'] },
      { t: 'Dem ika dunta.', n: 'The day is long.', gap: 'dunta', vocab: ['mn-dunta'] },
      { t: 'Selun ika nadunta.', n: 'The night is short.', gap: 'nadunta', vocab: ['mn-nadunta'] },
      { t: 'Biska ika nir filan.', n: 'The sun is in the sky.', gap: 'biska', vocab: ['mn-biska', 'mn-filan'] },
      { t: 'Nelam ika sedal.', n: 'The moon is white.', gap: 'nelam', vocab: ['mn-nelam'] },
      { t: 'Sindo tarba tek filan.', n: 'Rain comes from the sky.', gap: 'sindo', vocab: ['mn-sindo', 'mn-tek'] },
      { t: 'Ren kenta kim ika bora.', n: 'I think he is good.', gap: 'kenta', vocab: ['mn-kenta'] },
    ],
    dialogue: {
      scene: 'Sindo',
      sceneNative: 'Rain',
      turns: [
        { kind: 'script', speaker: 'LENA', target: 'Malu filan. Sindo mo tarba.', native: 'Look at the sky. Rain will come.' },
        {
          kind: 'choose',
          speaker: 'TAL',
          target: 'Ren kenta tal ika tunda.',
          native: 'I think you are right.',
          distractors: ['Ren kenta tal ika nabora.', 'Ren gimo tal ika tunda.', 'Tal kenta ren ika tunda.'],
          goal: 'Say you think she is right.',
        },
        { kind: 'script', speaker: 'LENA', target: 'Reni mo puna nir gilba. Bilta!', native: 'We will go into the house. Fast!' },
        { kind: 'build', speaker: 'TAL', target: 'Ren ika chal nabilta!', native: 'I am very slow!', distractorTiles: ['bilta', 'dunta'] },
        { kind: 'script', speaker: 'LENA', target: 'Nemor! Ren mo folma tal.', native: 'Sorry! I will help you.' },
      ],
    },
  },
];

export const mnUnit2Review = [
  { t: 'Ren balo ker gadin tenki.', n: 'I have three red flowers.', vocab: ['mn-gadin', 'mn-tenki'] },
  { t: 'Seral ika lat drupa.', n: 'The book is on the table.', vocab: ['mn-seral', 'mn-drupa'] },
  { t: 'Rena nimla ika korim os nedo.', n: 'My cat is black and small.', vocab: ['mn-korim', 'mn-nimla'] },
  { t: 'Ren feska lomka tulan.', n: 'I want cold water.', vocab: ['mn-lomka', 'mn-tulan'] },
  { t: 'Misa pelku tal balo?', n: 'How many coins do you have?', vocab: ['mn-misa', 'mn-pelku'] },
  { t: 'Biska ika nir filan.', n: 'The sun is in the sky.', vocab: ['mn-biska', 'mn-filan'] },
  { t: 'Ren soma seral da rena lenka.', n: 'I give a book to my sister.', vocab: ['mn-soma', 'mn-da'] },
];
