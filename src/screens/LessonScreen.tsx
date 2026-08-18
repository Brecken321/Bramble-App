import { motion } from 'framer-motion';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { partCountFor, type Exercise, type Lesson, type Unit, type VocabEntry } from '@/content/types';
import { getCourse, vocabIndex } from '@/content';
import type { LessonPart } from '@/lesson/parts';
import { PARTS_PER_LESSON } from '@/lesson/parts';
import { NewWordCard } from '@/components/NewWordCard';
import { TappableText } from '@/components/WordPopover';
import { gradeExercise, hasResponse, type Response, type Verdict } from '@/lesson/grading';
import { FillBlank, FreeWriting, Listening, MultipleChoice, WordBank } from '@/lesson/exercises/Standard';
import { MatchPairs } from '@/lesson/exercises/Match';
import { Speaking } from '@/lesson/exercises/Speaking';
import { Dialogue } from '@/lesson/exercises/Dialogue';
import { Button, IconButton } from '@/components/ui/Button';
import { Hearts, Modal, ProgressBar, RichText } from '@/components/ui/Bits';
import { Mascot, type MascotMood } from '@/components/mascot/Mascot';
import { useStore, MAX_HEARTS } from '@/store/useStore';
import { sfx } from '@/audio/sfx';
import { cancelSpeech } from '@/audio/tts';
import type { Grade } from '@/lib/srs';

/* ============================================================================
   LESSON ENGINE
   ----------------------------------------------------------------------------
   Runs a queue of exercises, grades them, manages hearts, and requeues missed
   items so a lesson always ends with everything answered correctly at least
   once. Reports per-item results into the SRS as it goes.
   ========================================================================== */

export interface LessonResult {
  lessonId: string;
  /** Which part was played; undefined for a practice session. */
  partIndex?: number;
  accuracy: number;
  xp: number;
  timeMs: number;
  answered: number;
  correct: number;
  missed: { prompt: string; answer: string }[];
  ranOutOfHearts: boolean;
  /** Set only when the node was a unit test. */
  isTest?: boolean;
  passMark?: number;
  /** Set only when the node was the arcade game. */
  gameScore?: number;
  gameBestCombo?: number;
}

interface QueueItem {
  exercise: Exercise;
  /** True when this is a second pass after getting it wrong. */
  isRetry: boolean;
  key: string;
}

/** How much a single exercise contributes to the progress bar. */
function weight(ex: Exercise): number {
  return ex.type === 'dialogue' ? ex.turns.filter((t) => t.kind !== 'script').length : 1;
}

export function LessonScreen({
  lesson,
  unit,
  part,
  isPractice = false,
  onExit,
  onComplete,
}: {
  lesson: Lesson;
  unit: Unit;
  /** The slice of the lesson being played. Practice sessions pass part 0. */
  part: LessonPart;
  isPractice?: boolean;
  onExit: () => void;
  onComplete: (result: LessonResult) => void;
}) {
  const hearts = useStore((s) => s.hearts);
  const loseHeart = useStore((s) => s.loseHeart);
  const recordAnswer = useStore((s) => s.recordAnswer);
  const bumpCounter = useStore((s) => s.bumpCounter);
  const introducedWords = useStore((s) => s.introducedWords);
  const introduceWords = useStore((s) => s.introduceWords);

  const course = getCourse(useStore((s) => s.courseId));
  const vocab = useMemo(() => vocabIndex(course), [course]);

  const partCount = partCountFor(lesson.kind);

  // The teaching notes front the first part; later parts get straight to work
  // (the notes stay one tap away in the header). A test never gets a briefing.
  const hasIntro =
    Boolean(lesson.grammar || lesson.culture) &&
    part.index === 0 &&
    !isPractice &&
    lesson.kind !== 'test';
  const [phase, setPhase] = useState<'intro' | 'run'>(hasIntro ? 'intro' : 'run');

  const [queue, setQueue] = useState<QueueItem[]>(() =>
    part.exercises.map((exercise, i) => ({ exercise, isRetry: false, key: `${exercise.id}-${i}` })),
  );
  const [position, setPosition] = useState(0);
  const [response, setResponse] = useState<Response>({ kind: 'none' });
  const [status, setStatus] = useState<'answering' | 'correct' | 'wrong'>('answering');
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  /**
   * Rolled once per answer, not per render. Calling `pickPraise()` inline in
   * the footer re-rolled it on every re-render, so the message could change
   * while the learner was still reading it.
   */
  const [praise, setPraise] = useState('Nice!');
  const [showExit, setShowExit] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [outOfHearts, setOutOfHearts] = useState(false);
  const [usedHint, setUsedHint] = useState(false);
  const [hintOpen, setHintOpen] = useState(false);

  // Progress within the current dialogue, so the bar moves turn by turn.
  const [dialogueProgress, setDialogueProgress] = useState(0);

  /**
   * Words the upcoming exercise uses that the learner has never been shown.
   * Tracked against a ref snapshot of `introducedWords` so that dismissing the
   * card (which writes to the store) can't immediately re-open it.
   */
  const introducedRef = useRef(introducedWords);
  const [pendingIntro, setPendingIntro] = useState<string[]>([]);

  const statsRef = useRef({ answered: 0, correct: 0, firstTryCorrect: 0, startedAt: Date.now() });
  const missedRef = useRef<Map<string, { prompt: string; answer: string }>>(new Map());
  const seenRef = useRef<Set<string>>(new Set());

  const current = queue[position];

  /* ------------------------------------------------------------- progress */

  const totalWeight = useMemo(
    () => part.exercises.reduce((n, ex) => n + weight(ex), 0),
    [part.exercises],
  );
  const doneWeight = useMemo(
    () =>
      queue.slice(0, position).reduce((n, item) => n + (item.isRetry ? 0 : weight(item.exercise)), 0) +
      dialogueProgress,
    [queue, position, dialogueProgress],
  );
  const progress = Math.min(1, doneWeight / Math.max(1, totalWeight));

  /* --------------------------------------------------------------- helpers */

  const promptOf = (ex: Exercise): string => {
    switch (ex.type) {
      case 'multipleChoice':
      case 'wordBank':
      case 'freeWriting':
        return ex.prompt;
      case 'fillBlank':
        return ex.sentence.replace('___', '____');
      case 'listening':
        return ex.audio;
      case 'speaking':
        return ex.phrase;
      case 'matchPairs':
        return ex.pairs.map((p) => p.target).join(', ');
      case 'dialogue':
        return ex.scene;
    }
  };

  const answerOf = (ex: Exercise): string => {
    switch (ex.type) {
      case 'multipleChoice':
      case 'wordBank':
      case 'fillBlank':
      case 'listening':
        return ex.answer;
      case 'freeWriting':
        return ex.accepted[0];
      case 'speaking':
        return ex.translation;
      case 'matchPairs':
        return ex.pairs.map((p) => p.native).join(', ');
      case 'dialogue':
        return ex.sceneNative;
    }
  };

  /**
   * Records one graded answer: updates the SRS, the running stats, the missed
   * list and — when wrong — the heart count.
   */
  const registerResult = useCallback(
    (ex: Exercise, correct: boolean, opts: { isRetry: boolean; hinted: boolean }) => {
      const s = statsRef.current;
      s.answered += 1;
      if (correct) s.correct += 1;
      if (correct && !opts.isRetry && !opts.hinted) s.firstTryCorrect += 1;

      let grade: Grade;
      if (!correct) grade = 'wrong';
      else if (opts.isRetry) grade = 'hard';
      else if (opts.hinted) grade = 'good';
      else grade = 'perfect';

      recordAnswer(ex.vocab ?? [], grade);
      seenRef.current.add(ex.id);

      if (correct) {
        if (ex.type === 'speaking') bumpCounter('speakingPassed');
        if (ex.type === 'listening') bumpCounter('listeningPassed');
      } else {
        missedRef.current.set(ex.id, { prompt: promptOf(ex), answer: answerOf(ex) });

        if (!isPractice) {
          loseHeart();
          sfx.heartLost();
          if (useStore.getState().hearts <= 0) setOutOfHearts(true);
        }
      }
    },
    [recordAnswer, bumpCounter, loseHeart, isPractice],
  );

  /** Puts a missed exercise back at the end of the queue, once. */
  const requeue = useCallback((item: QueueItem) => {
    if (item.isRetry) return;
    setQueue((q) => [...q, { ...item, isRetry: true, key: `${item.key}-retry` }]);
  }, []);

  const finish = useCallback(() => {
    const s = statsRef.current;
    const timeMs = Date.now() - s.startedAt;
    const accuracy = s.answered > 0 ? s.firstTryCorrect / Math.max(1, uniqueCount(queue)) : 0;

    const baseXp = isPractice ? 8 : 12;
    const xp = Math.max(
      5,
      Math.round(baseXp + s.firstTryCorrect * 1.5 + (missedRef.current.size === 0 ? 6 : 0)),
    );

    onComplete({
      lessonId: lesson.id,
      partIndex: isPractice ? undefined : part.index,
      isTest: lesson.kind === 'test',
      passMark: lesson.passMark,
      accuracy: Math.max(0, Math.min(1, accuracy)),
      xp,
      timeMs,
      answered: s.answered,
      correct: s.correct,
      missed: [...missedRef.current.values()],
      ranOutOfHearts: false,
    });
  }, [lesson.id, isPractice, onComplete, queue]);

  /**
   * Guards against advancing twice from the same step. Without this, two
   * Continue taps inside one render cycle both read the same stale `position`:
   * the end-of-queue check passes on neither, but the functional setter runs
   * twice, so the queue is stepped past its last item and the lesson lands on a
   * blank screen with `finish()` never called.
   */
  const advancedFrom = useRef(-1);

  const goNext = useCallback(() => {
    if (advancedFrom.current === position) return;
    advancedFrom.current = position;

    cancelSpeech();
    setResponse({ kind: 'none' });
    setStatus('answering');
    setVerdict(null);
    setUsedHint(false);
    setHintOpen(false);
    setDialogueProgress(0);

    if (position + 1 >= queue.length) finish();
    else setPosition((p) => p + 1);
  }, [position, queue.length, finish]);

  /* ---------------------------------------------------------------- check */

  const check = useCallback(() => {
    if (!current || status !== 'answering' || !hasResponse(response)) return;

    const result = gradeExercise(current.exercise, response);
    setVerdict(result);
    setStatus(result.correct ? 'correct' : 'wrong');
    if (result.correct) setPraise(pickPraise(course.praise));

    if (result.correct) sfx.correct();
    else sfx.wrong();

    registerResult(current.exercise, result.correct, { isRetry: current.isRetry, hinted: usedHint });
    if (!result.correct) requeue(current);
  }, [current, status, response, registerResult, requeue, usedHint, course.praise]);

  /* --- self-completing exercises report directly --- */

  const handleMatchComplete = useCallback(
    (mistakes: number) => {
      if (!current) return;
      const correct = mistakes === 0;
      registerResult(current.exercise, correct, { isRetry: current.isRetry, hinted: usedHint });
      if (!correct) requeue(current);

      setVerdict({ correct, expected: '' });
      setStatus(correct ? 'correct' : 'wrong');
      if (correct) setPraise(pickPraise(course.praise));
    },
    [current, registerResult, requeue, usedHint, course.praise],
  );

  const handleSpeakingComplete = useCallback(
    (passed: boolean) => {
      if (!current) return;
      registerResult(current.exercise, passed, { isRetry: current.isRetry, hinted: usedHint });
      if (!passed) requeue(current);

      setVerdict({ correct: passed, expected: '' });
      setStatus(passed ? 'correct' : 'wrong');
      if (passed) setPraise(pickPraise(course.praise));
    },
    [current, registerResult, requeue, usedHint, course.praise],
  );

  const handleDialogueTurn = useCallback(
    (correct: boolean) => {
      if (!current) return;
      const s = statsRef.current;
      s.answered += 1;
      if (correct) {
        s.correct += 1;
        s.firstTryCorrect += 1;
      }
      recordAnswer(current.exercise.vocab ?? [], correct ? 'perfect' : 'wrong');
      setDialogueProgress((p) => p + 1);

      if (!correct) {
        missedRef.current.set(
          `${current.exercise.id}-${s.answered}`,
          { prompt: promptOf(current.exercise), answer: answerOf(current.exercise) },
        );
        if (!isPractice) {
          loseHeart();
          sfx.heartLost();
          if (useStore.getState().hearts <= 0) setOutOfHearts(true);
        }
      }
    },
    [current, recordAnswer, loseHeart, isPractice],
  );

  /* --------------------------------------------------------------- effects */

  // Enter submits when an answer is ready; Enter again advances.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Enter' || showExit || showNotes || outOfHearts) return;
      // The new-word card owns Enter while it's open.
      if (pendingIntro.length) return;
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'TEXTAREA') return;

      if (status === 'answering') {
        if (hasResponse(response)) check();
      } else {
        goNext();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [status, response, check, goNext, showExit, showNotes, outOfHearts, pendingIntro.length]);

  useEffect(() => () => cancelSpeech(), []);

  /* ------------------------------------------------- new-word introduction */

  useEffect(() => {
    // An exam tests what you already know — it never teaches a word mid-paper,
    // and a review session shouldn't interrupt the flow either.
    if (phase !== 'run' || !current || isPractice || lesson.kind === 'test') return;

    const unseen = (current.exercise.vocab ?? []).filter(
      (id) => introducedRef.current[id] == null && vocab.has(id),
    );
    setPendingIntro(unseen);
  }, [phase, current, isPractice, vocab, lesson.kind]);

  const dismissIntro = useCallback(() => {
    const now = Date.now();
    for (const id of pendingIntro) introducedRef.current[id] = now;
    introduceWords(pendingIntro);
    setPendingIntro([]);
  }, [pendingIntro, introduceWords]);

  const introWords = useMemo(
    () => pendingIntro.map((id) => vocab.get(id)).filter(Boolean) as VocabEntry[],
    [pendingIntro, vocab],
  );

  /**
   * Safety net: the queue should never run dry without `finish()` firing, but a
   * blank screen mid-lesson would be the worst possible failure mode, so close
   * the lesson out rather than rendering nothing.
   */
  useEffect(() => {
    if (phase === 'run' && position >= queue.length && queue.length > 0) finish();
  }, [phase, position, queue.length, finish]);

  /* ------------------------------------------------------------------ intro */

  if (phase === 'intro') {
    return (
      <LessonIntro
        lesson={lesson}
        unit={unit}
        part={part}
        onStart={() => setPhase('run')}
        onExit={onExit}
      />
    );
  }

  if (!current) return null;

  const canCheck = hasResponse(response);
  const usesCheckButton = !['matchPairs', 'speaking', 'dialogue'].includes(current.exercise.type);
  const mood: MascotMood = status === 'correct' ? 'cheer' : status === 'wrong' ? 'sad' : 'idle';

  return (
    <div className="flex min-h-dvh flex-col">
      {/* ---------------------------------------------------------- header */}
      <header className="sticky top-0 z-20 glass border-b border-surface-2">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
          <IconButton label="Exit lesson" onClick={() => setShowExit(true)}>
            <CloseIcon />
          </IconButton>

          <div className="flex-1">
            <ProgressBar
              value={progress}
              celebrate={progress >= 1}
              color={unit.color}
            />
            {!isPractice && (
              <p className="mt-1 text-[10px] font-extrabold uppercase tracking-wider text-lilac-dim">
                {partCount > 1 ? `${part.title} of ${partCount} · ${part.subtitle}` : lesson.title}
              </p>
            )}
          </div>

          {lesson.grammar && (
            <IconButton label="Grammar notes" onClick={() => setShowNotes(true)}>
              <BookIcon />
            </IconButton>
          )}

          {!isPractice && <Hearts count={hearts} max={MAX_HEARTS} />}
        </div>
      </header>

      {/* -------------------------------------------------------- exercise */}
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pt-8 pb-44">
        {/* Enter-only, for the same reason as the screen router in App.tsx: a
            lesson must never be able to wedge because an exit animation didn't
            report completion. The incoming exercise slides in from the right,
            which is the motion that carries the transition anyway. */}
        <motion.div
          key={current.key}
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        >
            {current.isRetry && (
              <motion.p
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-4 inline-flex items-center gap-2 rounded-full bg-berry-500/15 px-3 py-1
                           text-xs font-extrabold uppercase tracking-wider text-berry-300"
              >
                ↻ Second look
              </motion.p>
            )}

            <ExerciseRenderer
              exercise={current.exercise}
              status={status}
              response={response}
              setResponse={setResponse}
              onSubmit={check}
              onMatchComplete={handleMatchComplete}
              onSpeakingComplete={handleSpeakingComplete}
              onDialogueTurn={handleDialogueTurn}
              onDialogueComplete={goNext}
            />

            {/* hint */}
            {current.exercise.hint && status === 'answering' && (
              <div className="mt-6">
                {hintOpen ? (
                  <motion.p
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="rounded-xl border border-honey-600/40 bg-honey-500/10 px-4 py-3 text-sm text-honey-300"
                  >
                    💡 {current.exercise.hint}
                  </motion.p>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setHintOpen(true);
                      setUsedHint(true);
                      sfx.tap();
                    }}
                    className="text-sm font-bold text-lilac-dim underline underline-offset-4 hover:text-honey-400"
                  >
                    Need a hint?
                  </button>
                )}
              </div>
            )}
        </motion.div>
      </main>

      {/* --------------------------------------------------------- footer
          Keyed, enter-only. Using AnimatePresence here would leave an orphaned
          footer on screen (and a second, stale Continue button) if an exit ever
          failed to complete. */}
      {status !== 'answering' ? (
          <motion.footer
            key="feedback"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className={`fixed inset-x-0 bottom-0 z-30 border-t-2 ${
              status === 'correct'
                ? 'border-mint-600 bg-mint-600/15 backdrop-blur-md'
                : 'border-coral-600 bg-coral-600/15 backdrop-blur-md'
            }`}
          >
            <div className="mx-auto flex max-w-3xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center">
              <motion.div
                initial={{ scale: 0, rotate: -30 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 400, damping: 18 }}
                className="hidden shrink-0 sm:block"
              >
                <Mascot mood={mood} size={78} still />
              </motion.div>

              <div className="min-w-0 flex-1">
                <p
                  className={`font-display text-xl font-extrabold ${
                    status === 'correct' ? 'text-mint-300' : 'text-coral-300'
                  }`}
                >
                  {status === 'correct' ? praise : 'Not quite'}
                </p>

                {status === 'wrong' && verdict?.expected && (
                  <p className="mt-0.5 text-cream">
                    <span className="text-lilac-dim">Answer: </span>
                    <TappableText text={verdict.expected} />
                  </p>
                )}
                {verdict?.note && <p className="mt-0.5 text-sm text-lilac">{verdict.note}</p>}
                {status === 'wrong' && !verdict?.expected && (
                  <p className="mt-0.5 text-sm text-lilac">We’ll come back to this one.</p>
                )}
              </div>

              <Button
                variant={status === 'correct' ? 'success' : 'danger'}
                size="lg"
                onClick={goNext}
                className="w-full sm:w-auto"
              >
                Continue
              </Button>
            </div>
          </motion.footer>
      ) : (
        usesCheckButton && (
          <motion.footer
            key="check"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 32 }}
            className="fixed inset-x-0 bottom-0 z-30 border-t border-surface-2 glass"
          >
            <div className="mx-auto max-w-3xl px-4 py-4">
              <Button variant="primary" size="lg" fullWidth disabled={!canCheck} onClick={check}>
                Check
              </Button>
            </div>
          </motion.footer>
        )
      )}

      {/* --------------------------------------------------------- modals */}

      <Modal open={showExit} onClose={() => setShowExit(false)}>
        <div className="text-center">
          <Mascot mood="sad" size={110} className="mx-auto" still />
          <h3 className="mt-3 font-display text-2xl font-extrabold">Leave the lesson?</h3>
          <p className="mt-2 text-lilac">
            Your progress in this lesson won’t be saved, but any words you practised still count
            towards review.
          </p>
          <div className="mt-6 grid gap-3">
            <Button fullWidth onClick={() => setShowExit(false)}>
              Keep going
            </Button>
            <Button variant="ghost" fullWidth onClick={onExit}>
              Quit lesson
            </Button>
          </div>
        </div>
      </Modal>

      <Modal open={showNotes} onClose={() => setShowNotes(false)}>
        <div className="max-h-[70vh] overflow-y-auto">
          <h3 className="font-display text-2xl font-extrabold text-honey-400">
            {lesson.grammar?.title}
          </h3>
          {lesson.grammar && (
            <RichText text={lesson.grammar.body} className="mt-3 leading-relaxed text-lilac" />
          )}
          <Button fullWidth className="mt-6" onClick={() => setShowNotes(false)}>
            Got it
          </Button>
        </div>
      </Modal>

      <Modal open={outOfHearts} onClose={() => setOutOfHearts(false)}>
        <OutOfHearts onQuit={onExit} onContinue={() => setOutOfHearts(false)} />
      </Modal>

      {/* Gate: a word is explained before the learner is ever asked to use it.
          Enter-only, like every other blocking surface in the app — a card that
          needs an exit animation to finish before it unmounts can trap the
          learner behind it. */}
      {introWords.length > 0 && <NewWordCard words={introWords} onDismiss={dismissIntro} />}
    </div>
  );
}

/* -------------------------------------------------------------------------- */

function ExerciseRenderer({
  exercise,
  status,
  response,
  setResponse,
  onSubmit,
  onMatchComplete,
  onSpeakingComplete,
  onDialogueTurn,
  onDialogueComplete,
}: {
  exercise: Exercise;
  status: 'answering' | 'correct' | 'wrong';
  response: Response;
  setResponse: (r: Response) => void;
  onSubmit: () => void;
  onMatchComplete: (mistakes: number) => void;
  onSpeakingComplete: (passed: boolean) => void;
  onDialogueTurn: (correct: boolean) => void;
  onDialogueComplete: () => void;
}) {
  const common = { status, response, setResponse, onSubmit };

  switch (exercise.type) {
    case 'multipleChoice':
      return <MultipleChoice exercise={exercise} {...common} />;
    case 'listening':
      return <Listening exercise={exercise} {...common} />;
    case 'wordBank':
      return <WordBank exercise={exercise} {...common} />;
    case 'fillBlank':
      return <FillBlank exercise={exercise} {...common} />;
    case 'freeWriting':
      return <FreeWriting exercise={exercise} {...common} />;
    case 'matchPairs':
      return (
        <MatchPairs
          exercise={exercise}
          onComplete={onMatchComplete}
          disabled={status !== 'answering'}
        />
      );
    case 'speaking':
      return (
        <Speaking
          exercise={exercise}
          onComplete={onSpeakingComplete}
          disabled={status !== 'answering'}
        />
      );
    case 'dialogue':
      return (
        <Dialogue exercise={exercise} onTurnResult={onDialogueTurn} onComplete={onDialogueComplete} />
      );
  }
}

/* -------------------------------------------------------------------------- */

function LessonIntro({
  lesson,
  unit,
  part,
  onStart,
  onExit,
}: {
  lesson: Lesson;
  unit: Unit;
  part: LessonPart;
  onStart: () => void;
  onExit: () => void;
}) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col px-5 py-6">
      <div className="flex items-center justify-between">
        <IconButton label="Back" onClick={onExit}>
          <CloseIcon />
        </IconButton>
        <span className="text-xs font-extrabold uppercase tracking-wider text-lilac-dim">
          Unit {unit.index} · {part.title} of {PARTS_PER_LESSON}
        </span>
        <span className="w-11" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-1 flex-col justify-center gap-6 py-8"
      >
        <div className="text-center">
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 300, damping: 18, delay: 0.1 }}
            className="mx-auto grid h-20 w-20 place-items-center rounded-3xl text-4xl"
            style={{ background: `${unit.color}22`, border: `2px solid ${unit.color}55` }}
          >
            {lesson.icon}
          </motion.div>
          <h1 className="mt-4 font-display text-4xl font-extrabold" lang="fr">
            {lesson.title}
          </h1>
          <p className="mt-1.5 text-lilac">{lesson.subtitle}</p>
        </div>

        {lesson.grammar && (
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18 }}
            className="rounded-3xl border-2 border-surface-3 bg-surface p-6"
          >
            <p className="text-xs font-extrabold uppercase tracking-wider text-honey-400">
              Grammar note
            </p>
            <h2 className="mt-1 font-display text-xl font-extrabold text-cream">
              {lesson.grammar.title}
            </h2>
            <RichText text={lesson.grammar.body} className="mt-2.5 leading-relaxed text-lilac" />

            {lesson.grammar.examples && (
              <div className="mt-4 space-y-2 border-t border-surface-3 pt-4">
                {lesson.grammar.examples.map((ex, i) => (
                  <div key={i} className="flex flex-wrap items-baseline gap-x-3">
                    <TappableText
                      text={ex.target}
                      className="font-display font-extrabold text-cream"
                    />
                    <span className="text-sm text-lilac">{ex.native}</span>
                    {ex.note && <span className="text-xs text-lilac-dim">— {ex.note}</span>}
                  </div>
                ))}
              </div>
            )}
          </motion.section>
        )}

        {lesson.culture && (
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.26 }}
            className="rounded-3xl border-2 border-berry-600/40 bg-berry-500/10 p-6"
          >
            <p className="text-xs font-extrabold uppercase tracking-wider text-berry-300">
              Culture tip
            </p>
            <h2 className="mt-1 font-display text-xl font-extrabold text-cream">
              {lesson.culture.title}
            </h2>
            <RichText text={lesson.culture.body} className="mt-2.5 leading-relaxed text-lilac" />
          </motion.section>
        )}
      </motion.div>

      <Button size="lg" fullWidth onClick={onStart}>
        Start lesson
      </Button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */

function OutOfHearts({ onQuit, onContinue }: { onQuit: () => void; onContinue: () => void }) {
  const berries = useStore((s) => s.berries);
  const buyRefill = useStore((s) => s.buyHeartRefill);
  const [bought, setBought] = useState(false);

  return (
    <div className="text-center">
      <Mascot mood="sad" size={120} className="mx-auto" still />
      <h3 className="mt-3 font-display text-2xl font-extrabold">Out of hearts</h3>
      <p className="mt-2 text-lilac">
        Hearts come back on their own — one every 25 minutes. You can keep going by refilling with
        berries, or practise a finished lesson to earn them back.
      </p>

      <div className="mt-6 grid gap-3">
        <Button
          fullWidth
          disabled={berries < 80 || bought}
          onClick={() => {
            if (buyRefill()) {
              sfx.purchase();
              setBought(true);
              onContinue();
            }
          }}
        >
          Refill for 80 🫐 {berries < 80 && `(you have ${berries})`}
        </Button>
        <Button variant="ghost" fullWidth onClick={onQuit}>
          End lesson
        </Button>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */

const PRAISE = ['Nice!', 'Exactly!', 'Well done!', 'That’s it!', 'Perfect!', 'Spot on!'];

/**
 * Mostly English, with the course's own cheers mixed in — a French learner
 * gets the occasional "Bravo !", a German learner "Klasse!". The target-language
 * ones come from the course file so this screen never has to know which
 * language it is running.
 */
function pickPraise(coursePraise: string[]) {
  const all = [...PRAISE, ...coursePraise];
  return all[Math.floor(Math.random() * all.length)];
}

/** Distinct exercises in the queue, ignoring retries — the accuracy denominator. */
function uniqueCount(queue: QueueItem[]): number {
  return new Set(queue.filter((q) => !q.isRetry).map((q) => q.exercise.id)).size;
}

function CloseIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

function BookIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 5.5A1.5 1.5 0 0 1 5.5 4H10a3 3 0 0 1 2 5.2V20a3 3 0 0 0-2-.8H5.5A1.5 1.5 0 0 1 4 17.7V5.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H14a3 3 0 0 0-2 5.2V20a3 3 0 0 1 2-.8h4.5a1.5 1.5 0 0 0 1.5-1.5V5.5z"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
    </svg>
  );
}
