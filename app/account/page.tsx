import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { LogoutButton } from "@/components/store/logout-button";
import { OrderCard } from "@/components/store/order-card";
import { PageShell } from "@/components/store/page-shell";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";
import { getPaidOrders } from "@/lib/orders";

export const metadata: Metadata = { title: "Your account" };

async function Account() {
  const user = await requireUser("/account");
  const orders = await getPaidOrders(user.id);
  return (
    <>
      <h1 className="type-wide text-4xl leading-none break-words lg:text-6xl">Hey, {user.name}</h1>
      <p className="mt-4 text-muted-foreground">Logged in as {user.email}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild size="lg" className="rounded-full">
          <Link href="/#products">Shop beanies</Link>
        </Button>
        {user.isAdmin && (
          <Button asChild size="lg" variant="secondary" className="rounded-full">
            <Link href="/admin">Open dashboard</Link>
          </Button>
        )}
        <LogoutButton />
      </div>
      <h2 className="mt-14 text-2xl font-bold tracking-tight">Your orders</h2>
      {orders.length ? (
        <ul className="mt-4 grid gap-4 lg:grid-cols-2">
          {orders.map((order) => (
            <li key={order._id}>
              <OrderCard order={order} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-muted-foreground">Nothing yet. Orders show up here once they&rsquo;re paid.</p>
      )}
    </>
  );
}

export default function AccountPage() {
  return (
    <PageShell>
      <Suspense fallback={<div className="h-40 max-w-xl animate-pulse rounded-2xl bg-muted" />}>
        <Account />
      </Suspense>
    </PageShell>
  );
}
