"use client";

import { ScoredShoe } from "@/lib/types";
import { useCaseLabel } from "@/lib/labels";
import images from "@/data/images.json";

interface ResultCardProps {
  result: ScoredShoe;
}

// Rank = trail marker: flat color blocks, no gradients (DESIGN.md signature move 3).
const rankConfig = {
  best: {
    label: "Best Match",
    headerBg: "bg-blaze-dark",
    ringClass: "ring-2 ring-blaze/40",
  },
  great: {
    label: "Great Match",
    headerBg: "bg-woodland",
    ringClass: "ring-2 ring-woodland/30",
  },
  good: {
    label: "Good Match",
    headerBg: "bg-contour-ink",
    ringClass: "ring-1 ring-contour/50",
  },
};

export default function ResultCard({ result }: ResultCardProps) {
  const { shoe, rank, matchReasons, skipIf, selectedVariant, crossSell } = result;
  const config = rankConfig[rank];
  const imageData = images[shoe.id as keyof typeof images];

  // A waterproof answer resolves to the WP variant of the winning model —
  // the card presents ONE shoe, with the variant swapped in when selected.
  const displayName = selectedVariant ? selectedVariant.name : shoe.name;
  const pdpMens = selectedVariant ? selectedVariant.pdpMens : shoe.pdpMens;
  const pdpWomens = selectedVariant ? selectedVariant.pdpWomens : shoe.pdpWomens;
  const weightOz = selectedVariant ? selectedVariant.weightOz : shoe.weightOz;
  const unselectedWpVariant = !selectedVariant
    ? (shoe.variants ?? []).find((v) => v.type === "waterproof")
    : undefined;

  return (
    <div className={`flex flex-col overflow-hidden rounded-lg bg-card shadow-sm ${config.ringClass} transition-shadow hover:shadow-md`}>
      {/* Trail-marker header */}
      <div className={`${config.headerBg} flex items-center justify-between px-5 py-3`}>
        <span className="font-mono text-xs font-semibold uppercase tracking-[0.08em] text-white">
          {crossSell ? "Bonus Pick" : config.label}
        </span>
        <span className="font-mono text-[11px] font-medium uppercase tracking-[0.08em] text-white">
          {shoe.category === "road" ? "Road" : "Trail"}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        {/* Product Image */}
        <div className="relative mb-4 flex aspect-[4/3] items-center justify-center rounded-md bg-stone-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageData?.hero || "/fallback/placeholder.svg"}
            alt={imageData?.alt || `${shoe.name} shoe`}
            className="h-full w-full object-contain p-4"
            loading={rank === "best" ? "eager" : "lazy"}
          />
        </div>

        {/* Name & Description — fixed height so cards align below */}
        <h3 className="text-2xl font-extrabold tracking-tight text-ink">{displayName}</h3>
        <p className="mt-1 min-h-[3rem] text-sm leading-relaxed text-ink-soft">{shoe.description}</p>

        {/* Spec Grid — map data: mono values, mono labels */}
        <div className="mt-4 grid grid-cols-2 gap-2">
          {[
            { label: "Stack", value: shoe.stack },
            { label: "Drop", value: `${shoe.dropMm}mm` },
            { label: "Weight", value: `${weightOz} oz` },
            { label: "Best For", value: useCaseLabel[shoe.useCases[0]] ?? shoe.category },
          ].map((spec) => (
            <div key={spec.label} className="flex h-14 flex-col justify-center rounded-md bg-stone-100 px-3 py-2">
              <span className="font-mono text-[10px] font-medium uppercase tracking-[0.08em] text-contour-ink">{spec.label}</span>
              <p className="font-mono text-sm font-semibold capitalize leading-tight text-ink">{spec.value}</p>
            </div>
          ))}
        </div>

        {/* Match Reasons — grows to push CTA down */}
        <ul className="mt-4 flex-1 space-y-2" aria-label="Why this shoe matches">
          {matchReasons.map((reason, i) => (
            <li key={i} className="flex items-start gap-2 text-sm text-ink-soft">
              <svg className="mt-0.5 h-4 w-4 shrink-0 text-woodland" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              <span>{reason}</span>
            </li>
          ))}
        </ul>

        {/* Honest "skip it if" note */}
        {skipIf && (
          <p className="mt-3 rounded-md bg-stone-100 px-3 py-2 text-xs leading-relaxed text-ink-soft">
            <span className="font-mono font-semibold uppercase tracking-[0.08em] text-contour-ink">Skip it if </span>
            {skipIf.replace(/^skip it if\s*/i, "")}
          </p>
        )}

        {/* Waterproof variant availability note */}
        {unselectedWpVariant && (
          <p className="mt-2 text-xs text-ink-soft">
            Also available:{" "}
            <a
              href={unselectedWpVariant.pdpMens}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-blaze-deep underline-offset-2 hover:underline"
            >
              waterproof version
            </a>
          </p>
        )}

        {/* CTA Buttons — always pinned to bottom */}
        <div className="mt-5 flex gap-2">
          <a
            href={pdpMens}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 rounded-md bg-blaze-dark px-4 py-3 text-center font-bold text-white transition-colors hover:bg-blaze-deep active:scale-[0.98]"
            aria-label={`View ${displayName} Men's`}
          >
            Shop Men&apos;s
          </a>
          <a
            href={pdpWomens}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 rounded-md border-2 border-pine px-4 py-3 text-center font-bold text-pine transition-colors hover:bg-pine hover:text-stone-50 active:scale-[0.98]"
            aria-label={`View ${displayName} Women's`}
          >
            Shop Women&apos;s
          </a>
        </div>
      </div>
    </div>
  );
}
