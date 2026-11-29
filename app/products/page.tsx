import { supabase } from "@/lib/supabase";
import {
  ShowcaseItem,
  SHOWCASE_SAMPLES,
} from "@/lib/showcase-catalog";
import {
  COLLECTION_FILTERS,
  doesBannerMatchCollection,
  isAccessoryCategory,
  matchesCatalogFilter,
} from "@/lib/categories";
import ProductCatalogView, {
  type CatalogCollectionData,
} from "@/components/ProductCatalogView";

export const instant = false;

interface RawBannerItemRow {
  banner_product_id: string;
  item_product_id: string;
  tab_type: "apparel" | "accessories";
  sort_order: number;
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{
    category?: string;
    collection?: string;
    q?: string;
    sort?: string;
  }>;
}) {
  const { category, collection, q, sort } = await searchParams;

  let dbProducts: ShowcaseItem[] | null = null;

  try {
    if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
      const res = await supabase
        .from("products")
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false });

      dbProducts = (res.data as ShowcaseItem[] | null) || null;
    }
  } catch {
    dbProducts = null;
  }

  const singlePieces: ShowcaseItem[] =
    dbProducts && dbProducts.length > 0
      ? dbProducts.filter((p) => !p.is_campaign_banner)
      : SHOWCASE_SAMPLES;

  const campaignBanners: ShowcaseItem[] =
    dbProducts && dbProducts.length > 0
      ? dbProducts
          .filter((p) => Boolean(p.is_campaign_banner))
          .sort((a, b) => (a.banner_order ?? 0) - (b.banner_order ?? 0))
      : [];

  const productById = new Map<string, ShowcaseItem>(
    singlePieces.map((p) => [p.id, p]),
  );

  // Fetch linked outfit pieces from Admin Campaign Banners (split by apparel vs accessories)
  const bannerItemsMap = new Map<
    string,
    { apparel: ShowcaseItem[]; accessories: ShowcaseItem[] }
  >();
  if (campaignBanners.length > 0 && process.env.NEXT_PUBLIC_SUPABASE_URL) {
    try {
      const bannerIds = campaignBanners.map((b) => b.id);
      const { data: rows, error } = await supabase
        .from("campaign_banner_items")
        .select("banner_product_id, item_product_id, tab_type, sort_order")
        .in("banner_product_id", bannerIds)
        .order("sort_order", { ascending: true });

      if (!error && rows) {
        for (const row of rows as RawBannerItemRow[]) {
          const item = productById.get(row.item_product_id);
          if (!item) continue;
          const entry = bannerItemsMap.get(row.banner_product_id) ?? {
            apparel: [],
            accessories: [],
          };
          const targetList =
            row.tab_type === "accessories" ? entry.accessories : entry.apparel;
          if (!targetList.some((x) => x.id === item.id)) {
            targetList.push(item);
          }
          bannerItemsMap.set(row.banner_product_id, entry);
        }
      }
    } catch {
      // Graceful fallback if campaign_banner_items table is absent
    }
  }

  // Build Collection Filters from all active Campaign Banners (sorted by banner_order)
  const collections: CatalogCollectionData[] = [];
  const matchedFilterNames = new Set<string>();
  const usedCollectionKeys = new Set<string>();

  for (const banner of campaignBanners) {
    const linked = bannerItemsMap.get(banner.id) ?? {
      apparel: [],
      accessories: [],
    };
    const matchedColName = COLLECTION_FILTERS.find((colName) =>
      doesBannerMatchCollection(banner, colName),
    );
    if (matchedColName) {
      matchedFilterNames.add(matchedColName.toLowerCase());
    }

    const apparelItems: ShowcaseItem[] = [...linked.apparel];
    const accessoriesItems: ShowcaseItem[] = [...linked.accessories];
    const seenIds = new Set<string>([
      ...apparelItems.map((x) => x.id),
      ...accessoriesItems.map((x) => x.id),
    ]);

    if (matchedColName) {
      const directCategoryItems = singlePieces.filter((p) =>
        matchesCatalogFilter(p.category, matchedColName),
      );
      for (const item of directCategoryItems) {
        if (seenIds.has(item.id)) continue;
        seenIds.add(item.id);
        if (isAccessoryCategory(item.category)) {
          accessoriesItems.push(item);
        } else {
          apparelItems.push(item);
        }
      }
    }

    const combined: ShowcaseItem[] = [...apparelItems, ...accessoriesItems];
    const baseKey = matchedColName || banner.slug || banner.id;
    const uniqueKey = usedCollectionKeys.has(baseKey.toLowerCase())
      ? `${baseKey}-${banner.id}`
      : baseKey;
    usedCollectionKeys.add(uniqueKey.toLowerCase());

    collections.push({
      key: uniqueKey,
      title: banner.banner_title?.trim() || banner.name || matchedColName || "Collection",
      bannerImage: banner.image_url || "",
      bannerSlug: banner.slug || "",
      items: combined,
      apparelItems,
      accessoriesItems,
    });
  }

  // Fallback for any COLLECTION_FILTERS without an active banner
  for (const colName of COLLECTION_FILTERS) {
    if (matchedFilterNames.has(colName.toLowerCase())) continue;
    const directCategoryItems = singlePieces.filter((p) =>
      matchesCatalogFilter(p.category, colName),
    );
    if (directCategoryItems.length > 0) {
      const apparelItems = directCategoryItems.filter(
        (p) => !isAccessoryCategory(p.category),
      );
      const accessoriesItems = directCategoryItems.filter((p) =>
        isAccessoryCategory(p.category),
      );
      collections.push({
        key: colName,
        title: colName,
        bannerImage: "",
        bannerSlug: "",
        items: directCategoryItems,
        apparelItems,
        accessoriesItems,
      });
    }
  }

  return (
    <div className="w-full min-h-screen bg-twom-bg pt-[4.25rem] pb-16 px-4">
      <div className="w-full">
        <ProductCatalogView
          initialProducts={singlePieces}
          collections={collections}
          initialFilter={collection || category}
          initialQuery={q}
          initialSort={sort}
        />
      </div>
    </div>
  );
}
