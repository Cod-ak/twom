export default function RootLoading() {
  return (
    <div
      className="w-full min-h-screen bg-twom-bg text-twom-body"
      aria-busy="true"
      aria-label="Loading homepage"
    >
      {/* 1. Full-Bleed Hero Skeleton (matches HeroClient: h-[90svh] max-h-[820px]) */}
      <section className="relative h-[90svh] max-h-[820px] w-full overflow-hidden flex flex-col justify-end px-5 pb-12 bg-zinc-900">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-zinc-800/80 via-zinc-900 to-black/90 animate-pulse"
        />

        <div className="relative z-10 flex flex-col items-start gap-5">
          {/* Headline skeleton */}
          <div className="h-10 w-56 rounded-lg bg-white/20 animate-pulse" />

          {/* Liquid-glass CTA pill skeleton */}
          <div className="h-[48px] w-56 rounded-full bg-white/15 border border-white/25 backdrop-blur-md shadow-[0_8px_30px_rgba(0,0,0,0.35)] flex items-center justify-center">
            <div className="h-3 w-36 rounded-full bg-white/30 animate-pulse" />
          </div>
        </div>
      </section>

      {/* 2. Marquee Ticker Skeleton (matches h-12 border-y) */}
      <div className="w-full overflow-hidden border-y border-twom-border/50 bg-twom-bg flex items-center h-12 px-5 gap-10">
        {[140, 140, 140].map((w, idx) => (
          <div
            key={idx}
            className="h-3 rounded-full bg-zinc-300/75 animate-pulse shrink-0"
            style={{ width: `${w}px` }}
          />
        ))}
      </div>

      {/* 3. Featured Pieces Horizontal Carousel Skeleton (76% width bone-glass cards) */}
      <section className="w-full px-4 pt-6 pb-4">
        <div className="flex items-stretch gap-4 overflow-hidden -mx-4 px-4 pb-2">
          {[0, 1].map((i) => (
            <div
              key={i}
              className="w-[76%] min-w-[76%] shrink-0 flex flex-col justify-between rounded-2xl border-2 border-black p-2.5 overflow-hidden"
              style={{
                background:
                  "linear-gradient(150deg, rgba(255, 255, 252, 0.96) 0%, rgba(246, 244, 238, 0.90) 56%, rgba(235, 230, 218, 0.94) 100%)",
              }}
            >
              <div className="aspect-[1/1.28] w-full overflow-hidden rounded-xl bg-[#e7e3d8] ring-1 ring-black/8 animate-pulse" />

              <div className="mt-2.5 mb-1.5">
                <div className="h-3.5 w-4/5 bg-zinc-300/75 rounded-full animate-pulse" />
              </div>

              <div className="flex items-center justify-between gap-1.5 mt-auto pt-1.5">
                <div className="h-4 w-20 bg-zinc-300/80 rounded-full animate-pulse" />
                <div className="w-8 h-8 rounded-full shrink-0 bg-[#ffce27]/85 shadow-[0_4px_14px_rgba(255,206,39,0.4)] animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
