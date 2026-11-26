import { Product } from "./types";

export const COLLECTION_FILTERS = [
  "LSID Collection",
  "Demon Caster Collection",
] as const;

export const ACCESSORIES_FILTER_KEY = "Accessories" as const;

export const ITEM_CATEGORY_ORDER = [
  "Tees",
  "Shirts",
  "Sweatshirts",
  "Hoodies",
  "Jackets",
  "Pants",
  "Shorts",
  "Native Wears",
  "Caps",
  "Rugs",
] as const;

const LEGACY_CATEGORY_MAP: Record<string, string> = {
  "tees & tanks": "Tees",
  tees: "Tees",
  tee: "Tees",
  pants: "Pants",
  trousers: "Pants",
  shirts: "Shirts",
  shirt: "Shirts",
  jackets: "Jackets",
  jacket: "Jackets",
  outerwear: "Jackets",
  caps: "Caps",
  cap: "Caps",
  rugs: "Rugs",
  rug: "Rugs",
  sweatshirt: "Sweatshirts",
  sweatshirts: "Sweatshirts",
  hoodies: "Hoodies",
  hoodie: "Hoodies",
  shorts: "Shorts",
  short: "Shorts",
  "native wear": "Native Wears",
  "native wears": "Native Wears",
  "lsid collection": "LSID Collection",
  lsid: "LSID Collection",
  "demon caster collection": "Demon Caster Collection",
  "demon caster": "Demon Caster Collection",
  accessories: "Accessories",
};

/** Normalize category names (including legacy labels) into canonical display labels. */
export function normalizeCategory(raw?: string | null): string {
  const trimmed = (raw || "").trim();
  if (!trimmed) return "";
  const mapped = LEGACY_CATEGORY_MAP[trimmed.toLowerCase()];
  return mapped || trimmed;
}

/** Whether a product belongs under the dedicated Accessories capsule filter. */
export function isAccessoryCategory(raw?: string | null): boolean {
  const normalized = normalizeCategory(raw).toLowerCase();
  return (
    normalized === "caps" ||
    normalized === "rugs" ||
    normalized === "accessories" ||
    normalized.includes("cap") ||
    normalized.includes("hat") ||
    normalized.includes("rug") ||
    normalized.includes("bag") ||
    normalized.includes("accessor")
  );
}

/** Check if a catalog item matches the active category/capsule filter pill. */
export function matchesCatalogFilter(
  productCategory: string | null | undefined,
  activeFilter: string,
): boolean {
  const target = activeFilter.trim().toLowerCase();
  if (!target || target === "all") return true;
  if (target === "accessories") return isAccessoryCategory(productCategory);

  const normalizedProductCat = normalizeCategory(productCategory).toLowerCase();
  const normalizedTarget = normalizeCategory(activeFilter).toLowerCase();
  return normalizedProductCat === normalizedTarget;
}

/** Match an Admin Campaign Banner record to a named Collection filter (e.g. LSID Collection). */
export function doesBannerMatchCollection(
  banner: Pick<Product, "name" | "banner_title" | "category" | "slug">,
  collectionName: string,
): boolean {
  const target = normalizeCategory(collectionName).toLowerCase();
  const haystack = [
    banner.banner_title || "",
    banner.name || "",
    banner.category || "",
    banner.slug || "",
  ]
    .join(" ")
    .toLowerCase();

  if (target === "lsid collection") {
    return haystack.includes("lsid");
  }
  if (target === "demon caster collection") {
    return haystack.includes("demon caster") || haystack.includes("demon-caster");
  }
  return (
    normalizeCategory(banner.category).toLowerCase() === target ||
    haystack.includes(target)
  );
}
