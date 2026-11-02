"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState, useTransition } from "react";
import { FormMessage } from "@/components/ui/FormMessage";
import { HeartBar } from "@/components/ui/HeartBar";
import { PixelPanel } from "@/components/ui/PixelPanel";
import { XpBar } from "@/components/ui/XpBar";
import { GAME_CONFIG } from "@/config/game";
import { routes } from "@/config/routes";
import type { ActionError } from "@/lib/action-result";
import { getMode } from "@/lib/game/modes";
import { formatScore } from "@/lib/utils";
import type { AnswerResult, OptionId, PlayState, PublicQuestion } from "@/types/domain";
import { submitAnswer } from "../actions";
import { AnswerFeedback } from "./AnswerFeedback";
import { QuestionCard } from "./QuestionCard";
import { QuestionTimer } from "./QuestionTimer";
import { YouDiedScreen } from "./YouDiedScreen";

/**
 * The client game loop. It renders straight from the `state` prop (never copied into useState), so
 * router.refresh() brings in the next question. Only UI state lives here, and it resets per question
 * because the round is keyed by question id.
 */
export function PlayScreen({ state }: { state: PlayState }) {
  const mode = getMode(state.mode);
  if (!state.question) return null;
  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-5">
      <PixelPanel variant="dark" as="div" className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[10px] uppercase opacity-70">{mode?.label ?? state.mode} mode</p>
            <h1 className="font-pixel text-xs leading-relaxed sm:text-sm">{state.quiz.title}</h1>
          </div>
          <p className="text-sm text-gold text-shadow-pixel">{formatScore(state.score)} XP</p>
        </div>
        <XpBar value={state.answeredCount} max={state.total} label="Question progress" />
      </PixelPanel>
      <QuestionRound key={state.question.id} state={state} question={state.question} />
    </div>
  );
}

function QuestionRound({ state, question }: { state: PlayState; question: PublicQuestion }) {
  const router = useRouter();
  const [selected, setSelected] = useState<OptionId | null>(null);
  const [result, setResult] = useState<AnswerResult | null>(null);
  const [error, setError] = useState<ActionError | null>(null);
  const [pending, startTransition] = useTransition();
  const locked = pending || result !== null;

  const answer = useCallback(
    (optionId: OptionId | null) => {
      if (locked) return;
      setSelected(optionId);
      setError(null);
      startTransition(async () => {
        const response = await submitAnswer({
          attemptId: state.attemptId,
          questionId: question.id,
          optionId,
        });
        if (!response.ok) {
          if (response.error.code === "CONFLICT" || response.error.code === "ATTEMPT_CLOSED") {
            router.refresh(); // the server already moved on; resync
            return;
          }
          setSelected(null);
          setError(response.error);
          return;
        }
        setResult(response.data);
        if (response.data.status === "died") return; // the You Died screen takes over
        setTimeout(() => {
          if (response.data.status === "finished") router.push(routes.results(state.attemptId));
          else router.refresh();
        }, GAME_CONFIG.timer.feedbackDelayMs);
      });
    },
    [locked, question.id, router, state.attemptId],
  );

  const lives = result ? result.livesRemaining : state.livesRemaining;
  const heartLost =
    result !== null &&
    state.livesRemaining !== null &&
    result.livesRemaining !== null &&
    result.livesRemaining < state.livesRemaining;

  return (
    <PixelPanel variant="dark" as="div" className="flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs uppercase opacity-80">
          Question {question.index + 1} / {state.total}
        </p>
        <HeartBar lives={lives} maxLives={state.maxLives} />
      </div>
      {state.timeLimitMs !== null && state.remainingMs !== null ? (
        <QuestionTimer
          timeLimitMs={state.timeLimitMs}
          remainingMs={state.remainingMs}
          paused={locked}
          onExpire={() => answer(null)}
        />
      ) : null}
      <QuestionCard
        question={question}
        selected={selected}
        locked={locked}
        verdict={result ? (result.isCorrect ? "correct" : "wrong") : null}
        onAnswer={answer}
      />
      {result ? <AnswerFeedback result={result} heartLost={heartLost} /> : null}
      {result?.status === "finished" ? (
        <p className="text-center text-xs text-gold" role="status">
          Quiz complete! Loading your results…
        </p>
      ) : null}
      <FormMessage error={error} />
      {result?.status === "died" ? (
        <YouDiedScreen
          attemptId={state.attemptId}
          quizId={state.quiz.id}
          mode={state.mode}
          score={result.score}
        />
      ) : null}
    </PixelPanel>
  );
}
