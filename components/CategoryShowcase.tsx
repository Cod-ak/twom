"use client";

import { useState } from "react";
import { Product } from "@/lib/types";
import ProductCard from "@/components/ProductCard";
import GlassSurface from "@/components/GlassSurface";
import RubberSegment from "@/components/RubberSegment";
import {
  ShowcaseItem,
  matchesCategoryTab,
  getFallbackItemsForCategory,
} from "@/lib/showcase-catalog";

interface CategoryShowcaseProps {
  dbProducts?: Product[];
  apparelProducts?: Product[];
  accessoriesProducts?: Product[];
  isCuratedBanner?: boolean;
  tabs?: [string, string];
}

export default function CategoryShowcase({
  dbProducts = [],
  apparelProducts,
  accessoriesProducts,
  isCuratedBanner = false,
  tabs = ["APPAREL", "ACCESSORIES"],
}: CategoryShowcaseProps) {
  const resolveTabItems = (tabIndex: 0 | 1): ShowcaseItem[] => {
    if (isCuratedBanner) {
      const list = tabIndex === 0 ? apparelProducts : accessoriesProducts;
      return (list || []) as ShowcaseItem[];
    }

    const tabLabel = tabs[tabIndex];
    const dbMatches = dbProducts.filter(
      (p) => !p.is_campaign_banner && matchesCategoryTab(p.category, tabLabel),
    );
    if (dbMatches.length > 0) return dbMatches as ShowcaseItem[];

    return getFallbackItemsForCategory(tabLabel);
  };

  const apparelItems = resolveTabItems(0);
  const accessoriesItems = resolveTabItems(1);

  const [selectedTab, setSelectedTab] = useState<string>(() =>
    apparelItems.length > 0 ? tabs[0] : tabs[1],
  );

  // If neither tab has items on a newly created banner, preserve exact 24px spacing before next banner
  if (apparelItems.length === 0 && accessoriesItems.length === 0) {
    return <div className="h-6" aria-hidden="true" />;
  }

  // Ensure active tab never points to an empty/muted tab
  let effectiveActiveTab = selectedTab;
  if (effectiveActiveTab === tabs[0] && apparelItems.length === 0) {
    effectiveActiveTab = tabs[1];
  } else if (effectiveActiveTab === tabs[1] && accessoriesItems.length === 0) {
    effectiveActiveTab = tabs[0];
  }

  const displayedItems =
    effectiveActiveTab === tabs[0] ? apparelItems : accessoriesItems;

  return (
    <section className="w-full px-4 pt-6 pb-4">
      {/* Liquid Glass Category Switcher Dock with RubberSegment Physics */}
      <div className="flex items-center mb-6">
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
            items={tabs.map((tab, idx) => ({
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
            draggable={apparelItems.length > 0 && accessoriesItems.length > 0}
            itemClassName="font-nippo italic uppercase tracking-wider"
            aria-label="Category Showcase Switcher"
          />
        </GlassSurface>
      </div>

      {/* Horizontal Scrollable Product Carousel (Mobile Locked) */}
      <div className="flex items-stretch gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory scroll-px-4 -mx-4 px-4 pb-2">
        {displayedItems.map((item) => (
          <div
            key={item.id}
            className="w-[76%] min-w-[76%] shrink-0 snap-start flex flex-col h-full"
          >
            <ProductCard product={item} />
          </div>
        ))}
      </div>
    </section>
  );
}
