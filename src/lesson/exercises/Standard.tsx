import { AnimatePresence, motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import type {
  FillBlankExercise,
  FreeWritingExercise,
  ListeningExercise,
  MultipleChoiceExercise,
  WordBankExercise,
} from '@/content/types';
import type { Response } from '../grading';
import { buildOptions, buildTiles } from '../grading';
import { normalize } from '@/lib/text';
import { sfx } from '@/audio/sfx';
import { TappableText } from '@/components/WordPopover';
import { useLanguageName } from '@/lib/useCourse';
import {
  AccentBar,
  AnswerInput,
  AudioButton,
  Instruction,
  OptionButton,
  TargetPrompt,
  WordTile,
  type OptionState,
} from './shared';

/* ============================================================================
   The five exercise types that share the "answer then press Check" flow.
   Each is a controlled component: the lesson engine owns the response, so
   grading stays in one place (../grading.ts).
   ========================================================================== */

export type AnswerStatus = 'answering' | 'correct' | 'wrong';

interface Common {
  status: AnswerStatus;
  response: Response;
  setResponse: (r: Response) => void;
  onSubmit: () => void;
}

/** Decides how a given option should look once the answer has been checked. */
function optionState(
  option: string,
  selected: string,
  answer: string,
  status: AnswerStatus,
): OptionState {
  const isSelected = normalize(option) === normalize(selected);
  const isAnswer = normalize(option) === normalize(answer);

  if (status === 'answering') return isSelected ? 'selected' : 'idle';
  if (isAnswer) return 'correct';
  if (isSelected) return 'wrong';
  return 'idle';
}

/* ----------------------------------------------------------- Multiple choice */

export function MultipleChoice({
  exercise,
  status,
  response,
  setResponse,
}: Common & { exercise: MultipleChoiceExercise }) {
  const options = useMemo(
    () => buildOptions(exercise.answer, exercise.distractors),
    [exercise.id, exercise.answer, exercise.distractors],
  );
  const selected = response.kind === 'choice' ? response.value : '';
  const toTarget = exercise.direction === 'native-target';
  const language = useLanguageName();

  return (
    <div className="space-y-7">
      <Instruction>
        {toTarget ? `Select the ${language} translation` : 'Select the meaning'}
      </Instruction>

      {exercise.audio ? (
        <TargetPrompt text={exercise.prompt} audio={exercise.audio} />
      ) : (
        <motion.p
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-display text-3xl font-extrabold text-cream sm:text-4xl"
        >
          {exercise.prompt}
        </motion.p>
      )}

      <div className="grid gap-3">
        {options.map((opt, i) => (
          <OptionButton
            key={opt}
            index={i}
            state={optionState(opt, selected, exercise.answer, status)}
            disabled={status !== 'answering'}
            onClick={() => setResponse({ kind: 'choice', value: opt })}
          >
            <span className="flex items-center gap-3">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-md bg-surface-2 text-xs text-lilac-dim">
                {i + 1}
              </span>
              {opt}
            </span>
          </OptionButton>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ Listening */

export function Listening({
  exercise,
  status,
  response,
  setResponse,
  onSubmit,
}: Common & { exercise: ListeningExercise }) {
  const options = useMemo(
    () => (exercise.mode === 'choose' ? buildOptions(exercise.answer, exercise.distractors ?? []) : []),
    [exercise.id, exercise.answer, exercise.distractors, exercise.mode],
  );
  const selected = response.kind === 'choice' ? response.value : '';
  const text = response.kind === 'text' ? response.value : '';

  return (
    <div className="space-y-7">
      <Instruction>What do you hear?</Instruction>

      <div className="flex items-center justify-center gap-4 py-3">
        <AudioButton text={exercise.audio} size="lg" autoPlay />
        <AudioButton text={exercise.audio} size="sm" slow />
      </div>

      {exercise.mode === 'choose' ? (
        <div className="grid gap-3">
          {options.map((opt, i) => (
            <OptionButton
              key={opt}
              index={i}
              state={optionState(opt, selected, exercise.answer, status)}
              disabled={status !== 'answering'}
              onClick={() => setResponse({ kind: 'choice', value: opt })}
            >
              {opt}
            </OptionButton>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          <AnswerInput
            value={text}
            lang="fr"
            onChange={(v) => setResponse({ kind: 'text', value: v })}
            onSubmit={onSubmit}
            disabled={status !== 'answering'}
            placeholder="Type what you heard…"
          />
          <AccentBar
            disabled={status !== 'answering'}
            onInsert={(ch) => setResponse({ kind: 'text', value: text + ch })}
          />
        </div>
      )}

      {status !== 'answering' && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center text-sm text-lilac-dim"
        >
          {exercise.translation}
        </motion.p>
      )}
    </div>
  );
}

/* ----------------------------------------------------------------- Word bank */

export function WordBank({
  exercise,
  status,
  response,
  setResponse,
}: Common & { exercise: WordBankExercise }) {
  const allTiles = useMemo(
    () => buildTiles(exercise.answer, exercise.distractorTiles),
    [exercise.id, exercise.answer, exercise.distractorTiles],
  );

  const picked = response.kind === 'tiles' ? response.value : [];

  // Tiles are tracked by index so duplicate words ("de", "de") stay independent.
  const [pickedIdx, setPickedIdx] = useState<number[]>([]);

  const pick = (idx: number) => {
    if (status !== 'answering') return;
    sfx.select();
    const next = [...pickedIdx, idx];
    setPickedIdx(next);
    setResponse({ kind: 'tiles', value: next.map((i) => allTiles[i]) });
  };

  const unpick = (position: number) => {
    if (status !== 'answering') return;
    sfx.deselect();
    const next = pickedIdx.filter((_, i) => i !== position);
    setPickedIdx(next);
    setResponse({ kind: 'tiles', value: next.map((i) => allTiles[i]) });
  };

  const toTarget = exercise.direction === 'native-target';
  const language = useLanguageName();

  return (
    <div className="space-y-7">
      <Instruction>
        {toTarget ? `Build this sentence in ${language}` : 'Build the English sentence'}
      </Instruction>

      {exercise.audio ? (
        <TargetPrompt text={exercise.prompt} audio={exercise.audio} />
      ) : (
        <p className="font-display text-2xl font-extrabold text-cream sm:text-3xl">{exercise.prompt}</p>
      )}

      {/* --- answer tray --- */}
      <div
        className="min-h-[5.5rem] rounded-2xl border-2 border-dashed border-surface-3 bg-ink-2/40 p-3"
        aria-label="Your sentence"
      >
        <div className="flex flex-wrap gap-2">
          <AnimatePresence mode="popLayout">
            {picked.map((word, i) => (
              <WordTile
                key={`${pickedIdx[i]}-${i}`}
                word={word}
                disabled={status !== 'answering'}
                state={status === 'wrong' ? 'wrong' : status === 'correct' ? 'correct' : 'idle'}
                onClick={() => unpick(i)}
              />
            ))}
          </AnimatePresence>
          {picked.length === 0 && (
            <span className="px-2 py-2.5 text-lg text-lilac-dim/50">Tap the words below…</span>
          )}
        </div>
      </div>

      {/* --- tile bank --- */}
      <div className="flex flex-wrap gap-2">
        {allTiles.map((word, idx) =>
          pickedIdx.includes(idx) ? (
            <WordTile key={idx} word={word} ghost />
          ) : (
            <WordTile key={idx} word={word} disabled={status !== 'answering'} onClick={() => pick(idx)} />
          ),
        )}
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Fill blank */

export function FillBlank({
  exercise,
  status,
  response,
  setResponse,
  onSubmit,
}: Common & { exercise: FillBlankExercise }) {
  const options = useMemo(
    () => (exercise.choices ? [...exercise.choices] : []),
    [exercise.id, exercise.choices],
  );
  const selected = response.kind === 'choice' ? response.value : '';
  const typed = response.kind === 'text' ? response.value : '';

  const filled = status !== 'answering' ? exercise.answer : exercise.choices ? selected : typed;
  const [before, after] = exercise.sentence.split('___');

  return (
    <div className="space-y-7">
      <Instruction>Fill in the blank</Instruction>

      <div className="rounded-2xl border-2 border-surface-3 bg-surface p-6">
        <p className="font-display text-2xl leading-relaxed font-extrabold text-cream sm:text-3xl">
          <TappableText text={before} />
          <motion.span
            key={filled || 'blank'}
            initial={{ scale: 0.85, opacity: 0.4 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 500, damping: 24 }}
            className={[
              'mx-1 inline-block min-w-[4.5rem] rounded-lg border-b-4 px-2 pb-0.5 text-center',
              status === 'correct'
                ? 'border-mint-500 text-mint-300'
                : status === 'wrong'
                  ? 'border-coral-500 text-mint-300'
                  : filled
                    ? 'border-sky-500 text-sky-400'
                    : 'border-surface-3 text-lilac-dim',
            ].join(' ')}
          >
            {/* Non-breaking spaces as escapes, not literals: they are invisible
                in source and do not survive a careless re-encode of this file. */}
            {filled || '\u00A0\u00A0\u00A0'}
          </motion.span>
          <TappableText text={after} />
        </p>
        <div className="mt-4 flex items-center gap-3">
          {exercise.audio && <AudioButton text={exercise.audio} size="sm" />}
          <p className="text-sm text-lilac-dim">{exercise.translation}</p>
        </div>
      </div>

      {exercise.choices ? (
        <div className="grid gap-3 sm:grid-cols-3">
          {options.map((opt, i) => (
            <OptionButton
              key={opt}
              index={i}
              state={optionState(opt, selected, exercise.answer, status)}
              disabled={status !== 'answering'}
              onClick={() => setResponse({ kind: 'choice', value: opt })}
              className="text-center"
            >
              <span className="block w-full text-center">{opt}</span>
            </OptionButton>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          <AnswerInput
            value={typed}
            lang="fr"
            onChange={(v) => setResponse({ kind: 'text', value: v })}
            onSubmit={onSubmit}
            disabled={status !== 'answering'}
            placeholder="Type the missing word…"
          />
          <AccentBar
            disabled={status !== 'answering'}
            onInsert={(ch) => setResponse({ kind: 'text', value: typed + ch })}
          />
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------- Free writing */

export function FreeWriting({
  exercise,
  status,
  response,
  setResponse,
  onSubmit,
}: Common & { exercise: FreeWritingExercise }) {
  const text = response.kind === 'text' ? response.value : '';
  const toTarget = exercise.direction === 'native-target';
  const language = useLanguageName();

  return (
    <div className="space-y-7">
      <Instruction>{toTarget ? `Write this in ${language}` : 'Write this in English'}</Instruction>

      {exercise.audio ? (
        <TargetPrompt text={exercise.prompt} audio={exercise.audio} />
      ) : (
        <p className="font-display text-3xl font-extrabold text-cream sm:text-4xl">{exercise.prompt}</p>
      )}

      <div className="space-y-3">
        <AnswerInput
          value={text}
          multiline
          lang={toTarget ? 'fr' : 'en'}
          onChange={(v) => setResponse({ kind: 'text', value: v })}
          onSubmit={onSubmit}
          disabled={status !== 'answering'}
          placeholder={toTarget ? `Write in ${language}…` : 'Type in English…'}
        />
        {toTarget && (
          <AccentBar
            disabled={status !== 'answering'}
            onInsert={(ch) => setResponse({ kind: 'text', value: text + ch })}
          />
        )}
      </div>
    </div>
  );
}
