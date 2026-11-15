import type { Metadata } from "next";
import { isAuthenticated, isPasswordConfigured } from "@/lib/auth";
import { readDb } from "@/lib/db";
import AdminDashboard from "@/components/admin/AdminDashboard";
import LoginForm from "@/components/admin/LoginForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin Panel",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const authed = await isAuthenticated();
  if (!authed) {
    return <LoginForm passwordConfigured={isPasswordConfigured()} />;
  }

  const db = await readDb();
  return <AdminDashboard initialDb={db} />;
}
