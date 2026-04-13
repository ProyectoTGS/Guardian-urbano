import { AdminLoginScreen } from "@/components/admin-login-screen";
import { AdminPanelClient } from "@/components/admin-panel-client";
import { hasAdminSession } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const isAuthenticated = await hasAdminSession();

  return isAuthenticated ? <AdminPanelClient /> : <AdminLoginScreen />;
}
