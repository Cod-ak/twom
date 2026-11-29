"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { Product } from "@/lib/types";
import { formatNaira } from "@/lib/utils";
import { useUIStore } from "@/lib/ui-store";

interface ProductCardProps {
  product: Product & {
    originalPrice?: number;
    saveBadge?: string;
  };
  isNew?: boolean;
  eager?: boolean;
}

export default function ProductCard({ product, isNew, eager }: ProductCardProps) {
  const openQuickBuy = useUIStore((state) => state.openQuickBuy);

  const stock =
    typeof product.stock_quantity === "number" ? product.stock_quantity : 999;
  const isOutOfStock = stock <= 0;

  // Automated "NEW" badge logic:
  // 1. Explicit prop `isNew` (if passed as boolean)
  // 2. Database boolean `product.is_new`
  // 3. Fallback: created within the last 14 days (safe hydration / compiler-pure check)
  const isItemNew = useSyncExternalStore(
    () => () => {},
    () => {
      if (typeof isNew === "boolean") return isNew;
      if (typeof product.is_new === "boolean") return product.is_new;
      if (product.created_at) {
        const createdTime = new Date(product.created_at).getTime();
        if (!Number.isNaN(createdTime)) {
          const FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000;
          return Date.now() - createdTime <= FOURTEEN_DAYS_MS;
        }
      }
      return false;
    },
    () => {
      if (typeof isNew === "boolean") return isNew;
      if (typeof product.is_new === "boolean") return product.is_new;
      return false;
    },
  );

  const handleQuickBuy = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    openQuickBuy(product);
  };

  const productHref = `/products/${product.slug || product.id}`;

  return (
    <div
      className="group relative flex flex-col justify-between w-full h-full rounded-2xl border-2 border-black p-2.5 overflow-hidden backdrop-blur-md transition-transform duration-300"
      style={{
        background:
          "linear-gradient(150deg, rgba(255, 255, 252, 0.96) 0%, rgba(246, 244, 238, 0.90) 56%, rgba(235, 230, 218, 0.94) 100%)",
        boxShadow: [
          "inset 0 1.5px 0 0 rgba(255, 255, 255, 0.98)",
          "inset 1px 0 0 0 rgba(255, 255, 255, 0.85)",
          "inset 0 -1.5px 2px 0 rgba(255, 254, 249, 0.72)",
          "inset 0 0 12px 3px rgba(226, 220, 205, 0.68)",
          "inset 0 -6px 16px -2px rgba(205, 198, 180, 0.42)",
          "inset 0 0 2px 1px rgba(17, 17, 17, 0.05)",
          "0 6px 22px rgba(17, 17, 26, 0.06)",
        ].join(", "),
      }}
    >
      {/* Subtle diagonal bone-glass sheen inside the black border */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit]"
        style={{
          background:
            "linear-gradient(135deg, rgba(255, 255, 255, 0.55) 0%, transparent 44%, transparent 64%, rgba(242, 238, 226, 0.38) 100%)",
        }}
      />

      {/* Luminous inner glass rim highlight */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] p-[2px]"
        style={{
          background:
            "linear-gradient(150deg, rgba(255, 255, 255, 0.92), rgba(246, 245, 241, 0.25) 45%, rgba(230, 225, 211, 0.2) 65%, rgba(255, 253, 245, 0.65))",
          WebkitMask:
            "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMaskComposite: "xor",
          mask: "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          maskComposite: "exclude",
        }}
      />

      {/* Image container: 1:1.28 mobile editorial ratio */}
      <div className="relative z-[1] aspect-[1/1.28] w-full overflow-hidden rounded-xl bg-[#efede6] ring-1 ring-black/8 isolate">
        <Link
          href={productHref}
          className="relative block w-full h-full cursor-pointer"
        >
          {product.image_url ? (
            <Image
              src={product.image_url}
              alt={product.name}
              fill
              sizes="220px"
              loading={eager ? "eager" : undefined}
              className={`object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out ${
                isOutOfStock ? "opacity-60 grayscale-30" : ""
              }`}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-xs uppercase tracking-widest text-zinc-400">
              No Image
            </div>
          )}
        </Link>

        {/* Vertical Ribbon Badge in Top-Right Position: SOLD OUT overrides NEW */}
        {isOutOfStock ? (
          <span className="pointer-events-none absolute top-0 right-3 z-10 inline-flex items-center justify-center bg-[#222222] border border-white/15 text-white text-[9px] font-black tracking-[0.2em] px-1 pt-1.5 pb-2.5 rounded-b-full rounded-t-none [writing-mode:vertical-rl] select-none uppercase shadow-sm">
            SOLD OUT
          </span>
        ) : isItemNew ? (
          <span className="pointer-events-none absolute top-0 right-3 z-10 inline-flex items-center justify-center bg-[#ffce27] border border-black/20 text-black text-[10px] font-black tracking-[0.2em] px-1.5 pt-1.5 pb-2 rounded-b-full rounded-t-none [writing-mode:vertical-rl] select-none uppercase shadow-xs">
            NEW
          </span>
        ) : null}
      </div>

      {/* Product Title */}
      <Link
        href={productHref}
        className="relative z-[1] hover:opacity-75 transition-opacity block mt-2 mb-1"
      >
        <h3 className="text-xs font-bold text-black leading-snug line-clamp-1 tracking-tight">
          {product.name}
        </h3>
      </Link>

      {/* Bottom Action Row: Bold Price (Left) + Signature Yellow Cart Button (Right) */}
      <div className="relative z-[1] flex items-center justify-between gap-1.5 mt-auto pt-1.5">
        <div className="flex flex-col min-w-0">
          <span className="text-sm font-black text-black tracking-tight leading-none truncate">
            {formatNaira(product.price)}
          </span>
          {product.originalPrice && product.originalPrice > product.price ? (
            <span className="text-zinc-400 line-through text-[10px] font-semibold mt-0.5 truncate">
              {formatNaira(product.originalPrice)}
            </span>
          ) : null}
        </div>

        <button
          type="button"
          disabled={isOutOfStock}
          onClick={handleQuickBuy}
          aria-label={
            isOutOfStock
              ? `${product.name} is sold out`
              : `Quick buy ${product.name}`
          }
          className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all touch-manipulation cursor-pointer ${
            isOutOfStock
              ? "bg-zinc-200 text-zinc-400 cursor-not-allowed"
              : "bg-[#ffce27] text-black shadow-[0_4px_14px_rgba(255,206,39,0.5)] hover:scale-105 active:scale-95"
          }`}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="pointer-events-none"
          >
            <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <path d="M16 10a4 4 0 0 1-8 0" />
          </svg>
        </button>
      </div>
    </div>
  );
}
