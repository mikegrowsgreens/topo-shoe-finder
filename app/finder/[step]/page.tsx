"use client";

import { useRouter, useParams } from "next/navigation";
import { useCallback, useRef, useEffect } from "react";
import QuizQuestionComponent from "@/components/QuizQuestion";
import { useQuizStore } from "@/lib/store";
import { getQuestionPath, stepLabelFor } from "@/lib/questions";
import { QuizAnswers } from "@/lib/types";

export default function QuizStepPage() {
  const router = useRouter();
  const params = useParams();
  const stepNum = parseInt(params.step as string, 10);
  const autoAdvanceTimer = useRef<NodeJS.Timeout | null>(null);

  const { answers, setAnswer } = useQuizStore();

  // The path is dynamic: it depends on the chosen activity branch.
  const path = getQuestionPath(answers);
  const totalSteps = path.length;
  const question = path[stepNum - 1];

  const goNext = useCallback(() => {
    // Reset body styles before navigating away
    document.body.style.overflow = "";
    const footer = document.querySelector("footer");
    if (footer) (footer as HTMLElement).style.display = "";

    // Recompute the path from the store at navigation time — answering Q1
    // may have just switched branches (and thus the path length).
    const freshPath = getQuestionPath(useQuizStore.getState().answers);
    if (stepNum < freshPath.length) {
      router.push(`/finder/${stepNum + 1}`);
    } else {
      router.push("/finder/results");
    }
  }, [stepNum, router]);

  const handleSelect = useCallback(
    (value: string) => {
      if (!question) return;

      if (question.multiSelect) {
        const currentPriorities = answers.priorities || [];
        const maxSelections = question.maxSelections || 2;

        if (currentPriorities.includes(value)) {
          setAnswer("priorities", currentPriorities.filter((v) => v !== value));
        } else if (currentPriorities.length < maxSelections) {
          setAnswer("priorities", [...currentPriorities, value]);
        }
      } else {
        setAnswer(question.id as keyof QuizAnswers, value as never);

        if (autoAdvanceTimer.current) clearTimeout(autoAdvanceTimer.current);
        autoAdvanceTimer.current = setTimeout(() => {
          goNext();
        }, 400);
      }
    },
    [question, answers.priorities, setAnswer, goNext]
  );

  const handleBack = useCallback(() => {
    if (autoAdvanceTimer.current) clearTimeout(autoAdvanceTimer.current);
    if (stepNum > 1) {
      router.push(`/finder/${stepNum - 1}`);
    } else {
      // Reset body styles before leaving quiz
      document.body.style.overflow = "";
      const footer = document.querySelector("footer");
      if (footer) (footer as HTMLElement).style.display = "";
      router.push("/finder");
    }
  }, [stepNum, router]);

  // Clear pending auto-advance if the user navigates away mid-timer
  useEffect(() => {
    return () => {
      if (autoAdvanceTimer.current) clearTimeout(autoAdvanceTimer.current);
    };
  }, []);

  // Hide footer on quiz pages
  useEffect(() => {
    const footer = document.querySelector("footer");
    if (footer) (footer as HTMLElement).style.display = "none";
    document.body.style.overflow = "";
    return () => {
      if (footer) (footer as HTMLElement).style.display = "";
      document.body.style.overflow = "";
    };
  }, []);

  if (!question || stepNum < 1 || stepNum > totalSteps) {
    router.push("/finder");
    return null;
  }

  const currentValue = question.multiSelect
    ? answers.priorities
    : answers[question.id as keyof QuizAnswers];

  const hasSelection = question.multiSelect
    ? (answers.priorities || []).length > 0
    : currentValue !== null && currentValue !== undefined;

  const progressPercent = (stepNum / totalSteps) * 100;
  const isLastStep = stepNum === totalSteps;
  const prevLabel = stepNum > 1 ? stepLabelFor[path[stepNum - 2].id] : "";
  const nextLabel = stepNum < totalSteps ? stepLabelFor[path[stepNum].id] : "";

  return (
    <div className="contour-bg relative flex min-h-[calc(100dvh-57px)] md:min-h-[calc(100dvh-65px)] flex-col bg-pine bg-blend-soft-light">
      {/* Progress Bar */}
      <div className="shrink-0 px-6 pt-4">
        <p className="mb-2 text-center font-mono text-xs font-medium uppercase tracking-[0.08em] text-woodland-soft">
          {stepLabelFor[question.id]}
        </p>
        <div className="mx-auto h-2 max-w-2xl overflow-hidden rounded-full bg-stone-50/10">
          <div
            className="h-full rounded-full bg-blaze transition-all duration-500 ease-out"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Main Content — vertically centered */}
      <div className="flex flex-1 items-center justify-center px-4 py-6">
        {/* Side Nav: Back */}
        <div className="hidden w-24 shrink-0 md:flex md:flex-col md:items-start md:pl-4">
          {stepNum > 1 && (
            <button
              onClick={handleBack}
              className="group flex flex-col items-start text-stone-200/70 hover:text-stone-50 transition-colors"
              aria-label="Go to previous question"
            >
              <svg className="h-6 w-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
              <span className="text-xs font-medium">{prevLabel}</span>
              <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-stone-200/70">Back</span>
            </button>
          )}
        </div>

        {/* Quiz Content */}
        <div className="w-full max-w-xl">
          <QuizQuestionComponent
            question={question}
            selectedValue={currentValue as string | string[] | null}
            onSelect={handleSelect}
          />

          {/* Multi-select continue button */}
          {question.multiSelect && (
            <div className="mt-6 text-center">
              <button
                onClick={goNext}
                disabled={!hasSelection}
                className="inline-flex items-center gap-2 rounded-md bg-blaze-dark px-8 py-3 text-base font-bold text-white transition-colors hover:bg-blaze-deep disabled:opacity-40 disabled:cursor-not-allowed"
                aria-label={isLastStep ? "See my results" : "Continue"}
              >
                {isLastStep ? "See My Results" : "Continue"}
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>
          )}

          {/* Mobile back button */}
          <div className="mt-6 text-center md:hidden">
            {stepNum > 1 && (
              <button
                onClick={handleBack}
                className="inline-flex items-center gap-1 text-sm text-stone-200/60 hover:text-stone-200 transition-colors"
                aria-label="Go to previous question"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                </svg>
                Back
              </button>
            )}
          </div>
        </div>

        {/* Side Nav: Next */}
        <div className="hidden w-24 shrink-0 md:flex md:flex-col md:items-end md:pr-4">
          {stepNum < totalSteps && (
            <div className="flex flex-col items-end text-stone-200/60">
              <svg className="h-6 w-6 mb-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
              <span className="text-xs font-medium">{nextLabel}</span>
              <span className="font-mono text-[10px] uppercase tracking-[0.08em]">Next</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
