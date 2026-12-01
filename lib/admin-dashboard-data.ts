import { createClient } from "@/lib/supabase-server";
import type { BannerBreakdownCounts } from "@/components/AdminProductsTable";
import type { ActiveBannerSummary } from "@/components/AdminOverviewDashboard";
import type {
  AdminOrder,
  CustomerSummary,
  HeroSection,
  OrderStatus,
  Product,
  PromoCode,
} from "@/lib/types";

interface RawProfile {
  id: string;
  email: string | null;
  role: string;
  created_at: string;
}

const CONFIRMED_STATUSES: OrderStatus[] = [
  "paid",
  "processing",
  "shipped",
  "delivered",
];

const DEFAULT_HERO: HeroSection = {
  headline: "Find your fit.",
  subheadline: "",
  button_text: "Explore styles",
  button_link: "/products",
  video_url:
    "https://wygcegdwyaajxzjkczis.supabase.co/storage/v1/object/public/hero-videos/hero/main/video.mp4",
  poster_url:
    "https://wygcegdwyaajxzjkczis.supabase.co/storage/v1/object/public/hero-posters/hero/main/poster.jpeg",
};

export interface AdminWorkspaceData {
  userEmail?: string;
  pendingOrdersCount: number;
  metrics: {
    totalRevenue: number;
    todayRevenue: number;
    todayOrdersCount: number;
    totalOrdersCount: number;
    pendingFulfillmentCount: number;
    activeProductsCount: number;
    lowStockCount: number;
  };
  lowStockProducts: Product[];
  recentOrders: AdminOrder[];
  activeBanners: ActiveBannerSummary[];
  products: Product[];
  bannerBreakdownCounts: BannerBreakdownCounts;
  orders: AdminOrder[];
  promos: PromoCode[];
  customers: CustomerSummary[];
  hero: HeroSection;
}

export async function getAdminWorkspaceData(): Promise<AdminWorkspaceData> {
  const supabase = await createClient();

  const [
    userRes,
    ordersRes,
    productsRes,
    bannerItemsRes,
    promosRes,
    profilesRes,
    heroRes,
  ] = await Promise.all([
    supabase.auth.getUser(),
    supabase
      .from("orders")
      .select(
        `
        id,
        customer_name,
        customer_email,
        shipping_address,
        total_amount,
        status,
        payment_reference,
        payment_channel,
        paid_at,
        created_at,
        courier_name,
        tracking_number,
        tracking_url,
        processing_at,
        shipped_at,
        delivered_at,
        order_items (
          id,
          order_id,
          product_id,
          quantity,
          price_at_time,
          products (
            name,
            image_url
          )
        )
      `,
      )
      .order("created_at", { ascending: false }),
    supabase
      .from("products")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("campaign_banner_items")
      .select("banner_product_id, tab_type"),
    supabase
      .from("promo_codes")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("profiles")
      .select("id, email, role, created_at")
      .order("created_at", { ascending: false }),
    supabase
      .from("hero_sections")
      .select("*")
      .eq("is_active", true)
      .maybeSingle(),
  ]);

  const userEmail = userRes.data.user?.email;
  const orders = (ordersRes.data as unknown as AdminOrder[]) || [];
  const products = (productsRes.data as Product[]) || [];
  const promos = (promosRes.data as PromoCode[]) || [];
  const profiles = (profilesRes.data as RawProfile[]) || [];
  const hero: HeroSection = (heroRes.data as HeroSection | null) || DEFAULT_HERO;

  // Banner breakdown counts
  const bannerBreakdownCounts: BannerBreakdownCounts = {};
  if (bannerItemsRes.data) {
    for (const row of bannerItemsRes.data as Array<{
      banner_product_id: string;
      tab_type: "apparel" | "accessories";
    }>) {
      if (!bannerBreakdownCounts[row.banner_product_id]) {
        bannerBreakdownCounts[row.banner_product_id] = {
          apparel: 0,
          accessories: 0,
        };
      }
      if (row.tab_type === "apparel") {
        bannerBreakdownCounts[row.banner_product_id].apparel += 1;
      } else if (row.tab_type === "accessories") {
        bannerBreakdownCounts[row.banner_product_id].accessories += 1;
      }
    }
  }

  // Overview derived metrics
  const activeProducts = products.filter((p) => p.is_active);
  const singlePieces = activeProducts.filter((p) => !p.is_campaign_banner);
  const campaignBannersRaw = activeProducts
    .filter((p) => Boolean(p.is_campaign_banner))
    .sort((a, b) => (a.banner_order ?? 0) - (b.banner_order ?? 0));

  const activeBanners: ActiveBannerSummary[] = campaignBannersRaw.map((b) => {
    const counts = bannerBreakdownCounts[b.id] ?? {
      apparel: 0,
      accessories: 0,
    };
    return {
      id: b.id,
      title: b.banner_title?.trim() || b.name,
      imageUrl: b.image_url,
      bannerOrder: b.banner_order ?? 0,
      apparelCount: counts.apparel,
      accessoriesCount: counts.accessories,
    };
  });

  const totalRevenue = orders.reduce((sum, order) => {
    if (CONFIRMED_STATUSES.includes(order.status)) {
      return sum + (order.total_amount || 0);
    }
    return sum;
  }, 0);

  const now = new Date();
  const todayStart = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  ).getTime();
  const todayOrders = orders.filter((o) => {
    const orderTime = new Date(o.created_at).getTime();
    return orderTime >= todayStart && CONFIRMED_STATUSES.includes(o.status);
  });
  const todayRevenue = todayOrders.reduce(
    (sum, o) => sum + (o.total_amount || 0),
    0,
  );

  const pendingFulfillmentCount = orders.filter((o) =>
    ["paid", "processing"].includes(o.status),
  ).length;

  const lowStockProducts = singlePieces
    .filter((p) => p.stock_quantity < 5)
    .sort((a, b) => a.stock_quantity - b.stock_quantity);

  // Customers aggregation
  const customerMap = new Map<string, CustomerSummary>();
  for (const p of profiles) {
    if (!p.email) continue;
    const key = p.email.toLowerCase().trim();
    customerMap.set(key, {
      id: p.id,
      email: p.email,
      name: p.email.split("@")[0],
      is_registered: true,
      role: p.role,
      orders_count: 0,
      lifetime_spend: 0,
      first_seen: p.created_at,
      last_order_date: null,
      latest_shipping_address: null,
      orders: [],
    });
  }

  for (const o of orders) {
    if (!o.customer_email) continue;
    const key = o.customer_email.toLowerCase().trim();
    let client = customerMap.get(key);

    if (!client) {
      client = {
        id: o.id,
        email: o.customer_email,
        name: o.customer_name || o.customer_email.split("@")[0],
        is_registered: false,
        orders_count: 0,
        lifetime_spend: 0,
        first_seen: o.created_at,
        last_order_date: null,
        latest_shipping_address: o.shipping_address || null,
        orders: [],
      };
      customerMap.set(key, client);
    } else {
      if (o.customer_name && client.name === client.email.split("@")[0]) {
        client.name = o.customer_name;
      }
      if (!client.latest_shipping_address && o.shipping_address) {
        client.latest_shipping_address = o.shipping_address;
      }
    }

    client.orders_count += 1;
    if (CONFIRMED_STATUSES.includes(o.status)) {
      client.lifetime_spend += o.total_amount || 0;
    }
    if (
      !client.last_order_date ||
      new Date(o.created_at) > new Date(client.last_order_date)
    ) {
      client.last_order_date = o.created_at;
    }

    const itemsCount =
      o.order_items?.reduce((sum, item) => sum + (item.quantity || 0), 0) || 0;
    client.orders.push({
      id: o.id,
      total_amount: o.total_amount,
      status: o.status,
      created_at: o.created_at,
      items_count: itemsCount,
    });
  }

  const customers = Array.from(customerMap.values()).sort(
    (a, b) => b.lifetime_spend - a.lifetime_spend,
  );

  return {
    userEmail,
    pendingOrdersCount: pendingFulfillmentCount,
    metrics: {
      totalRevenue,
      todayRevenue,
      todayOrdersCount: todayOrders.length,
      totalOrdersCount: orders.length,
      pendingFulfillmentCount,
      activeProductsCount: singlePieces.length,
      lowStockCount: lowStockProducts.length,
    },
    lowStockProducts,
    recentOrders: orders.slice(0, 5),
    activeBanners,
    products,
    bannerBreakdownCounts,
    orders,
    promos,
    customers,
    hero,
  };
}
