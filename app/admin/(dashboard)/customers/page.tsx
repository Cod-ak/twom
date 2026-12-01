import { connection } from "next/server";
import AdminWorkspaceShell from "@/components/AdminWorkspaceShell";
import { getAdminWorkspaceData } from "@/lib/admin-dashboard-data";

export const instant = false;

export default async function AdminCustomersPage() {
  await connection();
  const data = await getAdminWorkspaceData();
  return <AdminWorkspaceShell initialTab="customers" data={data} />;
}
