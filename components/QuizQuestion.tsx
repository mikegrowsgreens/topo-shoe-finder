"use client";

import { QuizQuestion as QuizQuestionType, QuizOption } from "@/lib/types";

interface QuizQuestionProps {
  question: QuizQuestionType;
  selectedValue: string | string[] | null;
  onSelect: (value: string) => void;
}

function OptionCard({
  option,
  isSelected,
  onSelect,
  multiSelect,
  compact,
}: {
  option: QuizOption;
  isSelected: boolean;
  onSelect: () => void;
  multiSelect?: boolean;
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      role={multiSelect ? "checkbox" : "radio"}
      aria-checked={isSelected}
      onClick={onSelect}
      className={`
        w-full rounded-md border text-center transition-colors duration-200 ease-out
        focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blaze focus-visible:ring-offset-2 focus-visible:ring-offset-pine
        ${compact ? "px-5 py-3" : "px-6 py-4"}
        ${
          isSelected
            ? "border-blaze bg-blaze/15 text-stone-50"
            : "border-stone-50/20 bg-stone-50/5 text-stone-50 hover:border-stone-50/40 hover:bg-stone-50/10"
        }
      `}
    >
      <span className={`font-semibold ${compact ? "text-base" : "text-lg"}`}>{option.label}</span>
    </button>
  );
}

export default function QuizQuestion({ question, selectedValue, onSelect }: QuizQuestionProps) {
  const isOptionSelected = (value: string): boolean => {
    if (question.multiSelect && Array.isArray(selectedValue)) {
      return selectedValue.includes(value);
    }
    return selectedValue === value;
  };

  const compact = question.options.length > 3;

  return (
    <div role="group" aria-labelledby={`question-${question.id}`}>
      <div className="mb-6 text-center">
        <h2
          id={`question-${question.id}`}
          className="text-2xl font-extrabold tracking-tight text-stone-50 sm:text-3xl"
        >
          {question.title}
        </h2>
        {question.subtitle && (
          <p className="mt-2 text-sm text-stone-200/80">{question.subtitle}</p>
        )}
      </div>

      <div className="mx-auto flex max-w-xl flex-col gap-2">
        {question.options.map((option) => (
          <OptionCard
            key={option.value}
            option={option}
            isSelected={isOptionSelected(option.value)}
            onSelect={() => onSelect(option.value)}
            multiSelect={question.multiSelect}
            compact={compact}
          />
        ))}
      </div>
    </div>
  );
}
