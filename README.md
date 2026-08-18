# Bramble 🦔

A gamified language-learning web app. Three courses ship today: **French**, **German**, and
**Menari** — a language invented for this app that nobody else speaks.

Meet **Pim**, a hedgehog who is unreasonably proud of you.

Pick a language on the landing screen or switch any time in **Profile → Settings**. Each
course keeps its own path progress and its own review schedule, so switching back and forth
never costs you anything.

---

## Running it

Double-click **`Start Bramble.cmd`**, then open <http://localhost:5173>.

Node.js is not installed system-wide on this machine, so a self-contained copy lives in
`.tooling/node/` and is put on `PATH` for that window only. Nothing outside this folder is
touched, and deleting the folder removes every trace.

From a terminal instead:

```bash
npm run dev
```

Other scripts:

| Command | What it does |
|---|---|
| `npm run dev` | Dev server with hot reload |
| `npm run build` | Type-check + production build into `dist/` |
| `npm run preview` | Serve the production build |
| `npm test` | Run the logic test suite (113 tests, all three courses) |
| `npm run typecheck` | Type-check only |

---

## Branding

Everything here is original. The name, the mascot, the palette and the currency were invented
for this project and deliberately avoid the conventions of other gamified language apps —
no owl, no green, no borrowed wordmark.

- **Name** — Bramble. The skill map is a winding path through a hedgerow.
- **Mascot** — Pim, a hedgehog. Quills flare when you're right and flatten when you're not;
  he does a spin-hop on a correct answer and curls inward on a wrong one.
- **Palette** — "twilight hedgerow": a deep plum night lit by honey-gold and berry-pink.
  Correct answers glow **mint**, chosen specifically so it doesn't read as the grass-green
  every other app in this genre uses.
- **Currency** — berries, not gems.

---

## Architecture

```
src/
├─ content/              ← all lesson data; no UI, no language in the engine
│  ├─ types.ts              language-agnostic schema
│  ├─ index.ts              course registry + dev-time integrity checks
│  ├─ glossary.ts           tap-a-word lookup, built per course
│  ├─ courses/fr/           the French course (units, vocab, function words)
│  └─ courses/de/           the German course (same shape, nothing else changed)
├─ lesson/
│  ├─ grading.ts          answer grading (pure)
│  ├─ parts.ts            splits a lesson into its three parts
│  ├─ unitTest.ts         generates the unit exam
│  ├─ practice.ts         spaced-repetition session builder
│  └─ exercises/          the eight exercise widgets
├─ chat/                 conversation practice
│  ├─ matching.ts          forgiving reply matching (pure)
│  ├─ engine.ts            beat-by-beat state machine (pure)
│  ├─ conversations.ts     the French scenarios + the per-course registry
│  ├─ conversationsDe.ts    the German scenarios and cast
│  └─ useConversation.ts   timed reveal + voice, shared by chat and call
├─ game/berryDrop.ts     the arcade game rules (pure)
├─ screens/              landing, path, lesson, summary, profile, practice
├─ components/           mascot, UI kit, charts
├─ store/                Zustand store + IndexedDB persistence
├─ lib/                  text grading, pronunciation scoring, SRS scheduler
├─ audio/                Web Audio SFX + Web Speech TTS
└─ speech/               SpeechRecognition hook
```

### Adding another language

The engine never mentions a specific language. German was added without changing a single
line of the lesson engine, the grader or the SRS — it is one folder plus one registry entry.
To add Spanish:

1. Create `src/content/courses/es/` exporting a `Course` (units, vocab, function words).
2. Register it in `COURSES` in `src/content/index.ts`.
3. Optionally add scenarios to the `BY_COURSE` registry in `src/chat/conversations.ts`.

Every screen, the lesson engine and the spaced-repetition system read only the generic
`Course` shape. A few fields carry the language-specific details:

| Field | Drives |
|---|---|
| `code` (`'es-ES'`) | text-to-speech voice selection and speech recognition |
| `accents` | the accent bar above the keyboard on typing exercises |
| `praise` | the target-language cheers mixed into correct-answer feedback |
| `functionWords` | the tap-a-word glossary for words that aren't taught vocabulary |

UI copy never hard-codes a language name: `useLanguageName()` in `src/lib/useCourse.ts`
supplies it, so "Write this in German" is correct by construction.

Vocabulary ids must be namespaced (`de-brot`, not `brot`). A test enforces that ids never
collide across courses, because progress is stored in one flat map keyed by id — which is
also why switching language keeps both courses' progress intact.

---

## What's built

**Screens** — landing/onboarding, animated skill path, lesson player, end-of-lesson summary,
profile with real charts, spaced-repetition review, shop, settings.

**All eight exercise types in every single lesson**:
multiple choice (both directions) · word-bank sentence building · fill in the blank ·
matching pairs · listening (type or choose) · speaking with per-word pronunciation feedback ·
free writing · multi-turn dialogue scenes. A test asserts this per lesson, so a new lesson
can't quietly ship missing one.

**Every unit is 7 lessons + a game + a review + a test** — ten nodes, in that order.

**Three parts per lesson.** Each taught lesson takes three sittings to master, and the next
node stays locked until all three are cleared. The parts are derived from the lesson's exercise
pool rather than authored three times: exercises are dealt across the parts so part 2 gets
*different* listening and fill-in-the-blank items than part 1 (25–43% overlap, mostly from
topping short parts up), and the dialogue lands in part 3 as the capstone. Reviews, games and
tests are single sittings. See `src/lesson/parts.ts`.

**Berry Drop**, the arcade game. An English meaning appears at the top and target-language
words fall from the hedgerow; steer Pim with the mouse, a finger or the arrow keys, catch the matching
berry and dodge the rest. Sixty seconds, three lives, a combo multiplier that caps at 5×, and
a difficulty ramp on fall speed and spawn rate. It pulls the words your spaced-repetition
scores say are weakest, and every catch and miss feeds back into the scheduler — so it is real
practice, not a side attraction. The rules live in `src/game/berryDrop.ts` as a pure
`step(state, dt)` function with no React, DOM or timers in it, which is why the game has
thirteen unit tests.

**Talk** — free conversation practice with the words you already know, reached from the path.
A contacts list of five people, each openable as a **text thread** or a **video call**.
Each course has its own cast: in French you meet Léa, a *serveur* and Camille; in German it's
Lena, a *Kellner* and Frau Weber. Pim is in both.

There is no multiple choice anywhere in it: you say or type whatever you like and a forgiving
matcher works out which reply you meant (`src/chat/matching.ts`). It matches on content words
rather than whole sentences, so "je m'appelle Daniel" lands on a `je m'appelle` beat, and
missing accents — which is what both speech recognition and a US keyboard produce — cost you
nothing. Common verb forms (*vais, suis, ai, fait*; *bin, ist, habe, geht*) are treated as
filler precisely because they appear in everything: without that, "je vais au marché" would
match "je vais bien", and every German self-introduction would match every other one.

Miss a beat and you get a nudge; miss it twice and the conversation shows you the answer and
**moves on anyway**. Getting stuck on one question is what makes practice bots unbearable.

On a call, Pim's lines are spoken aloud, you answer into the mic, and there's a live caption
with a self-view showing your mic level. Firefox has no speech recognition, so calls there
fall back to typing rather than being hidden. Every conversation is gated on its own
vocabulary, and locked ones show exactly which words you still need — which doubles as a
reason to go back to the path.

Words you produce in a conversation feed the spaced-repetition scheduler. Recalling a word
unprompted in a real sentence is the strongest signal in the app.

**The unit test gates the next unit.** Eighteen questions drawn from across all seven lessons,
hints stripped out, no new-word introductions. Score 75% to unlock the next unit; retake as
often as you like and each attempt draws a fresh paper. The exam is *generated* rather than
authored (`src/lesson/unitTest.ts`), so it samples the whole unit and stays correct
automatically as lessons are added.

**Tap any word** in a prompt, sentence, dialogue line or answer to see what it means,
its gender, and a usage note — plus a button to hear it. Backed by a glossary built from the
course vocabulary and a supplementary list of function words and verb forms, so idioms like
*s'il vous plaît* resolve as one unit and elisions like *t'appelles* split into parts that
each resolve. A test asserts every word in every exercise resolves, proper names aside.

**New words are introduced before they're tested.** The first time a word appears, a card
explains what it means and how it's used. Each word is introduced exactly once.

**Gamification** — XP and levels, daily streak with a streak-freeze mechanic, hearts that
regenerate on a real clock, berries, 18 achievements, selectable daily goal, weekly recap.

**Beyond the genre standard** — grammar notes and cultural context attached to lessons, a
genuine SM-2-derived scheduler (not a shuffle), a stats dashboard with accuracy-over-time,
XP-per-day, a practice calendar and per-unit mastery, and pronunciation feedback that colours
the specific words you got wrong.

### Content

Both courses cover the same three units — **Greetings & Introductions**, **Numbers &
Questions**, **Everyday Verbs** — with thirty path nodes each: per unit, seven teaching
lessons (one of them a story), a game, a review and a test.

**French** 🇫🇷

| Unit | Lessons |
|---|---|
| 1 · Greetings & Introductions | Bonjour ! · Ça va ? · Je m'appelle… · Merci, pardon · D'où venez-vous ? · À la boulangerie · Au revoir ! |
| 2 · Numbers & Questions | Un, deux, trois · Onze à cent · Poser des questions · Combien ça coûte ? · Quelle heure est-il ? · Au marché · Où est… ? |
| 3 · Everyday Verbs | Je suis, tu es · J'ai, tu as · Aller & faire · Vouloir & pouvoir · Les verbes en -er · Le week-end · La négation |

**German** 🇩🇪

| Unit | Lessons |
|---|---|
| 1 · Greetings & Introductions | Guten Tag! · Wie geht's? · Ich heiße… · Danke, Entschuldigung · Woher kommst du? · In der Bäckerei · Auf Wiedersehen! |
| 2 · Numbers & Questions | Eins, zwei, drei · Elf bis hundert · Fragen stellen · Was kostet das? · Wie spät ist es? · Auf dem Markt · Wo ist…? |
| 3 · Everyday Verbs | Ich bin, du bist · Ich habe, du hast · Gehen & machen · Wollen & können · Regelmäßige Verben · Das Wochenende · Verneinung |

| | Nodes | Exercises | Dialogue scenes | Tracked vocabulary | Glossary entries |
|---|---|---|---|---|---|
| French | 30 | 385 | 24 | 250 | 287 |
| German | 30 | 333 | 24 | 199 | 276 |

The German course is not a translation of the French one. It teaches what German actually
needs at this level — der/die/das gender on every noun, the du/Sie distinction, the accusative
in ordering phrases, verb-second word order — with its own grammar notes, culture tips and
dialogue scenes.

Units 4–10 are listed on each path as "still to come" rather than shipped half-built, and the
lists differ: French heads toward *Time, Days & Dates*, German toward *Cases: der, den, dem*
and *Separable Verbs*.

---

## 🌿 Menari

Menari is a constructed language, invented for this app. It is designed to *sound* like a
blend of English, French and Spanish while being impossible to guess: an English speaker
overhearing **Ren mo puna tir medra** gets nothing.

**Eighteen letters, one sound each.** `a b ch d e f g i k l m n o p r s t u y`. No accents to
type, no silent letters, stress always on the first syllable. The missing letters are not an
oversight — c, h, j, q, v, w, x and z are exactly the ones a Spanish text-to-speech engine
reads unpredictably, and Menari borrows a Spanish voice (see below).

**Ten grammar rules, and that is the whole language:**

| | |
|---|---|
| 1 | Word order is English word order — subject, verb, object |
| 2 | Adjectives come before the noun |
| 3 | There is no gender |
| 4 | There are no words for "a" or "the" |
| 5 | Plural adds `-i` |
| 6 | Verbs never change for person — one form, always |
| 7 | Tense is one word before the verb: `ra` past, `mo` future, nothing for now |
| 8 | `fa` before the verb makes it negative |
| 9 | `ta` at the start makes a yes/no question |
| 10 | Add `-a` to a pronoun to make it possessive |

There are no irregular verbs, no agreement, no cases and no exceptions.

**Words build out of each other**, which is how the vocabulary stays small while what you can
say does not. Nine endings, no exceptions:

```
kopa   to eat        kopal  food          kopil  restaurant    kopun  cook
                     (-al = the thing)    (-il = the place)    (-un = the person)

bora   good     →    boresa  better  →    borosa  best         (-esa more, -osa most)
bora   good     →    nabora  bad                               (na- = the opposite)
lemta  bored    →    lemtu   boring                            (-u = what causes it)
tirel  bird     →    tireli  birds        ren  I  →  rena  my  (-i plural, -a possessive)
```

`na-` works on verbs too, which is where it earns its keep: `briska` break → `nabriska` fix,
`nusa` sleep → `nanusa` wake up.

**463 words**, of which the five units teach 303. The other 160 are real Menari sitting in the
dictionary, greyed out — searchable, tappable, with audio. No lesson has just got to them yet.

That untaught half is not filler. It holds the everyday glue a conversation reaches for within
a minute — *tobra* (thing), *eldu* (something), *bendo* (okay), *binku* (only), *ambu*
(already), *gramsa* (to understand), *gimsa* (to mean), *stanka* (a problem), *tunki*
(really?), *yeka* (hey) — plus the register siblings actually use: *pinka* (to tease),
*delka* (to tell on someone), *bramsa* (to hug), *kortra* (to miss someone).

### The five units

| | | |
|---|---|---|
| 1 | **Telu!** | Hello and who you are — greetings, pronouns, family |
| 2 | **Misa?** | Counting and describing — numbers, things, colours |
| 3 | **Reni tapa** | Doing things — verbs, places, food, directions, time |
| 4 | **Mis tal nurma?** | Feelings and opinions — how you feel, what you think, arguing |
| 5 | **Lem lipa!** | Doing things together — plans, permission, games, chores, screens |

Units 4 and 5 are written for two people who live together rather than for a tourist. They
cover being bored, calling something unfair, whose turn it is, telling someone to leave you
alone, forgiving them afterwards, sending a message, and being told to tidy your room:

```
Rena tolna!              My turn!
Kim ika napardu!         That is not fair!
Lomsa ren, prel.         Leave me alone, please.
Ren solmu tal.           I forgive you.
Lem puna foran melki!    Let's go outside together!
Tala krendu ika chal nanirsa.   Your music is very loud.
```

**Bigger lessons and a real arcade.** Menari lessons run **15 exercises per sitting** rather
than eight, and each unit carries **four different games** instead of one:

| Game | Drills |
|---|---|
| 🫐 Berry Drop | reading recognition, under falling-object pressure |
| 🔊 Echo | listening — the word is spoken and never shown |
| 🌀 Sprint | word order — rebuild a scrambled sentence against the clock |
| 🌵 Thorn Type | spelling and recall — type it before the thorns arrive |

Thirteen nodes per unit: seven lessons, four games, a review and a test. Across five units
that is 65 nodes and 1,055 exercises.

**The lessons are generated.** A Menari lesson is authored as ~9 words, 8 sentences and one
scene; `content/courses/mn/build.ts` expands that into a 27-exercise pool covering all eight
types. That is a deliberate difference from French and German, which are hand-authored: a
natural language needs a human to decide whether a distractor is wrong in a *useful* way,
whereas Menari's grammar has no exceptions, so a sentence following the rules is correct by
construction and a one-word swap is wrong in exactly the way that teaches something.

**It borrows a Spanish voice.** No browser ships a Menari voice, so the course speaks with a
Spanish one — which works precisely because the alphabet was chosen for it. Settings explains
the substitution rather than leaving you wondering why the voice list is Spanish.

### The dictionary

**Path → Words** opens every word in the language at once: search, filter by type, filter by
whether you have met it, and tap any entry to hear it. Four states are visible at a glance —
not taught yet, not started, in progress, owned — driven by the same spaced-repetition cards
the review sessions use.

It has a second tab, **Rules**, holding the entire grammar and all six word-building endings
on one screen. Only Menari gets that tab; offering the same thing for French would be a lie
about how much there is to know.

### What keeps Menari honest

`npm test` enforces the design constraints that are easy to violate by accident:

- **No word is guessable.** Every entry is checked against its own English meaning and against
  a list of English/French/Spanish words *with the same meaning*. This caught `grun` (looks
  like "green"), `dal` (one letter from "day"), `lispa`, and `orbek` before they shipped.
- **Only the eighteen letters, and words stay short** — nothing over 8 letters.
- **The derivation rules actually hold**: every `na-` word has its positive form in the
  lexicon, and every `-il` place has its verb.
- **The games are buildable** and each unit's four are all different.

---

## ⚠️ French and German need a native-speaker review

**This is the most important open item.** The course content was drafted with AI assistance,
and AI-generated language content contains subtle errors — wrong gender agreement, an
unnatural register, a translation that is technically correct but that nobody would actually
say. In a learning app those errors get *memorised* by the user, which makes them far more
damaging than an ordinary bug.

Before this reaches real learners, have a fluent or native speaker read **every string** in
`src/content/courses/fr/` and `src/content/courses/de/`, plus the conversation scenarios in
`src/chat/`.

**French** — pay particular attention to:

- accent marks (é vs è vs ê) and the cedilla on ç
- tu/vous register staying consistent within a single dialogue
- adjective agreement (enchanté / enchantée)
- elision and contraction (je + ai → j'ai, ce + est → c'est)
- whether each English gloss is the *natural* translation rather than the literal one

**German** — pay particular attention to:

- noun gender (der/die/das) on every single noun, and the capitalisation of nouns
- du/Sie register staying consistent within a single dialogue
- case endings, especially the accusative (ein → einen) in ordering and asking phrases
- umlauts and ß, including where ss is correct instead (*Straße* vs *muss*)
- verb-second word order, and the verb going to the end in subordinate clauses
- whether each English gloss is the *natural* translation rather than the literal one

The same warning is repeated at the top of each content file.

`npm test` includes an encoding check that fails if any file has been mis-encoded, since a
bad read/write round-trip silently destroys every accented character while the build stays
green. It does **not** check whether the language itself is correct — only a human can.

**Menari is the exception.** It has no native speakers, so there is nothing to check it
against; what it needs instead is internal consistency, and that *is* machine-checkable. The
Menari tests above do it.

---

## Browser support

| Feature | Support |
|---|---|
| The app itself | Any modern browser |
| Text-to-speech | Everywhere (`SpeechSynthesis`); voice quality varies by OS |
| Speech recognition | Chrome, Edge, Opera. **Not Firefox** |

Speaking exercises detect the missing API and fall back to listen-repeat-self-assess rather
than hiding a quarter of the app. Voice and speaking speed are configurable in Settings.

Two things worth knowing about the speech features:

- In Chrome, recognition is performed **server-side by Google**. A real product should disclose
  this.
- The recogniser returns its best guess at *valid words in the target language*, so it silently corrects some
  mispronunciations. The score reflects "was the phrase recognisable", not true phoneme
  accuracy. Genuine phoneme-level scoring needs a dedicated pronunciation-assessment API.

---

## Data & persistence

Progress is stored **only in this browser** (IndexedDB, with a localStorage fallback for
private-mode). There are no accounts and no backend, so progress does not sync between devices
and clearing site data erases it.

`src/store/persistence.ts` is the only module that touches storage and documents exactly where
a real backend would slot in — the save blob is versioned and migrated on load so server-side
records can share the same migration ladder.

---

## Testing

```bash
npm test
```

87 tests covering the parts where a silent bug would teach someone wrong French or quietly stop
scheduling reviews: answer grading and its typo/accent tolerance, the SRS scheduler
(intervals, lapses, ease floor, decay), pronunciation alignment, content integrity, the
lesson-part builder, the glossary, unit-test generation, the game rules, conversation matching
and the conversation engine, and the practice-session builder.

The conversation tests are the ones that keep Talk pleasant rather than infuriating: that an
unaccented answer lands, that adding your actual name to "je m'appelle" still counts, that a
sentence sharing one common verb does *not* count, and that two misses always move the
conversation on instead of trapping you.

The game is worth calling out: because `berryDrop.ts` is a pure function of state and time,
scoring, combo capping, life loss, the "always keep a catchable berry in play" guarantee and
the clamp that stops a backgrounded tab teleporting berries past the basket are all asserted
directly, with no browser involved.

Three are load-bearing:

- **Content integrity** catches an exercise referencing a vocabulary id that doesn't exist,
  which would otherwise fail silently by never scheduling that word for review.
- **Glossary coverage** walks every word of every exercise and fails if any of them has no
  entry — the failure mode being a learner tapping a word and getting nothing.
- **Part distinctness** fails if two parts of a lesson overlap too heavily, which is what stops
  "three parts" from degrading into "the same lesson three times".

### Not covered by tests

Animation, layout and audio are not automatically tested; they were verified by driving the
running app. Anything visual is best checked by eye in a real browser.

---

## Known limitations

- **Bundle size** is ~476 KB (144 KB gzipped) in a single chunk. Fine for this scale; if the
  course list grows, code-split the content files by unit.
- **No offline support.** A service worker would make this genuinely usable on a commute.
- **Hearts regenerate on device time**, so changing the system clock grants hearts. Harmless
  without accounts; it needs server-side time once there's a backend.
