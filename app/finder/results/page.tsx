"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ResultCard from "@/components/ResultCard";
import ComparisonTable from "@/components/ComparisonTable";
import { useQuizStore } from "@/lib/store";
import { matchShoes } from "@/lib/matching-engine";
import { activityLabel, whyParagraph } from "@/lib/labels";
import { ScoredShoe, Shoe } from "@/lib/types";
import catalog from "@/data/catalog.json";

function humanize(value: string | null): string {
  if (!value) return "—";
  return value === "not_sure" ? "Not sure" : value.replace(/_/g, " ");
}

export default function ResultsPage() {
  const router = useRouter();
  const { answers, reset } = useQuizStore();
  const [results, setResults] = useState<ScoredShoe[]>([]);
  const [loading, setLoading] = useState(true);

  // Safety reset: ensure body styles are clean when arriving at results
  useEffect(() => {
    document.body.style.overflow = "";
    const footer = document.querySelector("footer");
    if (footer) (footer as HTMLElement).style.display = "";
  }, []);

  useEffect(() => {
    if (!answers.activity) {
      router.push("/finder");
      return;
    }

    const matched = matchShoes(answers, catalog as Shoe[]);
    setResults(matched);
    setLoading(false);
  }, [answers, router]);

  const handleRetake = () => {
    reset();
    router.push("/finder/1");
  };

  if (loading) {
    return (
      <div className="contour-bg flex min-h-[70vh] items-center justify-center bg-pine">
        <div className="text-center">
          <div className="mb-4 inline-block h-12 w-12 animate-spin rounded-full border-4 border-stone-50/30 border-t-blaze" role="status" aria-label="Finding your matches" />
          <p className="text-xl font-bold text-stone-50">Scoring the catalog...</p>
          <p className="mt-1 font-mono text-sm text-stone-200/70">20 shoes against your answers</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Results Header */}
      <section className="relative overflow-hidden bg-pine px-6 py-12 md:py-16">
        <div className="contour-bg absolute inset-0 opacity-[0.1]" aria-hidden="true" />
        <div className="relative mx-auto max-w-4xl">
          <p className="mb-3 font-mono text-xs font-medium uppercase tracking-[0.08em] text-woodland-soft">
            Route complete
          </p>
          <h1 className="text-4xl font-extrabold uppercase tracking-tight text-stone-50 md:text-5xl">
            Your top matches
          </h1>
          <p className="mt-3 max-w-lg text-lg text-stone-200">
            Scored against your answers — specs, honest caveats, and shop links below.
          </p>
        </div>
      </section>

      {/* Result Cards */}
      <section className="mx-auto max-w-6xl px-4 pt-8 md:px-6">
        <div className="grid items-stretch gap-6 lg:grid-cols-3">
          {results.map((result) => (
            <ResultCard key={result.shoe.id} result={result} />
          ))}
        </div>
      </section>

      {/* Comparison Table */}
      <section className="mx-auto max-w-6xl px-4 py-12 md:px-6">
        <h2 className="mb-4 text-2xl font-extrabold tracking-tight text-ink md:text-3xl">
          Side-by-side comparison
        </h2>
        <div className="overflow-hidden rounded-lg border border-stone-200 bg-card shadow-sm">
          <ComparisonTable results={results} />
        </div>
      </section>

      {/* Why These Matches */}
      <section className="bg-pine px-6 py-16 md:py-20">
        <div className="mx-auto max-w-4xl">
          <h2 className="mb-4 text-2xl font-extrabold tracking-tight text-stone-50 md:text-3xl">
            Why these matches
          </h2>
          <p className="text-base leading-relaxed text-stone-200">{whyParagraph(answers)}</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {[
              { label: "Activity", value: answers.activity ? activityLabel[answers.activity] : "—" },
              { label: "Cushion", value: humanize(answers.cushion) },
              {
                label: answers.activity === "everyday" || answers.activity === "recovery" ? "Fit" : "Support",
                value:
                  answers.activity === "everyday" || answers.activity === "recovery"
                    ? humanize(answers.fit)
                    : humanize(answers.support),
              },
            ].map((item) => (
              <div key={item.label} className="rounded-md border border-stone-50/10 bg-stone-50/5 p-4">
                <span className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-woodland-soft">{item.label}</span>
                <p className="mt-1 font-mono text-lg font-semibold capitalize text-stone-50">{item.value}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Actions */}
      <section className="px-6 py-16 text-center md:py-20">
        <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
          <button
            onClick={handleRetake}
            className="rounded-md border-2 border-pine px-6 py-3 font-bold text-pine transition-colors hover:bg-pine hover:text-stone-50 active:scale-[0.98]"
          >
            Retake Quiz
          </button>
          <a
            href="https://www.topoathletic.com"
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-md bg-blaze-dark px-6 py-3 font-bold text-white transition-colors hover:bg-blaze-deep active:scale-[0.98]"
          >
            Shop All Topo Shoes
          </a>
        </div>
      </section>
    </div>
  );
}
