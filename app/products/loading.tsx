export default function ProductsLoading() {
  return (
    <div
      className="w-full min-h-screen bg-twom-bg pt-[4.25rem] pb-16 px-4"
      aria-busy="true"
      aria-label="Loading products"
    >
      <div className="w-full">
        {/* 1. Row 1: Search Pill Skeleton (Left) + Sort Pill Skeleton (Right) */}
        <div className="flex items-center justify-between gap-3 h-11 mb-3.5">
          <div className="liquid-glass-pill shadow-[0_8px_30px_rgba(0,0,0,0.08)] h-11 w-[124px] px-4 rounded-full inline-flex items-center justify-center gap-2">
            <div className="w-3.5 h-3.5 rounded-full bg-zinc-400/40 animate-pulse shrink-0" />
            <div className="h-3 w-14 rounded-full bg-zinc-400/40 animate-pulse" />
          </div>

          <div className="liquid-glass-pill shadow-[0_8px_30px_rgba(0,0,0,0.08)] h-8 w-[142px] px-3.5 rounded-full inline-flex items-center justify-between gap-2 shrink-0">
            <div className="h-2.5 w-9 rounded-full bg-zinc-400/45 animate-pulse" />
            <div className="h-2.5 w-12 rounded-full bg-zinc-400/35 animate-pulse" />
            <div className="w-3 h-3 rounded-full bg-zinc-400/35 animate-pulse shrink-0" />
          </div>
        </div>

        {/* 2. Row 2: Horizontal Category Liquid Glass Pill Bar Skeleton */}
        <div className="pt-1 pb-5">
          <div className="liquid-glass-pill shadow-[0_8px_30px_rgba(0,0,0,0.08)] w-full h-11 overflow-hidden flex items-center gap-2 p-1.5 rounded-full">
            <div className="shrink-0 h-8 w-14 rounded-full bg-[#ffce27] shadow-[0_4px_14px_rgba(255,206,39,0.5)] inline-flex items-center justify-center">
              <div className="h-2.5 w-6 rounded-full bg-black/25 animate-pulse" />
            </div>
            {[84, 88, 42, 48].map((w, idx) => (
              <div
                key={idx}
                className="shrink-0 h-8 px-3 rounded-full inline-flex items-center justify-center"
              >
                <div
                  className="h-2.5 rounded-full bg-zinc-500/30 animate-pulse"
                  style={{ width: `${w}px` }}
                />
              </div>
            ))}
          </div>
        </div>

        {/* 3. Row 3: Products Grid (Locked 2-column bone-glass card skeletons) */}
        <div className="grid grid-cols-2 gap-3 items-stretch mt-1">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="relative flex flex-col justify-between w-full h-full rounded-2xl border-2 border-black p-2.5 overflow-hidden"
              style={{
                background:
                  "linear-gradient(150deg, rgba(255, 255, 252, 0.96) 0%, rgba(246, 244, 238, 0.90) 56%, rgba(235, 230, 218, 0.94) 100%)",
              }}
            >
              {/* Image Container: 1:1.28 ratio */}
              <div className="relative aspect-[1/1.28] w-full overflow-hidden rounded-xl bg-[#e7e3d8] ring-1 ring-black/8 animate-pulse" />

              {/* Product Title Skeleton */}
              <div className="mt-2.5 mb-1.5">
                <div className="h-3.5 w-4/5 bg-zinc-300/75 rounded-full animate-pulse" />
              </div>

              {/* Bottom Action Row: Price Skeleton + Signature Yellow Cart Button Skeleton */}
              <div className="flex items-center justify-between gap-1.5 mt-auto pt-1.5">
                <div className="flex flex-col gap-1">
                  <div className="h-4 w-20 bg-zinc-300/80 rounded-full animate-pulse" />
                  {i === 0 && (
                    <div className="h-2.5 w-14 bg-zinc-300/50 rounded-full animate-pulse" />
                  )}
                </div>

                <div className="w-8 h-8 rounded-full shrink-0 bg-[#ffce27]/85 shadow-[0_4px_14px_rgba(255,206,39,0.4)] animate-pulse" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
