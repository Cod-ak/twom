"use client";

import { AnimatePresence, motion } from "motion/react";
import GlassSurface from "@/components/GlassSurface";

interface GooeySearchBarProps {
  isExpanded: boolean;
  searchQuery: string;
  inputRef: React.RefObject<HTMLInputElement | null>;
  onOpen: () => void;
  onChange: (value: string) => void;
  onClearOrClose: () => void;
}

const PILL_SPRING = {
  type: "spring" as const,
  stiffness: 360,
  damping: 30,
  mass: 0.85,
};

const SATELLITE_SPRING = {
  type: "spring" as const,
  stiffness: 340,
  damping: 24,
  mass: 0.8,
};

const GLASS_PROPS = {
  borderRadius: 9999,
  borderWidth: 0.07,
  brightness: 50,
  opacity: 0.93,
  blur: 1,
  displace: 0.5,
  backgroundOpacity: 0,
  saturation: 1,
  distortionScale: -180,
  redOffset: 0,
  greenOffset: 10,
  blueOffset: 20,
  refraction: true,
  renderer: "auto" as const,
  className: "shadow-[0_8px_30px_rgba(0,0,0,0.08)]",
};

export default function GooeySearchBar({
  isExpanded,
  searchQuery,
  inputRef,
  onOpen,
  onChange,
  onClearOrClose,
}: GooeySearchBarProps) {
  return (
    <div className="relative w-full h-11 pr-[52px] flex items-center select-none">
      {/* Main Liquid Glass Pill (expands smoothly from compact SEARCH trigger to full input) */}
      <motion.div
        className="relative z-10 h-11 shrink-0"
        initial={false}
        animate={{ width: isExpanded ? "100%" : 124 }}
        transition={PILL_SPRING}
      >
        <GlassSurface
          {...GLASS_PROPS}
          width="100%"
          height={44}
          contentClassName="relative z-1 flex w-full h-full items-center overflow-hidden rounded-full"
        >
          <AnimatePresence initial={false}>
            {isExpanded ? (
              <motion.div
                key="search-input"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.14 }}
                className="flex items-center gap-2.5 w-full h-full px-4"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-[#52525b] shrink-0 pointer-events-none"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                <input
                  ref={inputRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onChange(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") {
                      e.preventDefault();
                      onClearOrClose();
                    }
                  }}
                  placeholder="Search tees, hoodies, LSID, SKU..."
                  aria-label="Search pieces"
                  className="w-full bg-transparent text-xs font-medium text-[#111111] placeholder:text-[#52525b]/70 focus:outline-none"
                />
              </motion.div>
            ) : (
              <motion.button
                key="search-trigger"
                type="button"
                onClick={onOpen}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.14 }}
                className="flex items-center justify-center gap-2 w-full h-full px-4 font-nippo italic uppercase tracking-wider text-xs font-bold text-[#111111] cursor-pointer whitespace-nowrap"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="pointer-events-none shrink-0"
                >
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.3-4.3" />
                </svg>
                <span>Search</span>
              </motion.button>
            )}
          </AnimatePresence>
        </GlassSurface>
      </motion.div>

      {/* Satellite Liquid Glass Clear / Close Circle */}
      <motion.div
        className={`relative z-0 w-11 h-11 shrink-0 ml-2 ${
          isExpanded ? "pointer-events-auto" : "pointer-events-none"
        }`}
        initial={false}
        animate={
          isExpanded
            ? { x: 0, scale: 1, opacity: 1 }
            : { x: -52, scale: 0.5, opacity: 0 }
        }
        transition={SATELLITE_SPRING}
      >
        <GlassSurface
          {...GLASS_PROPS}
          width={44}
          height={44}
          contentClassName="relative z-1 flex w-full h-full items-center justify-center rounded-full"
        >
          <button
            type="button"
            onClick={onClearOrClose}
            aria-label={searchQuery ? "Clear search" : "Close search"}
            tabIndex={isExpanded ? 0 : -1}
            className="w-full h-full rounded-full flex items-center justify-center text-xs font-bold text-[#52525b] hover:text-[#111111] transition-colors cursor-pointer"
          >
            ✕
          </button>
        </GlassSurface>
      </motion.div>
    </div>
  );
}
