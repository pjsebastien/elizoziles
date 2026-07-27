import type { Metadata } from "next";
import { requireAdmin } from "@/lib/auth";
import { AdminShell } from "@/components/admin/AdminShell";
import { getPendingCount, getUnreadMessagesCount } from "@/lib/data";

export const metadata: Metadata = {
  title: "Gestion",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const [pending, unread] = await Promise.all([getPendingCount(), getUnreadMessagesCount()]);
  return (
    <AdminShell pendingCount={pending} unreadCount={unread}>
      {children}
    </AdminShell>
  );
}
