"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import OrderActionPanel from "@/components/OrderActionPanel";
import { formatNaira } from "@/lib/utils";
import type { AdminOrder, OrderStatus } from "@/lib/types";

interface AdminOrdersListProps {
  orders: AdminOrder[];
}

type OrderFilterTab =
  | "all"
  | "paid"
  | "to-pack"
  | "in-transit"
  | "delivered"
  | "unpaid"
  | "issues";

const FILTER_TABS: Array<{
  id: OrderFilterTab;
  label: string;
  alwaysShow?: boolean;
  matches: (order: AdminOrder) => boolean;
}> = [
  {
    id: "all",
    label: "All",
    alwaysShow: true,
    matches: () => true,
  },
  {
    id: "paid",
    label: "Paid",
    alwaysShow: true,
    matches: (o) =>
      ["paid", "processing", "shipped", "delivered"].includes(o.status),
  },
  {
    id: "to-pack",
    label: "To Pack",
    alwaysShow: true,
    matches: (o) => ["paid", "processing"].includes(o.status),
  },
  {
    id: "in-transit",
    label: "In Transit",
    matches: (o) => o.status === "shipped",
  },
  {
    id: "delivered",
    label: "Delivered",
    matches: (o) => o.status === "delivered",
  },
  {
    id: "unpaid",
    label: "Unpaid",
    matches: (o) => o.status === "pending",
  },
  {
    id: "issues",
    label: "Cancelled / Failed",
    matches: (o) => ["cancelled", "refunded", "failed"].includes(o.status),
  },
];

function getStatusBadgeStyle(status: OrderStatus): string {
  switch (status) {
    case "paid":
      return "bg-emerald-50 text-emerald-800 border-emerald-200";
    case "processing":
      return "bg-violet-50 text-violet-800 border-violet-200";
    case "shipped":
      return "bg-blue-50 text-blue-800 border-blue-200";
    case "delivered":
      return "bg-teal-50 text-teal-800 border-teal-200";
    case "pending":
      return "bg-amber-50 text-amber-800 border-amber-200";
    case "cancelled":
    case "refunded":
      return "bg-rose-50 text-rose-800 border-rose-200";
    case "failed":
      return "bg-red-50 text-red-800 border-red-200";
    default:
      return "bg-zinc-100 text-zinc-700 border-zinc-200";
  }
}

function formatCompactDate(isoString: string): string {
  try {
    return new Intl.DateTimeFormat("en-NG", {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(isoString));
  } catch {
    return isoString;
  }
}

export default function AdminOrdersList({ orders }: AdminOrdersListProps) {
  const [statusFilter, setStatusFilter] = useState<OrderFilterTab>("all");
  const [search, setSearch] = useState("");
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const counts = useMemo(() => {
    const map = {} as Record<OrderFilterTab, number>;
    for (const tab of FILTER_TABS) {
      map[tab.id] = orders.filter(tab.matches).length;
    }
    return map;
  }, [orders]);

  const visibleTabs = useMemo(
    () =>
      FILTER_TABS.filter(
        (tab) =>
          tab.alwaysShow ||
          counts[tab.id] > 0 ||
          statusFilter === tab.id,
      ),
    [counts, statusFilter],
  );

  const activeTabDef =
    FILTER_TABS.find((t) => t.id === statusFilter) ?? FILTER_TABS[0];

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (!activeTabDef.matches(order)) {
        return false;
      }
      if (!q) return true;
      return (
        order.customer_name.toLowerCase().includes(q) ||
        order.customer_email.toLowerCase().includes(q) ||
        order.id.toLowerCase().includes(q) ||
        (order.shipping_address || "").toLowerCase().includes(q)
      );
    });
  }, [orders, activeTabDef, search]);

  if (orders.length === 0) {
    return (
      <div className="bg-white border border-zinc-200 rounded-2xl p-12 text-center shadow-xs">
        <p className="text-twom-muted text-sm">No orders recorded yet.</p>
        <p className="text-xs text-zinc-400 mt-1">
          When customers check out, their orders will appear here in real time.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* 1. Search + Status Filter Pills */}
      <div className="space-y-3">
        <div className="relative">
          <Search
            size={14}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search customer, email, order ID, or address..."
            className="w-full pl-9 pr-8 py-2.5 rounded-full bg-white border border-zinc-200 text-xs text-black placeholder:text-zinc-400 focus:outline-none focus:border-black transition-colors"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-zinc-400 hover:text-black cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>

        <div
          data-lenis-prevent-horizontal
          className="w-full overflow-x-auto no-scrollbar -mx-1 px-1"
        >
          <div className="inline-flex items-center gap-1.5">
            {visibleTabs.map((tab) => {
              const isActive = statusFilter === tab.id;
              const count = counts[tab.id] ?? 0;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setStatusFilter(tab.id)}
                  className={`shrink-0 h-8 px-3.5 rounded-full text-[11px] font-bold uppercase tracking-wider inline-flex items-center gap-1.5 transition-all cursor-pointer ${
                    isActive
                      ? "bg-[#ffce27] text-black shadow-[0_4px_12px_rgba(255,206,39,0.4)]"
                      : "bg-white/80 text-zinc-600 border border-zinc-200 hover:border-zinc-400 hover:text-black"
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`text-[10px] font-mono ${
                      isActive ? "text-black/75" : "text-zinc-400"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 2. Compact Expandable Order Cards */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded-2xl p-10 text-center">
          <p className="text-sm text-twom-muted">
            No orders match your filter.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filteredOrders.map((order) => {
            const isExpanded = Boolean(expandedIds[order.id]);
            const totalUnits =
              order.order_items?.reduce(
                (sum, item) => sum + item.quantity,
                0,
              ) || 0;
            const firstItem = order.order_items?.[0];
            const summaryLabel = firstItem
              ? `${firstItem.quantity}× ${firstItem.products?.name ?? "Piece"}${
                  order.order_items && order.order_items.length > 1
                    ? ` +${order.order_items.length - 1} more`
                    : ""
                }`
              : `${totalUnits} item(s)`;

            return (
              <div
                key={order.id}
                className="bg-white border border-zinc-200/90 rounded-2xl shadow-2xs overflow-hidden transition-shadow hover:shadow-sm"
              >
                {/* Compact 3-Line Summary Header (Always Visible) */}
                <button
                  type="button"
                  onClick={() => toggleExpand(order.id)}
                  aria-expanded={isExpanded}
                  className="w-full text-left p-4 flex flex-col gap-2 cursor-pointer hover:bg-zinc-50/50 transition-colors"
                >
                  {/* Line 1: Customer + Short ID | Status Badge */}
                  <div className="flex items-center justify-between gap-2 w-full">
                    <div className="min-w-0 flex items-baseline gap-2">
                      <span className="font-bold text-sm text-twom-title truncate">
                        {order.customer_name}
                      </span>
                      <span className="text-[11px] font-mono text-zinc-400 shrink-0">
                        #{order.id.slice(0, 8)}
                      </span>
                    </div>
                    <span
                      className={`shrink-0 text-[10px] uppercase tracking-wider px-2 py-0.5 font-bold rounded-full border ${getStatusBadgeStyle(
                        order.status,
                      )}`}
                    >
                      {order.status}
                    </span>
                  </div>

                  {/* Line 2: Item Summary | Total Amount */}
                  <div className="flex items-baseline justify-between gap-3 w-full">
                    <span className="text-xs text-zinc-600 truncate">
                      {summaryLabel}
                    </span>
                    <span className="font-zodiak font-bold text-base text-twom-title shrink-0">
                      {formatNaira(order.total_amount)}
                    </span>
                  </div>

                  {/* Line 3: Date + Shipping Snippet | Details Toggle */}
                  <div className="flex items-center justify-between gap-2 w-full pt-0.5 border-t border-zinc-100 text-[11px] text-zinc-500">
                    <span className="truncate font-mono">
                      {formatCompactDate(order.created_at)}
                      {order.shipping_address
                        ? ` · ${order.shipping_address}`
                        : ""}
                    </span>
                    <span className="shrink-0 inline-flex items-center gap-1 font-sans font-semibold text-black">
                      <span>{isExpanded ? "Hide" : "Details"}</span>
                      <ChevronDown
                        size={13}
                        className={`transition-transform duration-200 ${
                          isExpanded ? "rotate-180" : ""
                        }`}
                      />
                    </span>
                  </div>
                </button>

                {/* Expanded Full Details & Fulfillment Actions */}
                {isExpanded && (
                  <div className="px-4 pb-4 pt-3 border-t border-zinc-100 bg-zinc-50/50 flex flex-col md:flex-row gap-6 justify-between">
                    <div className="grow space-y-3">
                      <div className="text-xs space-y-1">
                        <p className="text-twom-muted">{order.customer_email}</p>
                        <p className="text-zinc-700 bg-white p-2.5 rounded-xl border border-zinc-200/80">
                          <span className="font-semibold text-black">
                            Shipping Address:{" "}
                          </span>
                          {order.shipping_address}
                        </p>
                        {order.payment_reference && (
                          <p className="text-[11px] font-mono text-zinc-400">
                            Paystack Ref: {order.payment_reference}
                          </p>
                        )}
                        {order.shipped_at && order.courier_name && (
                          <p className="text-[11px] font-mono text-blue-600">
                            Dispatched via {order.courier_name} on{" "}
                            {formatCompactDate(order.shipped_at)}
                          </p>
                        )}
                      </div>

                      <div className="border-t border-zinc-200/70 pt-3">
                        <p className="text-[10px] uppercase tracking-widest text-twom-muted font-mono mb-2">
                          Items Ordered
                        </p>
                        <div className="flex flex-col gap-1.5">
                          {order.order_items && order.order_items.length > 0 ? (
                            order.order_items.map((item) => (
                              <div
                                key={item.id}
                                className="flex justify-between items-center text-xs"
                              >
                                <span className="text-zinc-700">
                                  <span className="font-semibold text-twom-title">
                                    {item.quantity}×
                                  </span>{" "}
                                  {item.products?.name ?? "Product (archived)"}
                                </span>
                                <span className="text-twom-title font-medium">
                                  {formatNaira(
                                    item.price_at_time * item.quantity,
                                  )}
                                </span>
                              </div>
                            ))
                          ) : (
                            <p className="text-xs text-zinc-400 italic">
                              No items listed for this order.
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col justify-between items-start md:items-end border-t md:border-t-0 md:border-l border-zinc-200 pt-3 md:pt-0 md:pl-6 md:min-w-56">
                      <div className="mb-3 md:text-right">
                        <p className="text-[10px] uppercase tracking-widest text-twom-muted font-mono">
                          Total Amount
                        </p>
                        <p className="font-zodiak text-2xl text-twom-title font-bold">
                          {formatNaira(order.total_amount)}
                        </p>
                      </div>

                      <OrderActionPanel
                        orderId={order.id}
                        currentStatus={order.status}
                        courierName={order.courier_name}
                        trackingNumber={order.tracking_number}
                        trackingUrl={order.tracking_url ?? null}
                      />
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
