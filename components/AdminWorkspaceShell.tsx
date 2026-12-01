"use client";

import { useState } from "react";
import Link from "next/link";
import AdminHeaderNav, { type AdminNavTab } from "@/components/AdminHeaderNav";
import AdminOverviewDashboard from "@/components/AdminOverviewDashboard";
import AdminProductsTable from "@/components/AdminProductsTable";
import AdminOrdersList from "@/components/AdminOrdersList";
import AdminPromosView from "@/components/AdminPromosView";
import AdminCustomersTable from "@/components/AdminCustomersTable";
import HeroManagerForm from "@/components/HeroManagerForm";
import type { AdminWorkspaceData } from "@/lib/admin-dashboard-data";

interface AdminWorkspaceShellProps {
  initialTab: AdminNavTab;
  data: AdminWorkspaceData;
}

const TAB_PATHS: Record<AdminNavTab, string> = {
  overview: "/admin",
  products: "/admin/products",
  orders: "/admin/orders",
  promos: "/admin/promos",
  customers: "/admin/customers",
  hero: "/admin/hero",
};

export default function AdminWorkspaceShell({
  initialTab,
  data,
}: AdminWorkspaceShellProps) {
  const [activeTab, setActiveTab] = useState<AdminNavTab>(initialTab);

  const handleSelectTab = (nextTab: AdminNavTab) => {
    setActiveTab(nextTab);
    if (typeof window !== "undefined") {
      const targetPath = TAB_PATHS[nextTab];
      if (window.location.pathname !== targetPath) {
        window.history.replaceState({}, "", targetPath);
      }
    }
  };

  return (
    <div className="min-h-screen bg-twom-bg pt-[4.25rem] md:pt-[4.75rem] pb-24 px-4 sm:px-6 md:px-12">
      <div className="max-w-6xl mx-auto">
        <AdminHeaderNav
          currentTab={activeTab}
          userEmail={data.userEmail}
          pendingOrdersCount={data.pendingOrdersCount}
          onSelectTab={handleSelectTab}
        />

        {/* Tab 1: Overview */}
        <div className={activeTab === "overview" ? "block" : "hidden"}>
          <AdminOverviewDashboard
            metrics={data.metrics}
            lowStockProducts={data.lowStockProducts}
            recentOrders={data.recentOrders}
            activeBanners={data.activeBanners}
            onNavigateTab={handleSelectTab}
          />
        </div>

        {/* Tab 2: All Products & Banners */}
        <div className={activeTab === "products" ? "block" : "hidden"}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="font-zodiak text-2xl text-twom-title">
                All Atelier Pieces &amp; Banners
              </h2>
              <p className="text-xs text-twom-muted mt-0.5">
                Pin Single Pieces (★) to the Top Featured Row, manage Campaign Banners, or update inventory.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Link
                href="/admin/products/new"
                className="bg-black hover:bg-zinc-800 text-white px-4 py-2 rounded-full text-xs uppercase tracking-wider font-bold transition-colors"
              >
                + Add Single Piece
              </Link>
              <Link
                href="/admin/products/new?mode=banner"
                className="bg-[#ffce27] hover:brightness-95 text-black px-4 py-2 rounded-full text-xs uppercase tracking-wider font-bold transition-all shadow-[0_4px_12px_rgba(255,206,39,0.4)]"
              >
                + Create Campaign Banner
              </Link>
            </div>
          </div>

          <AdminProductsTable
            initialProducts={data.products}
            bannerBreakdownCounts={data.bannerBreakdownCounts}
          />
        </div>

        {/* Tab 3: Customer Orders */}
        <div className={activeTab === "orders" ? "block" : "hidden"}>
          <div className="mb-4">
            <h2 className="font-zodiak text-2xl text-twom-title">
              Customer Orders
            </h2>
            <p className="text-xs text-twom-muted mt-0.5">
              Tap any order card to view shipping details and fulfillment actions.
            </p>
          </div>

          <AdminOrdersList orders={data.orders} />
        </div>

        {/* Tab 4: Promo Codes */}
        <div className={activeTab === "promos" ? "block" : "hidden"}>
          <AdminPromosView initialPromos={data.promos} />
        </div>

        {/* Tab 5: Customers */}
        <div className={activeTab === "customers" ? "block" : "hidden"}>
          <div className="mb-5">
            <h2 className="font-zodiak text-2xl text-twom-title">
              Client Directory
            </h2>
            <p className="text-xs text-twom-muted mt-0.5">
              Review customer profiles, purchasing history, and client lifetime value (LTV).
            </p>
          </div>

          <AdminCustomersTable initialCustomers={data.customers} />
        </div>

        {/* Tab 6: Hero CMS */}
        <div className={activeTab === "hero" ? "block" : "hidden"}>
          <HeroManagerForm initialHero={data.hero} />
        </div>
      </div>
    </div>
  );
}
