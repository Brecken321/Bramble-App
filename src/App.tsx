import { motion } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import type { Lesson, Unit } from '@/content/types';
import { getCourse } from '@/content';
import { LandingScreen } from '@/screens/LandingScreen';
import { PathScreen } from '@/screens/PathScreen';
import { LessonScreen, type LessonResult } from '@/screens/LessonScreen';
import { SummaryScreen } from '@/screens/SummaryScreen';
import { ProfileScreen } from '@/screens/ProfileScreen';
import { PracticeScreen } from '@/screens/PracticeScreen';
import { DictionaryScreen } from '@/screens/DictionaryScreen';
import { ScreenSkeleton } from '@/components/ui/Bits';
import { buildLessonPart, type LessonPart } from '@/lesson/parts';
import { buildUnitTest } from '@/lesson/unitTest';
import { GameScreen } from '@/screens/GameScreen';
import { RoundGameScreen } from '@/screens/RoundGameScreen';
import type { GameKind } from '@/content/types';
import { partCountFor } from '@/content/types';
import { TalkScreen } from '@/screens/TalkScreen';
import { ChatScreen } from '@/screens/ChatScreen';
import { CallScreen } from '@/screens/CallScreen';
import type { Conversation } from '@/chat/types';
import { checkUnitAchievement, isUnitComplete, useStore, type Achievement } from '@/store/useStore';
import { setSfxEnabled } from '@/audio/sfx';
import { onVoicesReady, setActiveLanguage } from '@/audio/tts';

/* ============================================================================
   APP SHELL + ROUTING
   ----------------------------------------------------------------------------
   A small hand-rolled router. No react-router: the app has six screens and a
   linear flow, so a discriminated-union route keeps state transitions explicit
   and gives AnimatePresence a clean key to animate between.
   ========================================================================== */

type Route =
  | { name: 'landing' }
  | { name: 'path' }
  | { name: 'lesson'; lesson: Lesson; unit: Unit; part: LessonPart; isPractice: boolean }
  | { name: 'game'; unit: Unit; lesson: Lesson }
  | { name: 'summary'; result: LessonResult; outcome: Outcome; isPractice: boolean }
  | { name: 'profile' }
  | { name: 'practice' }
  | { name: 'talk' }
  | { name: 'dictionary' }
  | { name: 'conversation'; conversation: Conversation; mode: 'chat' | 'call' };

interface Outcome {
  leveledUp: boolean;
  newAchievements: Achievement[];
  streakExtended: boolean;
  lessonMastered: boolean;
  partsDone: number;
}

export default function App() {
  const hydrated = useStore((s) => s.hydrated);
  const hydrate = useStore((s) => s.hydrate);
  const onboarded = useStore((s) => s.onboarded);
  const courseId = useStore((s) => s.courseId);
  const sfxEnabled = useStore((s) => s.settings.sfx);
  const completeLesson = useStore((s) => s.completeLesson);
  const addXp = useStore((s) => s.addXp);

  /**
   * `null` until the save file has loaded. We deliberately do NOT default to
   * the landing screen and correct it afterwards — mounting one screen and
   * immediately swapping it fires an enter and an exit on the same frame, which
   * deadlocks AnimatePresence's `mode="wait"` (it waits forever for an exit
   * that was interrupted mid-enter). Deriving the first route from the loaded
   * state means the router mounts exactly once, on the right screen.
   */
  const [route, setRoute] = useState<Route | null>(null);
  const course = getCourse(courseId);

  /* --- boot --- */
  useEffect(() => {
    void hydrate();
    // Warm the voice list so the first speaker tap isn't silent on Chrome.
    onVoicesReady(() => {});
  }, [hydrate]);

  useEffect(() => {
    setSfxEnabled(sfxEnabled);
  }, [sfxEnabled]);

  // Everything that speaks or listens defaults to the active course's language,
  // so switching course switches the voice and the speech recogniser with it.
  // The tab title follows too — index.html ships a neutral one precisely so
  // this can specialise it.
  useEffect(() => {
    setActiveLanguage(course.code);
    document.title = `Bramble — Learn ${course.name}`;
  }, [course.code, course.name]);

  // Pick the opening screen once, as soon as the save is known.
  useEffect(() => {
    if (hydrated && route === null) {
      setRoute(onboarded ? { name: 'path' } : { name: 'landing' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, onboarded, route]);

  /**
   * All four games score the same way, so they share one finish handler.
   * `answered` is derived from the score because a game has no fixed question
   * count — what the stats screen wants is a plausible volume, not a lie.
   */
  const finishGame = useCallback(
    (
      lessonId: string,
      { score, accuracy, xp, bestCombo }: { score: number; accuracy: number; xp: number; bestCombo: number },
    ) => {
      const answered = Math.max(1, Math.round(score / 10));
      const correct = Math.round(answered * accuracy);

      const outcome = completeLesson({
        lessonId,
        partIndex: 0,
        partCount: 1,
        accuracy,
        xp,
        timeMs: 60_000,
        answered,
        correct,
      });

      setRoute({
        name: 'summary',
        isPractice: false,
        outcome,
        result: {
          lessonId,
          partIndex: 0,
          accuracy,
          xp,
          timeMs: 60_000,
          answered,
          correct,
          missed: [],
          ranOutOfHearts: false,
          gameScore: score,
          gameBestCombo: bestCombo,
        },
      });
    },
    [completeLesson],
  );

  /* --- lesson completion --- */
  const handleLessonComplete = useCallback(
    (result: LessonResult, lesson: Lesson, unit: Unit, isPractice: boolean) => {
      const outcome = completeLesson({
        lessonId: result.lessonId,
        partIndex: result.partIndex,
        partCount: partCountFor(lesson.kind),
        accuracy: result.accuracy,
        xp: result.xp,
        timeMs: result.timeMs,
        answered: result.answered,
        correct: result.correct,
        isPractice,
      });

      // Unit-completion badges need course structure, which the store lacks.
      // A unit counts as done only when every lesson in it is fully mastered.
      if (!isPractice) {
        const lessons = useStore.getState().lessons;
        if (isUnitComplete(unit, lessons)) {
          const badge = checkUnitAchievement(unit.index);
          if (badge) outcome.newAchievements = [...outcome.newAchievements, badge];
        }
      }

      setRoute({ name: 'summary', result, outcome, isPractice });
    },
    [completeLesson],
  );

  if (!hydrated || route === null) {
    return (
      <div className="relative z-10">
        <ScreenSkeleton />
      </div>
    );
  }

  return (
    <div className="relative z-10 min-h-dvh">
      {/*
        Enter-only transition: a keyed motion.div, deliberately NOT wrapped in
        <AnimatePresence mode="wait">.

        With mode="wait" the next screen does not mount until the previous one's
        exit animation reports completion. That makes navigation depend on an
        animation finishing — and if it ever stalls (a stalled rAF loop, a
        backgrounded tab mid-transition, an interrupted exit), the app hard-locks
        on a screen the user has already left. Trading a 260ms cross-fade for a
        navigation path that cannot deadlock is the right side of that bargain.

        React unmounts the outgoing screen immediately; the incoming one fades
        and slides in.
      */}
      <motion.div
        key={routeKey(route)}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
      >
          {route.name === 'landing' && (
            <LandingScreen course={course} onStart={() => setRoute({ name: 'path' })} />
          )}

          {route.name === 'path' && (
            <PathScreen
              course={course}
              onOpenLesson={(lesson, unit, partIndex) => {
                if (lesson.kind === 'game') {
                  setRoute({ name: 'game', unit, lesson });
                  return;
                }
                // A test node is authored empty — its questions are drawn from
                // the whole unit, reshuffled per attempt.
                const played =
                  lesson.kind === 'test'
                    ? buildUnitTest(unit, useStore.getState().lessons[lesson.id]?.timesCompleted ?? 0)
                    : lesson;

                setRoute({
                  name: 'lesson',
                  lesson: played,
                  unit,
                  part: buildLessonPart(played, partIndex),
                  isPractice: false,
                });
              }}
              onOpenProfile={() => setRoute({ name: 'profile' })}
              onOpenPractice={() => setRoute({ name: 'practice' })}
              onOpenTalk={() => setRoute({ name: 'talk' })}
              onOpenDictionary={() => setRoute({ name: 'dictionary' })}
              onOpenShop={() => setRoute({ name: 'profile' })}
            />
          )}

          {route.name === 'lesson' && (
            <LessonScreen
              lesson={route.lesson}
              unit={route.unit}
              part={route.part}
              isPractice={route.isPractice}
              onExit={() => setRoute({ name: 'path' })}
              onComplete={(result) =>
                handleLessonComplete(result, route.lesson, route.unit, route.isPractice)
              }
            />
          )}

          {route.name === 'game' && (
            // Berry Drop is a physics game and the other three are round-based,
            // so they are genuinely different screens rather than one with a
            // switch inside it. `lesson.game` picks; older content without the
            // field falls back to Berry Drop.
            (route.lesson.game ?? 'berryDrop') === 'berryDrop' ? (
              <GameScreen
                course={course}
                unit={route.unit}
                onExit={() => setRoute({ name: 'path' })}
                onFinish={({ score, accuracy, xp, bestCombo }) =>
                  finishGame(route.lesson.id, { score, accuracy, xp, bestCombo })
                }
              />
            ) : (
              <RoundGameScreen
                kind={route.lesson.game as Exclude<GameKind, 'berryDrop'>}
                course={course}
                unit={route.unit}
                onExit={() => setRoute({ name: 'path' })}
                onFinish={({ score, accuracy, xp, bestCombo }) =>
                  finishGame(route.lesson.id, { score, accuracy, xp, bestCombo })
                }
              />
            )
          )}

          {route.name === 'summary' && (
            <SummaryScreen
              result={route.result}
              outcome={route.outcome}
              isPractice={route.isPractice}
              onContinue={() => setRoute({ name: 'path' })}
            />
          )}

          {route.name === 'profile' && (
            <ProfileScreen course={course} onBack={() => setRoute({ name: 'path' })} />
          )}

          {route.name === 'dictionary' && (
            <DictionaryScreen course={course} onBack={() => setRoute({ name: 'path' })} />
          )}

          {route.name === 'talk' && (
            <TalkScreen
              course={course}
              onBack={() => setRoute({ name: 'path' })}
              onOpen={(conversation, mode) => setRoute({ name: 'conversation', conversation, mode })}
            />
          )}

          {route.name === 'conversation' &&
            (route.mode === 'chat' ? (
              <ChatScreen
                conversation={route.conversation}
                onExit={() => setRoute({ name: 'talk' })}
                onFinish={({ xp }) => {
                  addXp(xp);
                  setRoute({ name: 'talk' });
                }}
              />
            ) : (
              <CallScreen
                conversation={route.conversation}
                onExit={() => setRoute({ name: 'talk' })}
                onFinish={({ xp }) => {
                  addXp(xp);
                  setRoute({ name: 'talk' });
                }}
              />
            ))}

          {route.name === 'practice' && (
            <PracticeScreen
              course={course}
              onBack={() => setRoute({ name: 'path' })}
              onStart={(lesson) =>
                setRoute({
                  name: 'lesson',
                  lesson,
                  // Practice sessions aren't tied to a unit; borrow unit 1's
                  // colour so the progress bar still matches the design system.
                  unit: course.units[0],
                  // A review session is already a curated queue — play it whole
                  // rather than slicing it into parts.
                  part: { index: 0, title: 'Review', subtitle: '', exercises: lesson.exercises },
                  isPractice: true,
                })
              }
            />
          )}
      </motion.div>
    </div>
  );
}

/** Distinct key per screen — changing it remounts and re-animates the screen. */
function routeKey(route: Route): string {
  if (route.name === 'lesson') return `lesson-${route.lesson.id}-p${route.part.index}`;
  if (route.name === 'conversation') return `convo-${route.conversation.id}-${route.mode}`;
  if (route.name === 'summary') return `summary-${route.result.lessonId}`;
  return route.name;
}
