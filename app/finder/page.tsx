import Link from "next/link";

export default function FinderLanding() {
  return (
    <div className="flex flex-col">
      {/* Hero — dark pine, contour motif, left-aligned editorial-athletic */}
      <section className="relative flex min-h-[calc(100dvh-57px)] md:min-h-[calc(100dvh-65px)] items-center overflow-hidden bg-pine">
        <div className="contour-bg absolute inset-0 opacity-[0.14]" aria-hidden="true" />

        <div className="relative mx-auto w-full max-w-4xl px-6 py-16">
          <p className="mb-6 font-mono text-xs font-medium uppercase tracking-[0.08em] text-woodland-soft">
            Topo Athletic · Shoe Finder
          </p>

          <h1 className="max-w-3xl text-5xl font-extrabold uppercase leading-[0.95] tracking-tight text-stone-50 sm:text-6xl md:text-7xl">
            The right shoe is on this map.
          </h1>

          <p className="mt-6 max-w-md text-base leading-relaxed text-stone-200 md:text-lg">
            Six questions about how and where you run. We score all{" "}
            <span className="font-mono text-woodland-soft">20</span> Topo models against your
            answers and hand you your top <span className="font-mono text-woodland-soft">3</span>.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-5">
            <Link
              href="/finder/1"
              className="group inline-flex items-center gap-2 whitespace-nowrap rounded-md bg-blaze-dark px-8 py-4 text-lg font-bold text-white transition-colors hover:bg-blaze-deep active:scale-[0.98]"
            >
              Start the finder
              <svg className="h-5 w-5 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
            <p className="font-mono text-xs uppercase tracking-[0.08em] text-stone-200/70">
              ~60 seconds
            </p>
          </div>
        </div>
      </section>

      {/* How it works — numbered mono list, not a card grid */}
      <section className="bg-stone-50 px-6 py-16 md:py-20">
        <div className="mx-auto max-w-4xl">
          <p className="mb-2 font-mono text-xs font-medium uppercase tracking-[0.08em] text-woodland">
            Route
          </p>
          <h2 className="mb-10 text-3xl font-extrabold tracking-tight text-ink md:text-4xl">
            How it works
          </h2>
          <ol className="divide-y divide-stone-200 border-y border-stone-200">
            {[
              { num: "01", title: "Answer six questions", desc: "Activity, terrain, cushion, and fit — the quiz branches to match your route." },
              { num: "02", title: "Every shoe gets scored", desc: "A filter-then-rank engine runs the full 20-shoe catalog against your answers." },
              { num: "03", title: "Compare your top 3", desc: "Full specs side by side, honest “skip it if” notes, and direct shop links." },
            ].map((step) => (
              <li key={step.num} className="flex items-baseline gap-6 py-6">
                <span className="font-mono text-sm font-semibold text-blaze-deep">{step.num}</span>
                <div>
                  <h3 className="text-lg font-bold text-ink">{step.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-ink-soft">{step.desc}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Why Topo — spec-sheet rows on dark pine */}
      <section className="relative overflow-hidden bg-pine px-6 py-16 md:py-20">
        <div className="contour-bg absolute inset-0 opacity-[0.08]" aria-hidden="true" />
        <div className="relative mx-auto max-w-4xl">
          <p className="mb-2 font-mono text-xs font-medium uppercase tracking-[0.08em] text-woodland-soft">
            Field notes
          </p>
          <h2 className="mb-10 text-3xl font-extrabold tracking-tight text-stone-50 md:text-4xl">
            Why Topo Athletic
          </h2>
          <dl className="divide-y divide-stone-50/10 border-y border-stone-50/10">
            {[
              { term: "Anatomical toe box", desc: "Room for natural toe splay without excess bulk." },
              { term: "Low 0–5mm drop", desc: "Promotes natural running form and foot mechanics." },
              { term: "Trail to road", desc: "Purpose-built shoes for every surface you run on." },
            ].map((row) => (
              <div key={row.term} className="grid gap-1 py-5 sm:grid-cols-[220px_1fr] sm:gap-6">
                <dt className="font-mono text-sm font-semibold uppercase tracking-[0.04em] text-woodland-soft">
                  {row.term}
                </dt>
                <dd className="text-sm leading-relaxed text-stone-200">{row.desc}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </div>
  );
}
