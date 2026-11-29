"use client";

import { useState, useMemo, useRef, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ShowcaseItem } from "@/lib/showcase-catalog";
import {
  ACCESSORIES_FILTER_KEY,
  COLLECTION_FILTERS,
  ITEM_CATEGORY_ORDER,
  isAccessoryCategory,
  matchesCatalogFilter,
  normalizeCategory,
} from "@/lib/categories";
import ProductCard from "@/components/ProductCard";
import GlassSurface from "@/components/GlassSurface";
import GooeySearchBar from "@/components/GooeySearchBar";
import GlideSelect from "@/components/GlideSelect";
import CollectionShowcaseBlock, {
  type CollectionShowcaseData,
} from "@/components/CollectionShowcaseBlock";

export type CatalogCollectionData = CollectionShowcaseData;

interface ProductCatalogViewProps {
  initialProducts: ShowcaseItem[];
  collections?: CatalogCollectionData[];
  initialFilter?: string;
  initialQuery?: string;
  initialSort?: string;
}

type SortOption = "featured" | "newest" | "price-asc" | "price-desc";

const VALID_SORTS: SortOption[] = [
  "featured",
  "newest",
  "price-asc",
  "price-desc",
];

function isCollectionFilter(
  filterKey: string,
  collections: CatalogCollectionData[],
): boolean {
  const normalized = normalizeCategory(filterKey).toLowerCase();
  if (
    COLLECTION_FILTERS.some((c) => c.toLowerCase() === normalized) ||
    collections.some((c) => c.key.toLowerCase() === normalized)
  ) {
    return true;
  }
  return false;
}

export default function ProductCatalogView({
  initialProducts,
  collections = [],
  initialFilter,
  initialQuery,
  initialSort,
}: ProductCatalogViewProps) {
  const [selectedFilter, setSelectedFilter] = useState<string>(() => {
    if (!initialFilter) return "all";
    return initialFilter.toLowerCase() === "all"
      ? "all"
      : normalizeCategory(initialFilter);
  });
  const [searchQuery, setSearchQuery] = useState<string>(initialQuery || "");
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(
    Boolean(initialQuery?.trim()),
  );
  const [sortBy, setSortBy] = useState<SortOption>(() =>
    VALID_SORTS.includes(initialSort as SortOption)
      ? (initialSort as SortOption)
      : "featured",
  );

  const searchInputRef = useRef<HTMLInputElement>(null);
  const pillRefs = useRef<(HTMLButtonElement | null)[]>([]);

  // Sync URL query params cleanly without triggering Next.js navigation reloads
  const syncUrlParams = (
    nextFilter: string,
    nextQuery: string,
    nextSort: SortOption,
  ) => {
    const url = new URL(window.location.href);
    url.searchParams.delete("category");
    url.searchParams.delete("collection");

    if (nextFilter && nextFilter.toLowerCase() !== "all") {
      if (isCollectionFilter(nextFilter, collections)) {
        url.searchParams.set("collection", nextFilter);
      } else {
        url.searchParams.set("category", nextFilter);
      }
    }

    if (nextQuery.trim()) {
      url.searchParams.set("q", nextQuery.trim());
    } else {
      url.searchParams.delete("q");
    }

    if (nextSort !== "featured") {
      url.searchParams.set("sort", nextSort);
    } else {
      url.searchParams.delete("sort");
    }

    window.history.replaceState(
      {},
      "",
      url.pathname + (url.search ? url.search : ""),
    );
  };

  // Build visible Quick-Filter Pills Bar: All -> Collections -> Accessories Capsule -> Non-empty Categories
  const filterPills = useMemo(() => {
    const pills: Array<{ key: string; label: string; isCollection?: boolean }> =
      [{ key: "all", label: "All" }];

    const activeLower = selectedFilter.toLowerCase();

    // 1. Unified Collections Pill (always shown after All; displays all campaign banners + Apparel/Accessories showcases)
    pills.push({ key: "collections", label: "Collections", isCollection: true });

    // Preserve deep-linked specific collection pill only when navigated directly via URL
    if (
      activeLower !== "collections" &&
      isCollectionFilter(selectedFilter, collections)
    ) {
      const matched = collections.find(
        (c) => c.key.toLowerCase() === activeLower,
      );
      pills.push({
        key: matched?.key || selectedFilter,
        label: matched?.title || selectedFilter,
        isCollection: true,
      });
    }

    // 2. Dedicated Accessories Filter Capsule (Caps, Rugs, or legacy Accessories)
    const hasAccessories = initialProducts.some((p) =>
      isAccessoryCategory(p.category),
    );
    if (
      hasAccessories ||
      activeLower === ACCESSORIES_FILTER_KEY.toLowerCase()
    ) {
      pills.push({
        key: ACCESSORIES_FILTER_KEY,
        label: ACCESSORIES_FILTER_KEY,
      });
    }

    // 3. Individual Item Categories (Auto-hide any with 0 live pieces unless selected via URL)
    const categoryCounts = new Map<string, number>();
    for (const product of initialProducts) {
      const normalized = normalizeCategory(product.category);
      if (!normalized) continue;
      categoryCounts.set(normalized, (categoryCounts.get(normalized) ?? 0) + 1);
    }

    const seenKeys = new Set<string>(pills.map((p) => p.key.toLowerCase()));
    for (const cat of ITEM_CATEGORY_ORDER) {
      const hasItems = (categoryCounts.get(cat) ?? 0) > 0;
      const isSelected = activeLower === cat.toLowerCase();
      if ((hasItems || isSelected) && !seenKeys.has(cat.toLowerCase())) {
        pills.push({ key: cat, label: cat });
        seenKeys.add(cat.toLowerCase());
      }
    }

    // Include any unexpected custom DB category that has products
    for (const [cat, count] of categoryCounts.entries()) {
      if (count > 0 && !seenKeys.has(cat.toLowerCase())) {
        pills.push({ key: cat, label: cat });
        seenKeys.add(cat.toLowerCase());
      }
    }

    return pills;
  }, [initialProducts, collections, selectedFilter]);

  const isCollectionsTab = selectedFilter.toLowerCase() === "collections";

  // Matched Collection Lookbook data if user deep-linked to a single collection
  const activeCollectionData = useMemo(() => {
    if (isCollectionsTab || !isCollectionFilter(selectedFilter, collections)) {
      return null;
    }
    const normalized = normalizeCategory(selectedFilter).toLowerCase();
    return (
      collections.find((c) => c.key.toLowerCase() === normalized) || null
    );
  }, [isCollectionsTab, selectedFilter, collections]);

  const filterAndSortItems = useCallback(
    (items: ShowcaseItem[]) => {
      let list = items;

      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        list = list.filter((p) => {
          const name = (p.name || "").toLowerCase();
          const cat = normalizeCategory(p.category).toLowerCase();
          const rawCat = (p.category || "").toLowerCase();
          const sku = (p.sku || "").toLowerCase();
          const desc = (p.description || "").toLowerCase();
          return (
            name.includes(q) ||
            cat.includes(q) ||
            rawCat.includes(q) ||
            sku.includes(q) ||
            desc.includes(q)
          );
        });
      }

      const sorted = [...list];
      switch (sortBy) {
        case "price-asc":
          sorted.sort((a, b) => a.price - b.price);
          break;
        case "price-desc":
          sorted.sort((a, b) => b.price - a.price);
          break;
        case "newest":
          sorted.sort((a, b) => {
            const dateA = a.created_at ? new Date(a.created_at).getTime() : 0;
            const dateB = b.created_at ? new Date(b.created_at).getTime() : 0;
            return dateB - dateA;
          });
          break;
        case "featured":
        default:
          break;
      }

      return sorted;
    },
    [searchQuery, sortBy],
  );

  // Compute displayed items (from Collection Banner breakdown OR main catalog) + Search + Sort
  const filteredProducts = useMemo(() => {
    let list: ShowcaseItem[];

    if (isCollectionsTab) {
      list = collections.flatMap((c) => c.items);
    } else if (activeCollectionData) {
      list = activeCollectionData.items;
    } else if (selectedFilter.toLowerCase() === "all") {
      list = initialProducts;
    } else {
      list = initialProducts.filter((p) =>
        matchesCatalogFilter(p.category, selectedFilter),
      );
    }

    return filterAndSortItems(list);
  }, [
    isCollectionsTab,
    collections,
    activeCollectionData,
    initialProducts,
    selectedFilter,
    filterAndSortItems,
  ]);

  const handleSelectFilter = (nextFilter: string) => {
    setSelectedFilter(nextFilter);
    syncUrlParams(nextFilter, searchQuery, sortBy);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    syncUrlParams(selectedFilter, value, sortBy);
  };

  const handleSortChange = (nextSort: SortOption) => {
    setSortBy(nextSort);
    syncUrlParams(selectedFilter, searchQuery, nextSort);
  };

  const handleResetAll = () => {
    setSelectedFilter("all");
    setSearchQuery("");
    setIsSearchOpen(false);
    setSortBy("featured");
    syncUrlParams("all", "", "featured");
    // Scroll back to the first pill (ALL) when resetting
    requestAnimationFrame(() => {
      pillRefs.current[0]?.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
    });
  };

  const handleOpenSearch = () => {
    setIsSearchOpen(true);
    requestAnimationFrame(() => {
      searchInputRef.current?.focus();
    });
  };

  const handleClearOrCloseSearch = () => {
    if (searchQuery) {
      handleSearchChange("");
      requestAnimationFrame(() => {
        searchInputRef.current?.focus();
      });
    } else {
      setIsSearchOpen(false);
    }
  };

  const isSearchExpanded = isSearchOpen || Boolean(searchQuery);

  return (
    <div className="w-full">
      {/* 1. Row 1: Liquid Glass Search (Left / Expands Full Width) + Sort Dropdown (Right) */}
      <div className="relative flex items-center justify-between h-11 mb-3.5">
        <div className="w-full min-w-0">
          <GooeySearchBar
            isExpanded={isSearchExpanded}
            searchQuery={searchQuery}
            inputRef={searchInputRef}
            onOpen={handleOpenSearch}
            onChange={handleSearchChange}
            onClearOrClose={handleClearOrCloseSearch}
          />
        </div>

        <motion.div
          className={`absolute right-0 top-1/2 -translate-y-1/2 z-20 shrink-0 ${
            isSearchExpanded ? "pointer-events-none" : "pointer-events-auto"
          }`}
          initial={false}
          animate={
            isSearchExpanded
              ? { opacity: 0, scale: 0.92 }
              : { opacity: 1, scale: 1 }
          }
          transition={{ duration: 0.16, ease: [0.23, 1, 0.32, 1] }}
        >
          <GlideSelect
            options={[
              { value: "featured", label: "Featured" },
              { value: "newest", label: "Newest" },
              { value: "price-asc", label: "Low → High", tag: "Price" },
              { value: "price-desc", label: "High → Low", tag: "Price" },
            ]}
            value={sortBy}
            onChange={(next) => handleSortChange(next as SortOption)}
            ariaLabel="Sort products"
            disabled={isSearchExpanded}
            prefixLabel={
              <span className="font-bold uppercase tracking-wider text-black text-[11px]">
                Sort:
              </span>
            }
            pillTrigger
            glassTrigger
            align="right"
            size="md"
            radius={16}
            menuWidth={186}
            accentColor="#111111"
            surfaceColor="transparent"
            highlightColor="#ffce27"
            textColor="#111111"
          />
        </motion.div>
      </div>

      {/* 3. Row 3: Fixed Liquid Glass Pill (matching CategoryShowcase) — filters scroll & auto-center inside */}
      <div
        className="pt-1 pb-5"
        role="group"
        aria-label="Filter collection by category"
      >
        <GlassSurface
          width="100%"
          borderRadius={9999}
          borderWidth={0.07}
          brightness={50}
          opacity={0.93}
          blur={1}
          displace={0.5}
          backgroundOpacity={0}
          saturation={1}
          distortionScale={-180}
          redOffset={0}
          greenOffset={10}
          blueOffset={20}
          refraction
          renderer="auto"
          className="shadow-[0_8px_30px_rgba(0,0,0,0.08)]"
          contentClassName="relative z-1 flex w-full items-center overflow-hidden rounded-full"
        >
          <div
            data-lenis-prevent-horizontal
            className="w-full overflow-x-auto no-scrollbar scroll-smooth flex items-center p-1.5"
          >
            {filterPills.map((pill, i) => {
              const isActive =
                selectedFilter.toLowerCase() === pill.key.toLowerCase();
              return (
                <button
                  key={pill.key}
                  ref={(el) => {
                    pillRefs.current[i] = el;
                  }}
                  type="button"
                  onClick={() => {
                    handleSelectFilter(pill.key);
                    // Smooth-scroll the clicked pill to center inside the glass
                    pillRefs.current[i]?.scrollIntoView({
                      behavior: "smooth",
                      inline: "center",
                      block: "nearest",
                    });
                  }}
                  aria-pressed={isActive}
                  className={`relative shrink-0 h-8 px-4 rounded-full font-nippo italic uppercase tracking-wider text-xs font-bold cursor-pointer select-none inline-flex items-center justify-center whitespace-nowrap transition-colors ${
                    isActive
                      ? "text-[#111111]"
                      : "text-[#52525b] hover:text-[#111111]"
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="catalog-filter-thumb"
                      className="absolute inset-0 rounded-full bg-[#ffce27]"
                      style={{
                        boxShadow: "0 4px 14px rgba(255, 206, 39, 0.5)",
                      }}
                      transition={{
                        type: "spring",
                        duration: 0.35,
                        bounce: 0.18,
                      }}
                    />
                  )}
                  <span className="relative z-10">{pill.label}</span>
                </button>
              );
            })}
          </div>
        </GlassSurface>
      </div>

      {/* 4. Collection Editorial Banner + Direct Outfit Breakdown Header (No Toggle) */}
      {activeCollectionData?.bannerImage && (
        <div className="mb-4">
          <div className="relative w-full aspect-[4/4.3] rounded-2xl overflow-hidden bg-zinc-200 shadow-xs">
            <Image
              src={activeCollectionData.bannerImage}
              alt={activeCollectionData.title}
              fill
              sizes="430px"
              loading="eager"
              className="object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-2 text-white">
              <div>
                <span className="text-[10px] uppercase tracking-[0.22em] text-[#ffce27] font-mono block mb-1">
                  Capsule Drop
                </span>
                <h2 className="font-zodiak text-2xl font-bold leading-tight">
                  {activeCollectionData.title}
                </h2>
              </div>
              {activeCollectionData.bannerSlug && (
                <Link
                  href={`/products/${activeCollectionData.bannerSlug}`}
                  className="shrink-0 text-[11px] uppercase tracking-wider font-mono bg-white/15 backdrop-blur-md border border-white/30 px-3 py-1.5 rounded-full hover:bg-white/25 transition-colors"
                >
                  Lookbook →
                </Link>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between mt-3.5 mb-2">
            <span className="text-[11px] font-mono uppercase tracking-widest text-twom-muted">
              Outfit Breakdown
            </span>
            <span className="text-[11px] font-mono text-twom-muted">
              {filteredProducts.length}{" "}
              {filteredProducts.length === 1 ? "Piece" : "Pieces"}
            </span>
          </div>
        </div>
      )}

      {/* 5. Collections Showcase OR Products Grid (2 columns mobile layout) */}
      {isCollectionsTab ? (
        collections.length > 0 &&
        (!searchQuery.trim() || filteredProducts.length > 0) ? (
          <div className="flex flex-col gap-10 mt-1">
            {collections.map((collection, index) => (
              <CollectionShowcaseBlock
                key={`${collection.key}-${index}`}
                collection={collection}
                searchQuery={searchQuery}
                filterAndSort={filterAndSortItems}
                eagerBanner={index === 0}
              />
            ))}
          </div>
        ) : (
          <div className="w-full py-16 flex flex-col items-center justify-center text-center gap-3">
            <p className="text-sm uppercase tracking-widest text-twom-muted">
              {searchQuery.trim()
                ? `No pieces matching "${searchQuery.trim()}".`
                : "No collections found."}
            </p>
            <button
              type="button"
              onClick={handleResetAll}
              className="text-xs uppercase tracking-widest text-black underline underline-offset-4 font-bold hover:opacity-75 cursor-pointer"
            >
              ← View All Pieces
            </button>
          </div>
        )
      ) : filteredProducts.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 items-stretch mt-1">
          {filteredProducts.map((product: ShowcaseItem, index: number) => (
            <ProductCard
              key={product.id}
              product={product}
              eager={index < 2}
            />
          ))}
        </div>
      ) : (
        <div className="w-full py-16 flex flex-col items-center justify-center text-center gap-3">
          <p className="text-sm uppercase tracking-widest text-twom-muted">
            {searchQuery.trim()
              ? `No pieces matching "${searchQuery.trim()}".`
              : `No pieces found under "${selectedFilter}".`}
          </p>
          <button
            type="button"
            onClick={handleResetAll}
            className="text-xs uppercase tracking-widest text-black underline underline-offset-4 font-bold hover:opacity-75 cursor-pointer"
          >
            ← View All Pieces
          </button>
        </div>
      )}
    </div>
  );
}
