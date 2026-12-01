import { connection } from "next/server";
import AdminWorkspaceShell from "@/components/AdminWorkspaceShell";
import { getAdminWorkspaceData } from "@/lib/admin-dashboard-data";

export const instant = false;

export default async function AdminOrdersPage() {
  await connection();
  const data = await getAdminWorkspaceData();
  return <AdminWorkspaceShell initialTab="orders" data={data} />;
}
