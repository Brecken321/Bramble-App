import type { VocabEntry } from '../../types';

/* ============================================================================
   GERMAN VOCABULARY REGISTRY
   ----------------------------------------------------------------------------
   ⚠️ LANGUAGE ACCURACY NOTE (applies to every file in this folder)
   This content was drafted with AI assistance. AI-generated language content
   contains subtle errors — wrong article, wrong case, an unnatural register, a
   translation nobody would actually say. In a learning app those errors get
   memorised, so they matter far more than an ordinary bug.

   BEFORE SHIPPING TO REAL LEARNERS: have a fluent/native German speaker review
   every string in this folder, paying particular attention to:
     - the article on every noun (der/die/das) — it is not guessable
     - case endings, especially after prepositions (in, mit, für, zu)
     - du vs Sie register staying consistent within a dialogue
     - verb-second word order, and the verb going to the end in subclauses
     - ß vs ss (Straße vs dass)

   Every id is prefixed `de-` so German and French vocabulary can never collide
   in the spaced-repetition store. A test asserts this.
   ========================================================================== */

const U1 = 'de-u1';
const U2 = 'de-u2';
const U3 = 'de-u3';

export const deVocab: VocabEntry[] = [
  /* ================================================================= Unit 1 */

  /* -- greetings -- */
  { id: 'de-hallo', target: 'hallo', native: 'hello / hi', pos: 'phrase', unitId: U1, note: 'Works at any time of day, with anyone.' },
  { id: 'de-guten-tag', target: 'guten Tag', native: 'good day / hello', pos: 'phrase', unitId: U1, note: 'The polite default from late morning until evening.' },
  { id: 'de-guten-morgen', target: 'guten Morgen', native: 'good morning', pos: 'phrase', unitId: U1 },
  { id: 'de-guten-abend', target: 'guten Abend', native: 'good evening', pos: 'phrase', unitId: U1 },
  { id: 'de-gute-nacht', target: 'gute Nacht', native: 'good night', pos: 'phrase', unitId: U1, note: 'Only when someone is going to bed — never a goodbye.' },
  { id: 'de-tschuess', target: 'tschüss', native: 'bye', pos: 'phrase', unitId: U1, note: 'Casual. Use auf Wiedersehen when being formal.' },
  { id: 'de-auf-wiedersehen', target: 'auf Wiedersehen', native: 'goodbye', pos: 'phrase', unitId: U1, note: 'Literally "until seeing again".' },
  { id: 'de-danke', target: 'danke', native: 'thank you', pos: 'phrase', unitId: U1 },
  { id: 'de-bitte', target: 'bitte', native: 'please / you\'re welcome', pos: 'phrase', unitId: U1, note: 'Does double duty: it is both "please" and the reply to danke.' },
  { id: 'de-ja', target: 'ja', native: 'yes', pos: 'adv', unitId: U1 },
  { id: 'de-nein', target: 'nein', native: 'no', pos: 'adv', unitId: U1 },
  { id: 'de-herr', target: 'Herr', native: 'Mr / sir', pos: 'noun', gender: 'm', unitId: U1 },
  { id: 'de-frau', target: 'Frau', native: 'Mrs / madam', pos: 'noun', gender: 'f', unitId: U1, note: 'Used for all adult women regardless of marital status.' },

  /* -- how are you -- */
  { id: 'de-wie-gehts', target: "wie geht's?", native: 'how are you?', pos: 'phrase', unitId: U1, note: 'Short for wie geht es dir. Informal.' },
  { id: 'de-wie-geht-es-ihnen', target: 'wie geht es Ihnen?', native: 'how are you? (formal)', pos: 'phrase', unitId: U1 },
  { id: 'de-gut', target: 'gut', native: 'good / well', pos: 'adj', unitId: U1 },
  { id: 'de-sehr-gut', target: 'sehr gut', native: 'very well', pos: 'phrase', unitId: U1 },
  { id: 'de-es-geht', target: 'es geht', native: 'so-so / not bad', pos: 'phrase', unitId: U1, note: 'Literally "it goes". The standard lukewarm answer.' },
  { id: 'de-schlecht', target: 'schlecht', native: 'bad / badly', pos: 'adj', unitId: U1 },
  { id: 'de-und-dir', target: 'und dir?', native: 'and you? (informal)', pos: 'phrase', unitId: U1 },
  { id: 'de-und-ihnen', target: 'und Ihnen?', native: 'and you? (formal)', pos: 'phrase', unitId: U1 },

  /* -- names -- */
  { id: 'de-ich-heisse', target: 'ich heiße', native: 'my name is', pos: 'phrase', unitId: U1, note: 'Literally "I am called". The ß is a sharp S.' },
  { id: 'de-wie-heisst-du', target: 'wie heißt du?', native: "what's your name?", pos: 'phrase', unitId: U1 },
  { id: 'de-wie-heissen-sie', target: 'wie heißen Sie?', native: 'what is your name? (formal)', pos: 'phrase', unitId: U1 },
  { id: 'de-freut-mich', target: 'freut mich', native: 'nice to meet you', pos: 'phrase', unitId: U1, note: 'Literally "it pleases me".' },
  { id: 'de-das-ist', target: 'das ist', native: 'this is', pos: 'phrase', unitId: U1 },
  { id: 'de-student', target: 'der Student', native: 'the student', pos: 'noun', gender: 'm', unitId: U1, note: 'die Studentin for a woman.' },
  { id: 'de-freund', target: 'der Freund', native: 'the friend', pos: 'noun', gender: 'm', unitId: U1, note: 'die Freundin for a female friend — but it can also mean girlfriend.' },

  /* -- politeness -- */
  { id: 'de-bitte-schoen', target: 'bitte schön', native: 'here you are / you\'re welcome', pos: 'phrase', unitId: U1 },
  { id: 'de-danke-schoen', target: 'danke schön', native: 'thank you very much', pos: 'phrase', unitId: U1 },
  { id: 'de-entschuldigung', target: 'Entschuldigung', native: 'excuse me / sorry', pos: 'noun', gender: 'f', unitId: U1, note: 'Opens a request to a stranger, and apologises for small things.' },
  { id: 'de-tut-mir-leid', target: 'es tut mir leid', native: "I'm sorry", pos: 'phrase', unitId: U1, note: 'A real apology, for something you actually did.' },
  { id: 'de-gern-geschehen', target: 'gern geschehen', native: "you're welcome", pos: 'phrase', unitId: U1, note: 'Literally "gladly done".' },
  { id: 'de-kein-problem', target: 'kein Problem', native: 'no problem', pos: 'phrase', unitId: U1 },
  { id: 'de-willkommen', target: 'willkommen', native: 'welcome', pos: 'phrase', unitId: U1 },

  /* -- where you're from -- */
  { id: 'de-woher', target: 'woher', native: 'from where', pos: 'question', unitId: U1, note: 'Woher kommst du? = Where are you from?' },
  { id: 'de-ich-komme-aus', target: 'ich komme aus…', native: 'I come from…', pos: 'phrase', unitId: U1 },
  { id: 'de-wohnen', target: 'wohnen', native: 'to live (somewhere)', pos: 'verb', unitId: U1, note: 'Ich wohne in Berlin. Use in, not aus, for where you live now.' },
  { id: 'de-deutschland', target: 'Deutschland', native: 'Germany', pos: 'noun', gender: 'n', unitId: U1 },
  { id: 'de-stadt', target: 'die Stadt', native: 'the city / town', pos: 'noun', gender: 'f', unitId: U1 },
  { id: 'de-land', target: 'das Land', native: 'the country', pos: 'noun', gender: 'n', unitId: U1 },
  { id: 'de-deutsch', target: 'deutsch', native: 'German', pos: 'adj', unitId: U1, note: 'Lower case as an adjective or the language; Deutsch capitalised as the subject.' },
  { id: 'de-englisch', target: 'englisch', native: 'English', pos: 'adj', unitId: U1 },
  { id: 'de-amerikanisch', target: 'amerikanisch', native: 'American', pos: 'adj', unitId: U1 },

  /* -- bakery -- */
  { id: 'de-baeckerei', target: 'die Bäckerei', native: 'the bakery', pos: 'noun', gender: 'f', unitId: U1 },
  { id: 'de-brot', target: 'das Brot', native: 'the bread', pos: 'noun', gender: 'n', unitId: U1 },
  { id: 'de-broetchen', target: 'das Brötchen', native: 'the bread roll', pos: 'noun', gender: 'n', unitId: U1, note: 'Every region has its own word for this — Semmel, Schrippe, Weck.' },
  { id: 'de-sonst-noch-etwas', target: 'sonst noch etwas?', native: 'anything else?', pos: 'phrase', unitId: U1, note: 'The standard shop question.' },
  { id: 'de-das-waers', target: "das wär's", native: "that'll be all", pos: 'phrase', unitId: U1 },
  { id: 'de-euro', target: 'der Euro', native: 'the euro', pos: 'noun', gender: 'm', unitId: U1 },

  /* -- leave-taking -- */
  { id: 'de-bis-bald', target: 'bis bald', native: 'see you soon', pos: 'phrase', unitId: U1 },
  { id: 'de-bis-morgen', target: 'bis morgen', native: 'see you tomorrow', pos: 'phrase', unitId: U1 },
  { id: 'de-bis-spaeter', target: 'bis später', native: 'see you later', pos: 'phrase', unitId: U1 },
  { id: 'de-bis-dann', target: 'bis dann', native: 'see you then', pos: 'phrase', unitId: U1 },
  { id: 'de-schoenen-tag', target: 'schönen Tag!', native: 'have a good day!', pos: 'phrase', unitId: U1, note: 'Short for "Ich wünsche Ihnen einen schönen Tag".' },
  { id: 'de-schoenen-abend', target: 'schönen Abend!', native: 'have a good evening!', pos: 'phrase', unitId: U1 },

  /* ================================================================= Unit 2 */

  /* -- numbers -- */
  { id: 'de-null', target: 'null', native: 'zero', pos: 'number', unitId: U2 },
  { id: 'de-eins', target: 'eins', native: 'one', pos: 'number', unitId: U2, note: 'Becomes ein/eine before a noun: ein Brot.' },
  { id: 'de-zwei', target: 'zwei', native: 'two', pos: 'number', unitId: U2, note: 'On the phone Germans often say zwo, to avoid confusion with drei.' },
  { id: 'de-drei', target: 'drei', native: 'three', pos: 'number', unitId: U2 },
  { id: 'de-vier', target: 'vier', native: 'four', pos: 'number', unitId: U2 },
  { id: 'de-fuenf', target: 'fünf', native: 'five', pos: 'number', unitId: U2 },
  { id: 'de-sechs', target: 'sechs', native: 'six', pos: 'number', unitId: U2 },
  { id: 'de-sieben', target: 'sieben', native: 'seven', pos: 'number', unitId: U2 },
  { id: 'de-acht', target: 'acht', native: 'eight', pos: 'number', unitId: U2 },
  { id: 'de-neun', target: 'neun', native: 'nine', pos: 'number', unitId: U2 },
  { id: 'de-zehn', target: 'zehn', native: 'ten', pos: 'number', unitId: U2 },
  { id: 'de-elf', target: 'elf', native: 'eleven', pos: 'number', unitId: U2 },
  { id: 'de-zwoelf', target: 'zwölf', native: 'twelve', pos: 'number', unitId: U2 },
  { id: 'de-dreizehn', target: 'dreizehn', native: 'thirteen', pos: 'number', unitId: U2 },
  { id: 'de-zwanzig', target: 'zwanzig', native: 'twenty', pos: 'number', unitId: U2 },
  { id: 'de-einundzwanzig', target: 'einundzwanzig', native: 'twenty-one', pos: 'number', unitId: U2, note: 'Literally "one-and-twenty" — the units come first.' },
  { id: 'de-dreissig', target: 'dreißig', native: 'thirty', pos: 'number', unitId: U2 },
  { id: 'de-vierzig', target: 'vierzig', native: 'forty', pos: 'number', unitId: U2 },
  { id: 'de-fuenfzig', target: 'fünfzig', native: 'fifty', pos: 'number', unitId: U2 },
  { id: 'de-hundert', target: 'hundert', native: 'one hundred', pos: 'number', unitId: U2 },

  /* -- questions -- */
  { id: 'de-wer', target: 'wer', native: 'who', pos: 'question', unitId: U2 },
  { id: 'de-was', target: 'was', native: 'what', pos: 'question', unitId: U2 },
  { id: 'de-wo', target: 'wo', native: 'where', pos: 'question', unitId: U2, note: 'wo = where something is; wohin = where to.' },
  { id: 'de-wann', target: 'wann', native: 'when', pos: 'question', unitId: U2 },
  { id: 'de-wie', target: 'wie', native: 'how', pos: 'question', unitId: U2 },
  { id: 'de-warum', target: 'warum', native: 'why', pos: 'question', unitId: U2 },
  { id: 'de-wie-viel', target: 'wie viel', native: 'how much', pos: 'question', unitId: U2, note: 'wie viele for countable things.' },
  { id: 'de-sprechen', target: 'sprechen', native: 'to speak', pos: 'verb', unitId: U2 },

  /* -- money -- */
  { id: 'de-kosten', target: 'kosten', native: 'to cost', pos: 'verb', unitId: U2 },
  { id: 'de-geld', target: 'das Geld', native: 'money', pos: 'noun', gender: 'n', unitId: U2 },
  { id: 'de-teuer', target: 'teuer', native: 'expensive', pos: 'adj', unitId: U2 },
  { id: 'de-billig', target: 'billig', native: 'cheap', pos: 'adj', unitId: U2, note: 'günstig is the politer word — billig can imply shoddy.' },
  { id: 'de-bezahlen', target: 'bezahlen', native: 'to pay', pos: 'verb', unitId: U2 },
  { id: 'de-karte', target: 'die Karte', native: 'the card', pos: 'noun', gender: 'f', unitId: U2 },
  { id: 'de-bar', target: 'bar', native: 'in cash', pos: 'adv', unitId: U2, note: 'Germany still runs on cash far more than its neighbours.' },
  { id: 'de-rechnung', target: 'die Rechnung', native: 'the bill', pos: 'noun', gender: 'f', unitId: U2 },
  { id: 'de-ich-moechte', target: 'ich möchte', native: 'I would like', pos: 'phrase', unitId: U2, note: 'The polite way to order. "Ich will" sounds like a demand.' },

  /* -- time -- */
  { id: 'de-uhr', target: 'die Uhr', native: "the clock / o'clock", pos: 'noun', gender: 'f', unitId: U2 },
  { id: 'de-wie-spaet', target: 'wie spät ist es?', native: 'what time is it?', pos: 'phrase', unitId: U2 },
  { id: 'de-halb', target: 'halb', native: 'half', pos: 'adj', unitId: U2, note: 'Warning: halb drei is HALF PAST TWO — it counts towards the next hour.' },
  { id: 'de-viertel-nach', target: 'Viertel nach', native: 'quarter past', pos: 'phrase', unitId: U2 },
  { id: 'de-viertel-vor', target: 'Viertel vor', native: 'quarter to', pos: 'phrase', unitId: U2 },
  { id: 'de-mittag', target: 'der Mittag', native: 'midday', pos: 'noun', gender: 'm', unitId: U2 },
  { id: 'de-mitternacht', target: 'die Mitternacht', native: 'midnight', pos: 'noun', gender: 'f', unitId: U2 },
  { id: 'de-morgens', target: 'morgens', native: 'in the morning', pos: 'adv', unitId: U2 },
  { id: 'de-abends', target: 'abends', native: 'in the evening', pos: 'adv', unitId: U2 },
  { id: 'de-jetzt', target: 'jetzt', native: 'now', pos: 'adv', unitId: U2 },

  /* -- market -- */
  { id: 'de-markt', target: 'der Markt', native: 'the market', pos: 'noun', gender: 'm', unitId: U2 },
  { id: 'de-apfel', target: 'der Apfel', native: 'the apple', pos: 'noun', gender: 'm', unitId: U2 },
  { id: 'de-kilo', target: 'das Kilo', native: 'the kilo', pos: 'noun', gender: 'n', unitId: U2 },
  { id: 'de-insgesamt', target: 'insgesamt', native: 'altogether / in total', pos: 'adv', unitId: U2 },

  /* -- places and directions -- */
  { id: 'de-strasse', target: 'die Straße', native: 'the street', pos: 'noun', gender: 'f', unitId: U2 },
  { id: 'de-bahnhof', target: 'der Bahnhof', native: 'the train station', pos: 'noun', gender: 'm', unitId: U2 },
  { id: 'de-bank', target: 'die Bank', native: 'the bank', pos: 'noun', gender: 'f', unitId: U2, note: 'Also means "bench" — the plural tells them apart: Banken vs Bänke.' },
  { id: 'de-apotheke', target: 'die Apotheke', native: 'the pharmacy', pos: 'noun', gender: 'f', unitId: U2 },
  { id: 'de-geschaeft', target: 'das Geschäft', native: 'the shop', pos: 'noun', gender: 'n', unitId: U2 },
  { id: 'de-museum', target: 'das Museum', native: 'the museum', pos: 'noun', gender: 'n', unitId: U2 },
  { id: 'de-schule', target: 'die Schule', native: 'the school', pos: 'noun', gender: 'f', unitId: U2 },
  { id: 'de-geradeaus', target: 'geradeaus', native: 'straight ahead', pos: 'adv', unitId: U2 },
  { id: 'de-links', target: 'links', native: 'on the left', pos: 'adv', unitId: U2 },
  { id: 'de-rechts', target: 'rechts', native: 'on the right', pos: 'adv', unitId: U2 },
  { id: 'de-neben', target: 'neben', native: 'next to', pos: 'prep', unitId: U2 },
  { id: 'de-weit', target: 'weit', native: 'far', pos: 'adj', unitId: U2 },
  { id: 'de-hier', target: 'hier', native: 'here', pos: 'adv', unitId: U2 },

  /* ================================================================= Unit 3 */

  /* -- pronouns -- */
  { id: 'de-ich', target: 'ich', native: 'I', pos: 'pronoun', unitId: U3, note: 'Only capitalised at the start of a sentence — unlike English "I".' },
  { id: 'de-du', target: 'du', native: 'you (informal)', pos: 'pronoun', unitId: U3 },
  { id: 'de-er', target: 'er', native: 'he / it', pos: 'pronoun', unitId: U3 },
  { id: 'de-sie-she', target: 'sie', native: 'she / they', pos: 'pronoun', unitId: U3, note: 'sie = she, sie = they, Sie = you (formal). The verb tells them apart.' },
  { id: 'de-wir', target: 'wir', native: 'we', pos: 'pronoun', unitId: U3 },
  { id: 'de-ihr', target: 'ihr', native: 'you (plural, informal)', pos: 'pronoun', unitId: U3, note: 'German has a separate word for "you all".' },
  { id: 'de-sie-formal', target: 'Sie', native: 'you (formal)', pos: 'pronoun', unitId: U3, note: 'Always capitalised, singular or plural.' },

  /* -- sein -- */
  { id: 'de-ich-bin', target: 'ich bin', native: 'I am', pos: 'verb', unitId: U3 },
  { id: 'de-du-bist', target: 'du bist', native: 'you are', pos: 'verb', unitId: U3 },
  { id: 'de-er-ist', target: 'er / sie ist', native: 'he / she is', pos: 'verb', unitId: U3 },
  { id: 'de-wir-sind', target: 'wir sind', native: 'we are', pos: 'verb', unitId: U3 },
  { id: 'de-ihr-seid', target: 'ihr seid', native: 'you are (plural)', pos: 'verb', unitId: U3 },
  { id: 'de-sie-sind', target: 'sie sind', native: 'they are / you are (formal)', pos: 'verb', unitId: U3 },
  { id: 'de-muede', target: 'müde', native: 'tired', pos: 'adj', unitId: U3 },
  { id: 'de-fertig', target: 'fertig', native: 'ready / finished', pos: 'adj', unitId: U3 },
  { id: 'de-gluecklich', target: 'glücklich', native: 'happy', pos: 'adj', unitId: U3 },
  { id: 'de-nett', target: 'nett', native: 'nice / kind', pos: 'adj', unitId: U3 },

  /* -- haben -- */
  { id: 'de-ich-habe', target: 'ich habe', native: 'I have', pos: 'verb', unitId: U3 },
  { id: 'de-du-hast', target: 'du hast', native: 'you have', pos: 'verb', unitId: U3 },
  { id: 'de-er-hat', target: 'er / sie hat', native: 'he / she has', pos: 'verb', unitId: U3 },
  { id: 'de-wir-haben', target: 'wir haben', native: 'we have', pos: 'verb', unitId: U3 },
  { id: 'de-ihr-habt', target: 'ihr habt', native: 'you have (plural)', pos: 'verb', unitId: U3 },
  { id: 'de-hunger', target: 'Hunger haben', native: 'to be hungry', pos: 'phrase', unitId: U3, note: 'Literally "to have hunger". Never "ich bin hungrig" in normal speech.' },
  { id: 'de-durst', target: 'Durst haben', native: 'to be thirsty', pos: 'phrase', unitId: U3 },
  { id: 'de-zeit', target: 'die Zeit', native: 'time', pos: 'noun', gender: 'f', unitId: U3 },
  { id: 'de-jahre-alt', target: '… Jahre alt', native: '… years old', pos: 'phrase', unitId: U3, note: 'Ich bin zwanzig Jahre alt — age uses sein, unlike French.' },
  { id: 'de-bruder', target: 'der Bruder', native: 'the brother', pos: 'noun', gender: 'm', unitId: U3 },
  { id: 'de-schwester', target: 'die Schwester', native: 'the sister', pos: 'noun', gender: 'f', unitId: U3 },
  { id: 'de-kind', target: 'das Kind', native: 'the child', pos: 'noun', gender: 'n', unitId: U3 },
  { id: 'de-hund', target: 'der Hund', native: 'the dog', pos: 'noun', gender: 'm', unitId: U3 },

  /* -- gehen / machen -- */
  { id: 'de-gehen', target: 'gehen', native: 'to go', pos: 'verb', unitId: U3 },
  { id: 'de-ich-gehe', target: 'ich gehe', native: 'I go', pos: 'verb', unitId: U3 },
  { id: 'de-du-gehst', target: 'du gehst', native: 'you go', pos: 'verb', unitId: U3 },
  { id: 'de-wir-gehen', target: 'wir gehen', native: 'we go', pos: 'verb', unitId: U3 },
  { id: 'de-machen', target: 'machen', native: 'to do / to make', pos: 'verb', unitId: U3 },
  { id: 'de-ich-mache', target: 'ich mache', native: 'I do', pos: 'verb', unitId: U3 },
  { id: 'de-du-machst', target: 'du machst', native: 'you do', pos: 'verb', unitId: U3 },
  { id: 'de-wetter', target: 'das Wetter', native: 'the weather', pos: 'noun', gender: 'n', unitId: U3, note: 'Weather uses sein: das Wetter ist schön.' },
  { id: 'de-schoen', target: 'schön', native: 'beautiful / nice', pos: 'adj', unitId: U3 },
  { id: 'de-kalt', target: 'kalt', native: 'cold', pos: 'adj', unitId: U3 },
  { id: 'de-warm', target: 'warm', native: 'warm', pos: 'adj', unitId: U3 },
  { id: 'de-heute', target: 'heute', native: 'today', pos: 'adv', unitId: U3 },
  { id: 'de-morgen', target: 'morgen', native: 'tomorrow', pos: 'adv', unitId: U3, note: 'Lower case = tomorrow; der Morgen (capital) = the morning.' },

  /* -- modals -- */
  { id: 'de-ich-will', target: 'ich will', native: 'I want', pos: 'verb', unitId: U3, note: 'Blunt. Use ich möchte to be polite.' },
  { id: 'de-du-willst', target: 'du willst', native: 'you want', pos: 'verb', unitId: U3 },
  { id: 'de-ich-kann', target: 'ich kann', native: 'I can', pos: 'verb', unitId: U3 },
  { id: 'de-du-kannst', target: 'du kannst', native: 'you can', pos: 'verb', unitId: U3 },
  { id: 'de-koennen-sie', target: 'können Sie', native: 'can you (formal)', pos: 'verb', unitId: U3 },
  { id: 'de-ich-muss', target: 'ich muss', native: 'I must / I have to', pos: 'verb', unitId: U3 },
  { id: 'de-helfen', target: 'helfen', native: 'to help', pos: 'verb', unitId: U3 },
  { id: 'de-wiederholen', target: 'wiederholen', native: 'to repeat', pos: 'verb', unitId: U3, note: 'Können Sie das wiederholen? is the phrase to memorise.' },
  { id: 'de-kommen', target: 'kommen', native: 'to come', pos: 'verb', unitId: U3 },
  { id: 'de-essen', target: 'essen', native: 'to eat', pos: 'verb', unitId: U3 },

  /* -- regular verbs -- */
  { id: 'de-arbeiten', target: 'arbeiten', native: 'to work', pos: 'verb', unitId: U3 },
  { id: 'de-lernen', target: 'lernen', native: 'to learn / to study', pos: 'verb', unitId: U3 },
  { id: 'de-spielen', target: 'spielen', native: 'to play', pos: 'verb', unitId: U3 },
  { id: 'de-hoeren', target: 'hören', native: 'to hear / to listen to', pos: 'verb', unitId: U3 },
  { id: 'de-suchen', target: 'suchen', native: 'to look for', pos: 'verb', unitId: U3, note: 'The "for" is built in — never suchen für.' },
  { id: 'de-lieben', target: 'lieben', native: 'to love', pos: 'verb', unitId: U3, note: 'For things you merely like, use mögen or gern.' },
  { id: 'de-musik', target: 'die Musik', native: 'music', pos: 'noun', gender: 'f', unitId: U3 },
  { id: 'de-fussball', target: 'der Fußball', native: 'football', pos: 'noun', gender: 'm', unitId: U3 },
  { id: 'de-arbeit', target: 'die Arbeit', native: 'work', pos: 'noun', gender: 'f', unitId: U3 },

  /* -- weekend -- */
  { id: 'de-wochenende', target: 'das Wochenende', native: 'the weekend', pos: 'noun', gender: 'n', unitId: U3 },
  { id: 'de-samstag', target: 'der Samstag', native: 'Saturday', pos: 'noun', gender: 'm', unitId: U3, note: 'Sonnabend in the north and east.' },
  { id: 'de-sonntag', target: 'der Sonntag', native: 'Sunday', pos: 'noun', gender: 'm', unitId: U3 },
  { id: 'de-kino', target: 'das Kino', native: 'the cinema', pos: 'noun', gender: 'n', unitId: U3 },
  { id: 'de-zusammen', target: 'zusammen', native: 'together', pos: 'adv', unitId: U3 },
  { id: 'de-natuerlich', target: 'natürlich', native: 'of course', pos: 'adv', unitId: U3 },
  { id: 'de-super', target: 'super', native: 'great', pos: 'adj', unitId: U3 },
  { id: 'de-restaurant', target: 'das Restaurant', native: 'the restaurant', pos: 'noun', gender: 'n', unitId: U3 },

  /* -- negation -- */
  { id: 'de-nicht', target: 'nicht', native: 'not', pos: 'adv', unitId: U3, note: 'Negates verbs and adjectives. Usually goes near the end.' },
  { id: 'de-kein', target: 'kein / keine', native: 'no / not a', pos: 'adv', unitId: U3, note: 'Negates nouns: ich habe kein Geld. Never "nicht ein".' },
  { id: 'de-nie', target: 'nie', native: 'never', pos: 'adv', unitId: U3 },
  { id: 'de-nichts', target: 'nichts', native: 'nothing', pos: 'adv', unitId: U3 },
  { id: 'de-niemand', target: 'niemand', native: 'nobody', pos: 'adv', unitId: U3 },
  { id: 'de-verstehen', target: 'verstehen', native: 'to understand', pos: 'verb', unitId: U3, note: 'Ich verstehe nicht is the most useful sentence in this unit.' },
  { id: 'de-wissen', target: 'wissen', native: 'to know (a fact)', pos: 'verb', unitId: U3, note: 'Ich weiß nicht = I don\'t know. Irregular: ich weiß, du weißt.' },
  { id: 'de-macht-nichts', target: 'macht nichts', native: "it doesn't matter", pos: 'phrase', unitId: U3 },
  { id: 'de-langsam', target: 'langsam', native: 'slow / slowly', pos: 'adj', unitId: U3, note: 'Können Sie langsam sprechen? — the other phrase worth memorising.' },
];
