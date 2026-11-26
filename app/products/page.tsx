import { supabase } from "@/lib/supabase";
import {
  ShowcaseItem,
  SHOWCASE_SAMPLES,
} from "@/lib/showcase-catalog";
import {
  COLLECTION_FILTERS,
  doesBannerMatchCollection,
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

  // Fetch linked outfit pieces from Admin Campaign Banners (apparel + accessories unified)
  const bannerItemsMap = new Map<string, ShowcaseItem[]>();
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
          const existing = bannerItemsMap.get(row.banner_product_id) ?? [];
          if (!existing.some((x) => x.id === item.id)) {
            existing.push(item);
          }
          bannerItemsMap.set(row.banner_product_id, existing);
        }
      }
    } catch {
      // Graceful fallback if campaign_banner_items table is absent
    }
  }

  // Build Collection Filters (Banner + direct Outfit Breakdown without toggle)
  const collections: CatalogCollectionData[] = [];

  for (const colName of COLLECTION_FILTERS) {
    const matchedBanner = campaignBanners.find((b) =>
      doesBannerMatchCollection(b, colName),
    );
    const bannerLinkedItems = matchedBanner
      ? bannerItemsMap.get(matchedBanner.id) ?? []
      : [];
    const directCategoryItems = singlePieces.filter((p) =>
      matchesCatalogFilter(p.category, colName),
    );

    const combined: ShowcaseItem[] = [...bannerLinkedItems];
    for (const item of directCategoryItems) {
      if (!combined.some((x) => x.id === item.id)) {
        combined.push(item);
      }
    }

    if (matchedBanner || combined.length > 0) {
      collections.push({
        key: colName,
        title: matchedBanner?.banner_title?.trim() || matchedBanner?.name || colName,
        bannerImage: matchedBanner?.image_url || "",
        bannerSlug: matchedBanner?.slug || "",
        items: combined,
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
