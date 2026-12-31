import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { AdminNav } from "@/components/admin/admin-nav";
import { LogoutButton } from "@/components/store/logout-button";
import { getUnreadCount } from "@/lib/admin";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s | OFFSCRIPT dashboard" },
  robots: { index: false },
};

async function Shell({ children }: { children: React.ReactNode }) {
  const user = await requireAdmin();
  return (
    <div className="frame flex min-h-[calc(100svh-1.5rem)] flex-col lg:min-h-[calc(100svh-2.5rem)] lg:flex-row">
      <aside className="flex flex-col gap-5 px-4 pt-5 lg:w-60 lg:shrink-0 lg:border-r lg:py-8">
        <Link href="/admin" className="type-logo px-4 text-3xl leading-none">
          OFFSCRIPT
        </Link>
        <AdminNav unread={await getUnreadCount()} />
        <div className="mt-auto hidden space-y-3 px-4 lg:block">
          <p className="text-xs break-all text-muted-foreground">{user.email}</p>
          <LogoutButton />
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-4 py-8 lg:px-10">{children}</main>
    </div>
  );
}

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="p-3 lg:p-5">
      <Suspense fallback={<div className="frame min-h-[calc(100svh-2.5rem)] animate-pulse" />}>
        <Shell>{children}</Shell>
      </Suspense>
    </div>
  );
}
