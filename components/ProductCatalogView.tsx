"use client";

import { useState, useMemo, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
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
import RubberSegment from "@/components/RubberSegment";

export interface CatalogCollectionData {
  key: string;
  title: string;
  bannerImage: string;
  bannerSlug: string;
  items: ShowcaseItem[];
}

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
  const [showSortDropdown, setShowSortDropdown] = useState(false);

  const searchInputRef = useRef<HTMLInputElement>(null);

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

  // Build visible Quick-Filter Pills Bar: All -> Non-empty Collections -> Accessories Capsule -> Non-empty Categories
  const filterPills = useMemo(() => {
    const pills: Array<{ key: string; label: string; isCollection?: boolean }> =
      [{ key: "all", label: "All" }];

    const activeLower = selectedFilter.toLowerCase();

    // 1. Capsule Collections (from Admin Campaign Banners or tagged collection items)
    for (const colName of COLLECTION_FILTERS) {
      const colData = collections.find(
        (c) => c.key.toLowerCase() === colName.toLowerCase(),
      );
      const isCurrentlySelected = activeLower === colName.toLowerCase();
      if (colData || isCurrentlySelected) {
        pills.push({ key: colName, label: colName, isCollection: true });
      }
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

  // Matched Collection Lookbook data if user selected LSID Collection or Demon Caster Collection
  const activeCollectionData = useMemo(() => {
    if (!isCollectionFilter(selectedFilter, collections)) return null;
    const normalized = normalizeCategory(selectedFilter).toLowerCase();
    return (
      collections.find((c) => c.key.toLowerCase() === normalized) || null
    );
  }, [selectedFilter, collections]);

  // Compute displayed items (from Collection Banner breakdown OR main catalog) + Search + Sort
  const filteredProducts = useMemo(() => {
    let list: ShowcaseItem[];

    if (activeCollectionData) {
      list = activeCollectionData.items;
    } else if (selectedFilter.toLowerCase() === "all") {
      list = initialProducts;
    } else {
      list = initialProducts.filter((p) =>
        matchesCatalogFilter(p.category, selectedFilter),
      );
    }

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
  }, [
    activeCollectionData,
    initialProducts,
    selectedFilter,
    searchQuery,
    sortBy,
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
    setShowSortDropdown(false);
    syncUrlParams(selectedFilter, searchQuery, nextSort);
  };

  const handleResetAll = () => {
    setSelectedFilter("all");
    setSearchQuery("");
    setIsSearchOpen(false);
    setSortBy("featured");
    syncUrlParams("all", "", "featured");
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

  const getSortLabel = (sort: SortOption) => {
    switch (sort) {
      case "price-asc":
        return "Low → High";
      case "price-desc":
        return "High → Low";
      case "newest":
        return "Newest";
      case "featured":
      default:
        return "Featured";
    }
  };

  const hasActiveFilters =
    selectedFilter.toLowerCase() !== "all" || Boolean(searchQuery.trim());

  return (
    <div className="w-full">
      {/* 1. Row 1: Shop All + Piece Count (Left) & Sort Dropdown (Same Line Right) */}
      <div className="flex items-end justify-between gap-2 mb-3">
        <div className="min-w-0 flex-1">
          <span className="text-[10px] uppercase tracking-[0.25em] text-twom-muted font-mono block">
            The Collection
          </span>
          <div className="flex items-baseline flex-wrap gap-x-2 gap-y-0.5 mt-0.5">
            <h1 className="font-zodiak text-2xl text-twom-title font-bold tracking-tight leading-none">
              {selectedFilter.toLowerCase() === "all"
                ? "Shop All"
                : selectedFilter}
            </h1>
            <span className="text-[11px] uppercase tracking-wider text-twom-muted font-mono shrink-0">
              ({filteredProducts.length}{" "}
              {filteredProducts.length === 1 ? "Piece" : "Pieces"})
            </span>
          </div>
        </div>

        {/* Sort By Dropdown (Pinned to Same Line) */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setShowSortDropdown((prev) => !prev)}
            className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-black hover:opacity-75 transition-opacity cursor-pointer py-1.5 px-2.5 rounded-lg border border-zinc-200/80 bg-white/80"
          >
            <span>Sort:</span>
            <span className="text-zinc-600 font-medium capitalize">
              {getSortLabel(sortBy)}
            </span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={`transition-transform duration-200 ${
                showSortDropdown ? "rotate-180" : ""
              }`}
            >
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </button>

          {showSortDropdown && (
            <>
              <div
                className="fixed inset-0 z-30"
                onClick={() => setShowSortDropdown(false)}
              />
              <div className="absolute right-0 top-full mt-1.5 w-44 bg-white border border-zinc-200 rounded-xl shadow-lg z-40 py-1.5 text-xs overflow-hidden">
                {(
                  [
                    "featured",
                    "newest",
                    "price-asc",
                    "price-desc",
                  ] as SortOption[]
                ).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleSortChange(opt)}
                    className={`w-full text-left px-3.5 py-2 hover:bg-zinc-100 transition-colors cursor-pointer flex items-center justify-between ${
                      sortBy === opt
                        ? "font-bold text-black bg-zinc-50"
                        : "text-zinc-700 font-normal"
                    }`}
                  >
                    <span>
                      {opt === "price-asc"
                        ? "Price: Low to High"
                        : opt === "price-desc"
                        ? "Price: High to Low"
                        : opt === "newest"
                        ? "Newest First"
                        : "Featured"}
                    </span>
                    {sortBy === opt && (
                      <span className="text-black font-bold">✓</span>
                    )}
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* 2. Row 2: Expandable Search Button / Input Bar (Replaced Filter Row) */}
      <div className="border-y border-zinc-200/80 py-2.5 mb-3">
        {isSearchOpen || searchQuery ? (
          <div className="flex items-center gap-2 bg-white border border-zinc-300 rounded-xl px-3 py-2 shadow-2xs">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-zinc-500 shrink-0 pointer-events-none"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              ref={searchInputRef}
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchChange(e.target.value)}
              placeholder="Search tees, hoodies, LSID, SKU..."
              aria-label="Search pieces"
              className="w-full bg-transparent text-xs text-black placeholder:text-zinc-400 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleClearOrCloseSearch}
              aria-label={searchQuery ? "Clear search" : "Close search"}
              className="text-xs font-bold text-zinc-500 hover:text-black px-1 cursor-pointer shrink-0"
            >
              ✕
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleOpenSearch}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-white/80 hover:bg-white border border-zinc-200/80 text-xs font-bold uppercase tracking-wider text-black transition-colors cursor-pointer"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="pointer-events-none"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <span>Search</span>
            </button>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetAll}
                className="text-[11px] uppercase tracking-wider text-black font-bold underline underline-offset-4 hover:opacity-70 transition-opacity cursor-pointer shrink-0"
              >
                Reset ✕
              </button>
            )}
          </div>
        )}
      </div>

      {/* 3. Row 3: Smart Auto-Hiding Quick-Filter RubberSegmented Bar (Style C: TWOM Yellow on Warm Stone) */}
      <div
        data-lenis-prevent-horizontal
        className="overflow-x-auto no-scrollbar scroll-smooth pb-4 -mx-4 px-4"
      >
        <RubberSegment
          items={filterPills.map((pill) => ({
            value: pill.key,
            label: pill.label,
          }))}
          value={selectedFilter}
          onChange={(nextValue) => handleSelectFilter(nextValue)}
          trackColor="#ebe8df"
          thumbColor="#ffce27"
          textColor="#3f3f46"
          activeTextColor="#111111"
          size="md"
          radius={9999}
          inset={4}
          equalSlots={false}
          stretch={100}
          squash={3}
          speed={1}
          glide={75}
          draggable={false}
          itemClassName="uppercase tracking-wider"
          aria-label="Filter collection by category"
          className="border border-zinc-200/70 shadow-2xs"
        />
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
              priority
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

      {/* 5. Products Grid: Locked to 2 columns mobile layout */}
      {filteredProducts.length > 0 ? (
        <div className="grid grid-cols-2 gap-3 items-stretch mt-1">
          {filteredProducts.map((product: ShowcaseItem) => (
            <ProductCard key={product.id} product={product} />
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
