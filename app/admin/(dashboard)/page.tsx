import { connection } from "next/server";
import AdminWorkspaceShell from "@/components/AdminWorkspaceShell";
import { getAdminWorkspaceData } from "@/lib/admin-dashboard-data";

export const instant = false;

export default async function AdminDashboard() {
  await connection();
  const data = await getAdminWorkspaceData();
  return <AdminWorkspaceShell initialTab="overview" data={data} />;
}
