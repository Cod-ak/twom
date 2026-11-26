import { normalizeCategory } from "./categories";

export const TOP_GARMENT_SIZES = ["XS", "S", "M", "L", "XL", "XXL"] as const;
export const WAIST_SIZES = ["28", "30", "32", "34", "36", "38"] as const;
export const FIT_OPTIONS = ["Regular Fit", "Baggy Fit"] as const;

export type FitOption = (typeof FIT_OPTIONS)[number];
export type SizeChartKind = "apparel" | "waist" | null;

export interface CategorySizingConfig {
  sizeLabel: string;
  sizes: readonly string[];
  defaultSize: string;
  supportsFit: boolean;
  sizeChartKind: SizeChartKind;
}

const SINGLE_CAP_SIZES = ["One Size"] as const;
const SINGLE_RUG_SIZES = ["Standard"] as const;

/** Determine category-appropriate sizing, fit support, and chart mode. */
export function getCategorySizingConfig(
  rawCategory?: string | null,
): CategorySizingConfig {
  const category = normalizeCategory(rawCategory).toLowerCase();

  if (category === "caps") {
    return {
      sizeLabel: "Size",
      sizes: SINGLE_CAP_SIZES,
      defaultSize: "One Size",
      supportsFit: false,
      sizeChartKind: null,
    };
  }

  if (category === "rugs") {
    return {
      sizeLabel: "Size",
      sizes: SINGLE_RUG_SIZES,
      defaultSize: "Standard",
      supportsFit: false,
      sizeChartKind: null,
    };
  }

  if (category === "pants" || category === "shorts") {
    return {
      sizeLabel: "Waist Size",
      sizes: WAIST_SIZES,
      defaultSize: "32",
      supportsFit: true,
      sizeChartKind: "waist",
    };
  }

  return {
    sizeLabel: "Size",
    sizes: TOP_GARMENT_SIZES,
    defaultSize: "S",
    supportsFit: true,
    sizeChartKind: "apparel",
  };
}

/** Combine chosen size and optional fit cut into the cart variant label. */
export function formatCartSizeLabel(
  size: string,
  fit: FitOption | null,
): string {
  return fit ? `${size} · ${fit}` : size;
}

/** Format the dynamic variant SKU reflecting size and selected fit. */
export function buildVariantSku(
  baseSku: string | undefined,
  category: string,
  size: string,
  fit: FitOption | null,
): string {
  const cleanCatCode =
    normalizeCategory(category)
      .replace(/[^a-zA-Z0-9]/g, "")
      .toUpperCase()
      .slice(0, 3) || "PCS";
  const prefix = baseSku || `TWOM-${cleanCatCode}-01`;
  const sizeCode =
    size === "One Size"
      ? "OS"
      : size === "Standard"
      ? "STD"
      : size.toUpperCase();
  const fitCode =
    fit === "Baggy Fit" ? "-BAGGY" : fit === "Regular Fit" ? "-REG" : "";

  return `${prefix}-${sizeCode}${fitCode}`;
}
