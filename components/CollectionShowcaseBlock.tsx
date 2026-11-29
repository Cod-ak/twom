"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ShowcaseItem } from "@/lib/showcase-catalog";
import ProductCard from "@/components/ProductCard";
import GlassSurface from "@/components/GlassSurface";
import RubberSegment from "@/components/RubberSegment";

export interface CollectionShowcaseData {
  key: string;
  title: string;
  bannerImage: string;
  bannerSlug: string;
  items: ShowcaseItem[];
  apparelItems: ShowcaseItem[];
  accessoriesItems: ShowcaseItem[];
}

interface CollectionShowcaseBlockProps {
  collection: CollectionShowcaseData;
  searchQuery: string;
  filterAndSort: (items: ShowcaseItem[]) => ShowcaseItem[];
  eagerBanner?: boolean;
}

const TABS: [string, string] = ["APPAREL", "ACCESSORIES"];

export default function CollectionShowcaseBlock({
  collection,
  searchQuery,
  filterAndSort,
  eagerBanner = false,
}: CollectionShowcaseBlockProps) {
  const apparelItems = useMemo(
    () => filterAndSort(collection.apparelItems),
    [collection.apparelItems, filterAndSort],
  );
  const accessoriesItems = useMemo(
    () => filterAndSort(collection.accessoriesItems),
    [collection.accessoriesItems, filterAndSort],
  );

  const [selectedTab, setSelectedTab] = useState<string>(() =>
    apparelItems.length > 0 ? TABS[0] : TABS[1],
  );

  const hasSearch = Boolean(searchQuery.trim());

  // When searching, hide collections with zero matching pieces
  if (hasSearch && apparelItems.length === 0 && accessoriesItems.length === 0) {
    return null;
  }

  let effectiveActiveTab = selectedTab;
  if (effectiveActiveTab === TABS[0] && apparelItems.length === 0) {
    effectiveActiveTab = TABS[1];
  } else if (effectiveActiveTab === TABS[1] && accessoriesItems.length === 0) {
    effectiveActiveTab = TABS[0];
  }

  const displayedItems =
    effectiveActiveTab === TABS[0] ? apparelItems : accessoriesItems;
  const hasAnyItems = apparelItems.length > 0 || accessoriesItems.length > 0;

  return (
    <section className="w-full">
      {/* 1. Editorial Campaign Banner */}
      {collection.bannerImage && (
        <div className="mb-4">
          {collection.bannerSlug ? (
            <Link
              href={`/products/${collection.bannerSlug}`}
              className="group relative block w-full aspect-[4/4.3] rounded-2xl overflow-hidden bg-zinc-200 shadow-xs"
            >
              <Image
                src={collection.bannerImage}
                alt={collection.title}
                fill
                sizes="430px"
                loading={eagerBanner ? "eager" : undefined}
                className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-2 text-white">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.22em] text-[#ffce27] font-mono block mb-1">
                    Capsule Drop
                  </span>
                  <h2 className="font-zodiak text-2xl font-bold leading-tight">
                    {collection.title}
                  </h2>
                </div>
                <span className="shrink-0 text-[11px] uppercase tracking-wider font-mono bg-white/15 backdrop-blur-md border border-white/30 px-3 py-1.5 rounded-full group-hover:bg-white/25 transition-colors">
                  Lookbook →
                </span>
              </div>
            </Link>
          ) : (
            <div className="relative w-full aspect-[4/4.3] rounded-2xl overflow-hidden bg-zinc-200 shadow-xs">
              <Image
                src={collection.bannerImage}
                alt={collection.title}
                fill
                sizes="430px"
                loading={eagerBanner ? "eager" : undefined}
                className="object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-2 text-white">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.22em] text-[#ffce27] font-mono block mb-1">
                    Capsule Drop
                  </span>
                  <h2 className="font-zodiak text-2xl font-bold leading-tight">
                    {collection.title}
                  </h2>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. Liquid Glass Category Showcase Switcher (APPAREL / ACCESSORIES) */}
      {hasAnyItems && (
        <>
          <div className="flex items-center justify-between gap-3 mb-4">
            <GlassSurface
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
              contentClassName="relative z-1 inline-flex items-center rounded-full"
            >
              <RubberSegment
                items={TABS.map((tab, idx) => ({
                  value: tab,
                  label: tab,
                  disabled:
                    (idx === 0 ? apparelItems.length : accessoriesItems.length) ===
                    0,
                }))}
                value={effectiveActiveTab}
                onChange={(nextTab) => setSelectedTab(nextTab)}
                trackColor="transparent"
                thumbColor="#ffce27"
                thumbShadow="0 4px 14px rgba(255, 206, 39, 0.5)"
                textColor="#52525b"
                activeTextColor="#111111"
                size="md"
                radius={9999}
                inset={6}
                equalSlots={false}
                stretch={100}
                squash={3}
                speed={1}
                glide={75}
                draggable={
                  apparelItems.length > 0 && accessoriesItems.length > 0
                }
                itemClassName="font-nippo italic uppercase tracking-wider"
                aria-label={`${collection.title} Category Switcher`}
              />
            </GlassSurface>

            <span className="text-[11px] font-mono text-twom-muted shrink-0">
              {displayedItems.length}{" "}
              {displayedItems.length === 1 ? "Piece" : "Pieces"}
            </span>
          </div>

          {/* 3. 2-Column Product Grid Underneath */}
          <div className="grid grid-cols-2 gap-3 items-stretch">
            {displayedItems.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                eager={eagerBanner && index < 2}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
