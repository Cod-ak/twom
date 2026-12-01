"use client";

import Link from "next/link";
import Image from "next/image";
import { formatNaira } from "@/lib/utils";
import type { OrderStatus } from "@/lib/types";
import type { AdminNavTab } from "@/components/AdminHeaderNav";

interface LowStockProduct {
  id: string;
  name: string;
  sku: string | null;
  category: string;
  price: number;
  stock_quantity: number;
  image_url: string;
}

interface RecentOrderSummary {
  id: string;
  customer_name: string;
  customer_email: string;
  total_amount: number;
  status: OrderStatus;
  created_at: string;
  order_items: {
    quantity: number;
    products: { name: string } | null;
  }[];
}

export interface ActiveBannerSummary {
  id: string;
  title: string;
  imageUrl: string;
  bannerOrder: number;
  apparelCount: number;
  accessoriesCount: number;
}

interface OverviewMetrics {
  totalRevenue: number;
  todayRevenue: number;
  todayOrdersCount: number;
  totalOrdersCount: number;
  pendingFulfillmentCount: number;
  activeProductsCount: number;
  lowStockCount: number;
}

interface AdminOverviewDashboardProps {
  metrics: OverviewMetrics;
  lowStockProducts: LowStockProduct[];
  recentOrders: RecentOrderSummary[];
  activeBanners?: ActiveBannerSummary[];
  onNavigateTab?: (tab: AdminNavTab) => void;
}

function getStatusBadge(status: OrderStatus) {
  switch (status) {
    case "paid":
      return "bg-emerald-50 text-emerald-800 border-emerald-200";
    case "processing":
      return "bg-violet-50 text-violet-800 border-violet-200";
    case "shipped":
      return "bg-blue-50 text-blue-800 border-blue-200";
    case "delivered":
      return "bg-zinc-100 text-zinc-800 border-zinc-200";
    case "pending":
      return "bg-amber-50 text-amber-800 border-amber-200";
    case "cancelled":
    case "refunded":
    case "failed":
      return "bg-rose-50 text-rose-800 border-rose-200";
    default:
      return "bg-zinc-50 text-zinc-600 border-zinc-200";
  }
}

function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat("en-NG", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export default function AdminOverviewDashboard({
  metrics,
  lowStockProducts,
  recentOrders,
  activeBanners = [],
  onNavigateTab,
}: AdminOverviewDashboardProps) {
  return (
    <div className="space-y-6">
      {/* 1. Executive KPI Bento: Obsidian Hero Revenue Card + 2-Column Compact Grid */}
      <section className="space-y-3">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
          {/* Hero Card: Gross Revenue + Today Snapshot */}
          <div className="lg:col-span-6 bg-black text-white rounded-2xl p-5 shadow-md flex flex-col justify-between gap-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] uppercase tracking-[0.22em] font-mono text-[#ffce27]">
                Total Gross Revenue
              </span>
              <span className="text-[10px] font-mono text-zinc-300 bg-white/10 px-2.5 py-1 rounded-full">
                Today: {formatNaira(metrics.todayRevenue)} ({metrics.todayOrdersCount})
              </span>
            </div>

            <div>
              <p className="font-zodiak text-3xl sm:text-4xl font-bold tracking-tight leading-none">
                {formatNaira(metrics.totalRevenue)}
              </p>
              <p className="text-[11px] text-zinc-400 mt-2 font-mono">
                Confirmed &amp; fulfilled sales across {metrics.totalOrdersCount}{" "}
                {metrics.totalOrdersCount === 1 ? "order" : "orders"}
              </p>
            </div>
          </div>

          {/* 2-Column Compact Secondary KPIs (Side-by-side even on narrow mobile) */}
          <div className="lg:col-span-6 grid grid-cols-2 gap-3">
            <div className="bg-white p-4 sm:p-5 border border-zinc-200/90 rounded-2xl shadow-2xs flex flex-col justify-between">
              <span className="text-[10px] uppercase tracking-[0.18em] font-mono text-twom-muted block">
                To Pack
              </span>
              <div className="mt-2">
                <p className="font-zodiak text-2xl sm:text-3xl text-twom-title font-bold tracking-tight leading-none">
                  {metrics.pendingFulfillmentCount}
                </p>
                {onNavigateTab ? (
                  <button
                    type="button"
                    onClick={() => onNavigateTab("orders")}
                    className="inline-block text-[11px] text-twom-title font-semibold underline underline-offset-4 hover:opacity-75 transition-opacity mt-2 cursor-pointer"
                  >
                    Fulfill Orders →
                  </button>
                ) : (
                  <Link
                    href="/admin/orders"
                    className="inline-block text-[11px] text-twom-title font-semibold underline underline-offset-4 hover:opacity-75 transition-opacity mt-2"
                  >
                    Fulfill Orders →
                  </Link>
                )}
              </div>
            </div>

            <div className="bg-white p-4 sm:p-5 border border-zinc-200/90 rounded-2xl shadow-2xs flex flex-col justify-between">
              <span className="text-[10px] uppercase tracking-[0.18em] font-mono text-twom-muted block">
                Inventory
              </span>
              <div className="mt-2">
                <p className="font-zodiak text-2xl sm:text-3xl text-twom-title font-bold tracking-tight leading-none">
                  {metrics.activeProductsCount}{" "}
                  <span className="text-base font-normal text-zinc-500">
                    Pieces
                  </span>
                </p>
                {metrics.lowStockCount > 0 ? (
                  <p className="text-[11px] text-rose-600 font-medium mt-2">
                    ⚠ {metrics.lowStockCount} low stock
                  </p>
                ) : (
                  <p className="text-[11px] text-emerald-700 font-medium mt-2">
                    ✓ All well-stocked
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Quick Action Bar (1-Tap Shortcuts directly below KPIs) */}
      <section aria-label="Quick actions">
        <div
          data-lenis-prevent-horizontal
          className="w-full overflow-x-auto no-scrollbar -mx-1 px-1"
        >
          <div className="inline-flex items-center gap-2">
            <Link
              href="/admin/products/new"
              className="shrink-0 h-9 px-4 rounded-full bg-black text-white text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 hover:bg-zinc-800 transition-colors"
            >
              <span>+ New Piece</span>
            </Link>
            <Link
              href="/admin/products/new?mode=banner"
              className="shrink-0 h-9 px-4 rounded-full bg-[#ffce27] text-black text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 shadow-[0_4px_14px_rgba(255,206,39,0.4)] hover:brightness-95 transition-all"
            >
              <span>+ New Banner</span>
            </Link>
            {onNavigateTab ? (
              <button
                type="button"
                onClick={() => onNavigateTab("orders")}
                className="shrink-0 h-9 px-4 rounded-full bg-white border border-zinc-300 text-black text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 hover:border-black transition-colors cursor-pointer"
              >
                <span>Pack Orders</span>
              </button>
            ) : (
              <Link
                href="/admin/orders"
                className="shrink-0 h-9 px-4 rounded-full bg-white border border-zinc-300 text-black text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 hover:border-black transition-colors"
              >
                <span>Pack Orders</span>
              </Link>
            )}
            {onNavigateTab ? (
              <button
                type="button"
                onClick={() => onNavigateTab("hero")}
                className="shrink-0 h-9 px-4 rounded-full bg-white border border-zinc-300 text-black text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 hover:border-black transition-colors cursor-pointer"
              >
                <span>Edit Hero</span>
              </button>
            ) : (
              <Link
                href="/admin/hero"
                className="shrink-0 h-9 px-4 rounded-full bg-white border border-zinc-300 text-black text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 hover:border-black transition-colors"
              >
                <span>Edit Hero</span>
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* 3. Active Campaign Banners Strip */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="text-[10px] uppercase tracking-[0.2em] font-mono text-twom-muted block">
              Editorial Lookbooks
            </span>
            <h2 className="font-zodiak text-lg sm:text-xl text-twom-title leading-tight">
              Active Campaign Banners ({activeBanners.length})
            </h2>
          </div>
          {onNavigateTab ? (
            <button
              type="button"
              onClick={() => onNavigateTab("products")}
              className="text-[11px] font-mono uppercase tracking-wider text-black font-bold underline underline-offset-4 hover:opacity-70 shrink-0 cursor-pointer"
            >
              Manage All →
            </button>
          ) : (
            <Link
              href="/admin/products"
              className="text-[11px] font-mono uppercase tracking-wider text-black font-bold underline underline-offset-4 hover:opacity-70 shrink-0"
            >
              Manage All →
            </Link>
          )}
        </div>

        {activeBanners.length === 0 ? (
          <div className="bg-white/80 border border-dashed border-zinc-300 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs text-twom-muted">
              No active Campaign Banners published yet.
            </p>
            <Link
              href="/admin/products/new?mode=banner"
              className="text-xs font-bold uppercase tracking-wider text-black underline underline-offset-4 shrink-0"
            >
              + Create First Banner →
            </Link>
          </div>
        ) : (
          <div
            data-lenis-prevent-horizontal
            className="flex items-stretch gap-3 overflow-x-auto no-scrollbar -mx-1 px-1 pb-1"
          >
            {activeBanners.map((banner) => (
              <Link
                key={banner.id}
                href={`/admin/products/${banner.id}`}
                className="group w-44 sm:w-48 shrink-0 bg-white border border-zinc-200/90 hover:border-black rounded-2xl p-2 shadow-2xs transition-all flex flex-col"
              >
                <div className="relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-zinc-100">
                  {banner.imageUrl ? (
                    <Image
                      src={banner.imageUrl}
                      alt={banner.title}
                      fill
                      sizes="192px"
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : null}
                  <span className="absolute top-1.5 left-1.5 bg-[#ffce27] text-black text-[10px] font-mono font-bold px-2 py-0.5 rounded-full shadow-xs">
                    #{banner.bannerOrder}
                  </span>
                </div>
                <div className="pt-2 px-1 flex-1 flex flex-col justify-between gap-1">
                  <p className="text-xs font-bold text-twom-title line-clamp-1">
                    {banner.title}
                  </p>
                  <p className="text-[10px] font-mono text-zinc-500">
                    {banner.apparelCount} App · {banner.accessoriesCount} Acc
                  </p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* 4. Low Stock Alerts (Only shown if any Single Piece is low) */}
      {lowStockProducts.length > 0 && (
        <section className="bg-amber-50/70 border border-amber-200/90 rounded-2xl p-4 sm:p-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3.5">
            <div>
              <span className="text-[10px] uppercase tracking-[0.2em] font-mono text-amber-800 font-bold block">
                Atelier Inventory Alert
              </span>
              <h3 className="font-zodiak text-lg text-twom-title mt-0.5">
                Low Stock Pieces ({lowStockProducts.length})
              </h3>
            </div>
            <Link
              href="/admin/products"
              className="text-[11px] font-mono uppercase tracking-wider text-amber-900 underline underline-offset-4 hover:opacity-70 transition-opacity"
            >
              Manage all products →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {lowStockProducts.map((p) => (
              <div
                key={p.id}
                className="bg-white border border-amber-200 p-3 rounded-xl flex items-center justify-between gap-3 shadow-2xs"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="relative w-11 h-13 bg-zinc-100 shrink-0 rounded-lg overflow-hidden">
                    <Image
                      src={p.image_url}
                      alt={p.name}
                      fill
                      className="object-cover"
                      sizes="44px"
                    />
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-xs font-semibold text-twom-title truncate">
                      {p.name}
                    </h4>
                    <p className="text-[10px] text-zinc-400 font-mono mt-0.5">
                      {p.sku || p.category}
                    </p>
                    <span
                      className={`inline-block text-[10px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full mt-1 ${
                        p.stock_quantity === 0
                          ? "bg-rose-100 text-rose-800"
                          : "bg-amber-100 text-amber-900"
                      }`}
                    >
                      {p.stock_quantity === 0
                        ? "Out of Stock"
                        : `Only ${p.stock_quantity} left`}
                    </span>
                  </div>
                </div>

                <Link
                  href={`/admin/products/${p.id}`}
                  className="shrink-0 text-[11px] font-semibold text-twom-title border border-zinc-200 hover:border-black px-2.5 py-1.5 rounded-lg transition-colors"
                >
                  Edit →
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 5. Recent Customer Orders Snapshot */}
      <section className="bg-white border border-zinc-200/90 rounded-2xl p-4 sm:p-6 shadow-2xs">
        <div className="flex items-center justify-between gap-2 mb-4 pb-3 border-b border-zinc-100">
          <div>
            <span className="text-[10px] uppercase tracking-[0.2em] font-mono text-twom-muted block">
              Recent Transactions
            </span>
            <h3 className="font-zodiak text-lg sm:text-xl text-twom-title mt-0.5">
              Latest Orders
            </h3>
          </div>
          {onNavigateTab ? (
            <button
              type="button"
              onClick={() => onNavigateTab("orders")}
              className="text-[11px] font-mono uppercase tracking-wider text-twom-title font-bold underline underline-offset-4 hover:opacity-75 transition-opacity shrink-0 cursor-pointer"
            >
              View All ({metrics.totalOrdersCount}) →
            </button>
          ) : (
            <Link
              href="/admin/orders"
              className="text-[11px] font-mono uppercase tracking-wider text-twom-title font-bold underline underline-offset-4 hover:opacity-75 transition-opacity shrink-0"
            >
              View All ({metrics.totalOrdersCount}) →
            </Link>
          )}
        </div>

        {recentOrders.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm text-twom-muted">No orders recorded yet.</p>
            <p className="text-xs text-zinc-400 mt-1">
              Customer checkouts will appear here in real time.
            </p>
          </div>
        ) : (
          <>
            {/* Mobile Compact Cards */}
            <div className="md:hidden divide-y divide-zinc-100">
              {recentOrders.map((order) => {
                const itemsCount =
                  order.order_items?.reduce(
                    (acc, item) => acc + item.quantity,
                    0,
                  ) || 0;
                const firstItemName =
                  order.order_items?.[0]?.products?.name || "Piece";
                const itemsDescription =
                  itemsCount > 1
                    ? `${firstItemName} +${itemsCount - 1} more`
                    : firstItemName;

                return (
                  <Link
                    key={order.id}
                    href="/admin/orders"
                    className="py-3 first:pt-1 last:pb-1 flex flex-col gap-1 hover:bg-zinc-50/70 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0 flex items-baseline gap-1.5">
                        <span className="text-xs font-bold text-twom-title truncate">
                          {order.customer_name}
                        </span>
                        <span className="text-[10px] font-mono text-zinc-400 shrink-0">
                          #{order.id.slice(0, 8)}
                        </span>
                      </div>
                      <span
                        className={`shrink-0 text-[9px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full border ${getStatusBadge(
                          order.status,
                        )}`}
                      >
                        {order.status}
                      </span>
                    </div>
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="text-[11px] text-zinc-500 truncate">
                        {itemsDescription} · {formatDate(order.created_at)}
                      </span>
                      <span className="text-xs font-bold text-twom-title shrink-0">
                        {formatNaira(order.total_amount)}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* Desktop Table */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-zinc-100 text-[10px] uppercase tracking-widest text-twom-muted font-mono">
                    <th className="py-3 px-2 font-normal">Order ID</th>
                    <th className="py-3 px-2 font-normal">Customer</th>
                    <th className="py-3 px-2 font-normal">Items</th>
                    <th className="py-3 px-2 font-normal">Date</th>
                    <th className="py-3 px-2 font-normal">Status</th>
                    <th className="py-3 px-2 font-normal text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-100 text-xs">
                  {recentOrders.map((order) => {
                    const itemsCount =
                      order.order_items?.reduce(
                        (acc, item) => acc + item.quantity,
                        0,
                      ) || 0;
                    const firstItemName =
                      order.order_items?.[0]?.products?.name || "Piece";
                    const itemsDescription =
                      itemsCount > 1
                        ? `${firstItemName} +${itemsCount - 1} more`
                        : firstItemName;

                    return (
                      <tr
                        key={order.id}
                        className="hover:bg-zinc-50/80 transition-colors"
                      >
                        <td className="py-3 px-2 font-mono text-zinc-500">
                          {order.id.slice(0, 8)}
                        </td>
                        <td className="py-3 px-2">
                          <p className="font-medium text-twom-title">
                            {order.customer_name}
                          </p>
                          <p className="text-[11px] text-zinc-400 truncate max-w-[160px]">
                            {order.customer_email}
                          </p>
                        </td>
                        <td className="py-3 px-2 text-zinc-600 truncate max-w-[200px]">
                          {itemsDescription}
                        </td>
                        <td className="py-3 px-2 font-mono text-zinc-500 whitespace-nowrap">
                          {formatDate(order.created_at)}
                        </td>
                        <td className="py-3 px-2 whitespace-nowrap">
                          <span
                            className={`inline-block text-[10px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded-full border ${getStatusBadge(
                              order.status,
                            )}`}
                          >
                            {order.status}
                          </span>
                        </td>
                        <td className="py-3 px-2 text-right font-medium text-twom-title whitespace-nowrap">
                          {formatNaira(order.total_amount)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
