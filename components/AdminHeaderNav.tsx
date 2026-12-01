"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { adminSignOut } from "@/app/admin/(dashboard)/actions";

export type AdminNavTab =
  | "overview"
  | "products"
  | "orders"
  | "promos"
  | "customers"
  | "hero";

interface AdminHeaderNavProps {
  currentTab?: AdminNavTab;
  userEmail?: string;
  pendingOrdersCount?: number;
  onSelectTab?: (tab: AdminNavTab) => void;
}

const ADMIN_NAV_ITEMS: Array<{
  id: AdminNavTab;
  href: string;
  label: string;
}> = [
  { id: "overview", href: "/admin", label: "Overview" },
  { id: "products", href: "/admin/products", label: "Products" },
  { id: "orders", href: "/admin/orders", label: "Orders" },
  { id: "promos", href: "/admin/promos", label: "Promos" },
  { id: "customers", href: "/admin/customers", label: "Customers" },
  { id: "hero", href: "/admin/hero", label: "Hero" },
];

export default function AdminHeaderNav({
  currentTab = "overview",
  userEmail,
  pendingOrdersCount,
  onSelectTab,
}: AdminHeaderNavProps) {
  return (
    <header className="mb-5 pb-4 border-b border-zinc-200/80 space-y-3.5">
      {/* Top Row: Portal Title + Utility Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <span className="text-[10px] uppercase tracking-[0.25em] text-twom-muted font-mono block">
            Atelier Management
          </span>
          <div className="flex items-baseline flex-wrap gap-x-2.5 gap-y-0.5 mt-0.5">
            <h1 className="font-zodiak text-2xl sm:text-3xl text-twom-title leading-tight">
              Admin Portal
            </h1>
            {userEmail && (
              <span className="text-[11px] text-twom-muted font-mono truncate max-w-[230px] sm:max-w-none">
                · {userEmail}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <Link
            href="/products"
            target="_blank"
            rel="noreferrer"
            className="px-3 py-1.5 rounded-full text-[11px] uppercase tracking-wider font-medium text-zinc-700 hover:text-black bg-white/80 border border-zinc-200 hover:border-black transition-colors"
          >
            Live Store ↗
          </Link>

          <a
            href="https://vercel.com/dashboard"
            target="_blank"
            rel="noreferrer"
            title="Open Vercel Web Analytics"
            className="px-3 py-1.5 rounded-full text-[11px] uppercase tracking-wider font-medium text-zinc-700 hover:text-black bg-white/80 border border-zinc-200 hover:border-black transition-colors"
          >
            Analytics ↗
          </a>

          <form action={adminSignOut}>
            <button
              type="submit"
              className="px-3 py-1.5 rounded-full text-[11px] uppercase tracking-wider font-medium text-zinc-600 bg-white/80 border border-zinc-300 hover:text-black hover:border-black transition-colors cursor-pointer"
            >
              Log Out
            </button>
          </form>
        </div>
      </div>

      {/* 1-Tap Scrollable Pill Navigation Bar (Works across Mobile & Desktop) */}
      <nav
        aria-label="Admin workspace sections"
        data-lenis-prevent-horizontal
        className="w-full overflow-x-auto no-scrollbar -mx-1 px-1 py-0.5"
      >
        <div className="inline-flex sm:flex items-center gap-1 p-1.5 rounded-full bg-white/80 backdrop-blur-md border border-zinc-200/90 shadow-[0_6px_24px_rgba(0,0,0,0.05)] min-w-full sm:min-w-0 sm:w-fit">
          {ADMIN_NAV_ITEMS.map((item) => {
            const isActive = item.id === currentTab;
            const showCount =
              item.id === "orders" &&
              typeof pendingOrdersCount === "number" &&
              pendingOrdersCount > 0;

            const pillClasses = `relative shrink-0 h-8 px-4 rounded-full font-nippo italic uppercase tracking-wider text-xs font-bold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors cursor-pointer ${
              isActive
                ? "text-[#111111]"
                : "text-[#52525b] hover:text-[#111111]"
            }`;

            const pillContent = (
              <>
                {isActive && (
                  <motion.span
                    layoutId="admin-nav-active-pill"
                    className="absolute inset-0 rounded-full bg-[#ffce27]"
                    style={{
                      boxShadow: "0 4px 14px rgba(255, 206, 39, 0.45)",
                    }}
                    transition={{
                      type: "spring",
                      duration: 0.35,
                      bounce: 0.18,
                    }}
                  />
                )}
                <span className="relative z-10">{item.label}</span>
                {showCount && (
                  <span
                    className={`relative z-10 inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-mono not-italic font-bold ${
                      isActive
                        ? "bg-black text-[#ffce27]"
                        : "bg-black text-white"
                    }`}
                  >
                    {pendingOrdersCount}
                  </span>
                )}
              </>
            );

            if (onSelectTab) {
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? "page" : undefined}
                  className={pillClasses}
                >
                  {pillContent}
                </button>
              );
            }

            return (
              <Link
                key={item.id}
                href={item.href}
                aria-current={isActive ? "page" : undefined}
                className={pillClasses}
              >
                {pillContent}
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
