"use client";

import { useEffect, useState, useRef, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { useUIStore } from "@/lib/ui-store";
import { useCartStore } from "@/lib/store";
import { formatNaira } from "@/lib/utils";
import { useScrollLock } from "@/lib/scroll-lock";
import {
  FIT_OPTIONS,
  type FitOption,
  getCategorySizingConfig,
  formatCartSizeLabel,
  buildVariantSku,
} from "@/lib/sizing";
import SizeChartTable from "@/components/SizeChartTable";

export default function QuickBuySheet() {
  const pathname = usePathname();
  const isLockedMobile = !pathname?.startsWith("/admin");
  const { isQuickBuyOpen, quickBuyProduct, closeQuickBuy, openCart } =
    useUIStore();
  const addItem = useCartStore((state) => state.addItem);

  const [selectedFit, setSelectedFit] = useState<FitOption>("Regular Fit");
  const [selectedSize, setSelectedSize] = useState<string>("S");
  const [showSizeChart, setShowSizeChart] = useState(false);

  // Hydration safety for Next.js / React 19
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  const [shouldRender, setShouldRender] = useState(isQuickBuyOpen);

  if (isQuickBuyOpen && !shouldRender) {
    setShouldRender(true);
  }

  // Lock background scroll when Quick Buy sheet is open
  useScrollLock("quickbuy", isQuickBuyOpen);

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isQuickBuyOpen) {
        closeQuickBuy();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isQuickBuyOpen, closeQuickBuy]);

  // GSAP animation refs
  const overlayRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!shouldRender) return;

      if (isQuickBuyOpen) {
        // Animate In — enable overlay pointer-events so tap-to-close works
        gsap.set(overlayRef.current, { pointerEvents: "auto" });
        gsap.to(overlayRef.current, {
          opacity: 1,
          duration: 0.25,
          ease: "power2.out",
        });
        gsap.fromTo(
          sheetRef.current,
          { y: "100%", opacity: 0 },
          {
            y: "0%",
            opacity: 1,
            duration: 0.35,
            ease: "power3.out",
          },
        );
      } else {
        // Animate Out — disable overlay immediately so it stops blocking touches
        gsap.set(overlayRef.current, { pointerEvents: "none" });
        gsap.to(overlayRef.current, {
          opacity: 0,
          duration: 0.2,
          ease: "power2.in",
        });
        gsap.to(sheetRef.current, {
          y: "100%",
          opacity: 0,
          duration: 0.25,
          ease: "power3.in",
          onComplete: () => setShouldRender(false),
        });
      }
    },
    { dependencies: [isQuickBuyOpen, shouldRender] },
  );

  if (!mounted || !shouldRender || !quickBuyProduct) return null;

  const sizingConfig = getCategorySizingConfig(quickBuyProduct.category);
  const effectiveSize = sizingConfig.sizes.includes(selectedSize)
    ? selectedSize
    : sizingConfig.defaultSize;
  const effectiveFit = sizingConfig.supportsFit ? selectedFit : null;

  const isLogoPlaceholder =
    !quickBuyProduct.image_url ||
    quickBuyProduct.image_url.includes("TWOM.png") ||
    quickBuyProduct.image_url.includes("Twom.png");

  const handleAddToCart = () => {
    // 1. Add product to cart with chosen size & fit
    addItem(
      quickBuyProduct,
      formatCartSizeLabel(effectiveSize, effectiveFit),
    );

    // 2. Close quick buy sheet
    closeQuickBuy();

    // 3. Immediately slide open the Cart Drawer
    openCart();
  };

  const dynamicSku = buildVariantSku(
    quickBuyProduct.sku,
    quickBuyProduct.category,
    effectiveSize,
    effectiveFit,
  );

  return (
    <div
      className={
        isLockedMobile
          ? "fixed inset-y-0 inset-x-0 mx-auto max-w-[430px] z-110 flex items-end justify-center p-0 overflow-hidden"
          : "fixed inset-0 z-110 flex items-end sm:items-center justify-center p-0 sm:p-4"
      }
    >
      {/* Blurred Dark Backdrop */}
      <div
        ref={overlayRef}
        onClick={closeQuickBuy}
        onTouchEnd={(e) => { e.preventDefault(); closeQuickBuy(); }}
        className="absolute inset-0 bg-black/60 opacity-0 backdrop-blur-xs transition-opacity cursor-pointer pointer-events-none"
        aria-hidden="true"
      />

      {/* Slide-Up Bottom Sheet Panel */}
      <div
        ref={sheetRef}
        data-lenis-prevent
        role="dialog"
        aria-modal="true"
        aria-label={`Quick add ${quickBuyProduct.name}`}
        className={
          isLockedMobile
            ? "relative z-10 w-full bg-white rounded-t-2xl shadow-2xl p-6 flex flex-col gap-5 max-h-[90vh] overflow-y-auto overscroll-contain no-scrollbar"
            : "relative z-10 w-full sm:max-w-lg bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl p-6 md:p-8 flex flex-col gap-6 max-h-[90vh] overflow-y-auto overscroll-contain no-scrollbar"
        }
      >
        {/* Top Product Summary Row */}
        <div className="flex gap-4 items-start justify-between">
          <div className="flex gap-4 items-start">
            {/* Square Thumbnail */}
            <div className="relative w-20 h-24 bg-zinc-100 rounded-xs overflow-hidden shrink-0">
              <Image
                src={quickBuyProduct.image_url || "/TWOM.png"}
                alt={quickBuyProduct.name}
                fill
                sizes="80px"
                className={
                  isLogoPlaceholder
                    ? "object-contain p-3"
                    : "object-cover object-center"
                }
              />
            </div>

            {/* Info */}
            <div className="flex flex-col gap-1 pr-4">
              <h3 className="font-nippo italic font-black text-lg md:text-xl text-black uppercase tracking-wider leading-tight">
                {quickBuyProduct.name}
              </h3>
              <p className="font-mono text-sm font-medium text-zinc-900">
                {formatNaira(quickBuyProduct.price)} NGN
              </p>
              <Link
                href={`/products/${quickBuyProduct.slug || quickBuyProduct.id}`}
                onClick={closeQuickBuy}
                className="text-xs uppercase tracking-wider text-zinc-500 hover:text-black underline underline-offset-4 transition-colors mt-1 font-medium"
              >
                View details
              </Link>
            </div>
          </div>

          {/* Close Button */}
          <button
            type="button"
            onClick={closeQuickBuy}
            aria-label="Close quick buy"
            className="w-8 h-8 rounded-full bg-zinc-100 hover:bg-zinc-200 flex items-center justify-center text-zinc-500 hover:text-black transition-colors cursor-pointer shrink-0 touch-manipulation"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="pointer-events-none"
            >
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        <div className="h-px w-full bg-zinc-200/80" />

        {/* Live Stock Status Indicator */}
        <div className="flex items-center gap-2 text-xs font-medium text-zinc-800">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>In stock, limited in some sizes</span>
        </div>

        {/* Fit & Size Selection Grid */}
        <div className="flex flex-col gap-3">
          {sizingConfig.supportsFit && (
            <div className="flex flex-col gap-2">
              <span className="text-xs uppercase tracking-wider text-zinc-600 font-medium">
                Fit: <strong className="text-black font-bold font-mono">{selectedFit}</strong>
              </span>
              <div className="grid grid-cols-2 gap-2">
                {FIT_OPTIONS.map((fit) => {
                  const isSelected = selectedFit === fit;
                  return (
                    <button
                      key={fit}
                      type="button"
                      onClick={() => setSelectedFit(fit)}
                      className={`h-10 rounded-lg font-mono text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                        isSelected
                          ? "bg-black text-white shadow-xs"
                          : "bg-white text-zinc-900 border border-zinc-200 hover:border-black"
                      }`}
                    >
                      {fit}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider text-zinc-600 font-medium">
              {sizingConfig.sizeLabel}:{" "}
              <strong className="text-black font-bold font-mono">
                {effectiveSize}
              </strong>
            </span>

            {sizingConfig.sizeChartKind && (
              <button
                type="button"
                onClick={() => setShowSizeChart((prev) => !prev)}
                className="text-[11px] font-nippo italic uppercase font-bold tracking-wider text-black underline underline-offset-4 hover:opacity-75 transition-opacity cursor-pointer"
              >
                {showSizeChart ? "Hide Chart" : "Size Chart"}
              </button>
            )}
          </div>

          {/* Size Chart Quick Helper */}
          {showSizeChart && sizingConfig.sizeChartKind && (
            <SizeChartTable kind={sizingConfig.sizeChartKind} compact />
          )}

          {/* Size Square Tiles */}
          <div
            className={
              sizingConfig.sizes.length === 1
                ? "flex flex-wrap gap-2"
                : "grid grid-cols-6 gap-2"
            }
          >
            {sizingConfig.sizes.map((size) => {
              const isSelected = effectiveSize === size;
              const isOutOfStock =
                typeof quickBuyProduct.stock_quantity === "number" &&
                quickBuyProduct.stock_quantity <= 0;

              return (
                <button
                  key={size}
                  type="button"
                  disabled={isOutOfStock}
                  onClick={() => setSelectedSize(size)}
                  className={`relative h-12 rounded-lg flex items-center justify-center font-mono text-xs font-bold uppercase transition-all cursor-pointer ${
                    sizingConfig.sizes.length === 1 ? "px-5" : ""
                  } ${
                    isOutOfStock
                      ? "bg-zinc-100 text-zinc-300 border border-zinc-200 cursor-not-allowed"
                      : isSelected
                      ? "bg-black text-white shadow-xs"
                      : "bg-white text-zinc-900 border border-zinc-200 hover:border-black"
                  }`}
                >
                  {size}

                  {/* Strikethrough diagonal for out of stock */}
                  {isOutOfStock && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="w-full h-px bg-zinc-300 rotate-45" />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Single Luxury Primary Action: ADD TO CART */}
        <button
          type="button"
          onClick={handleAddToCart}
          className="w-full bg-black text-white py-4 text-xs uppercase tracking-[0.2em] font-nippo italic font-black hover:bg-zinc-900 transition-colors shadow-sm cursor-pointer"
        >
          Add to Cart
        </button>

        {/* Dynamic SKU Footer */}
        <div className="text-[11px] font-mono italic text-zinc-400 text-left">
          SKU: {dynamicSku}
        </div>
      </div>
    </div>
  );
}

