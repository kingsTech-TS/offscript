import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckoutSummary } from "@/components/store/checkout-summary";
import { PageShell } from "@/components/store/page-shell";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Checkout" };

async function Checkout() {
  const user = await requireUser("/checkout");
  return <CheckoutSummary email={user.email} />;
}

export default function CheckoutPage() {
  return (
    <PageShell>
      <h1 className="type-wide text-4xl leading-none lg:text-6xl">Checkout</h1>
      <Suspense fallback={<div className="mt-8 h-64 animate-pulse rounded-2xl bg-muted" />}>
        <Checkout />
      </Suspense>
    </PageShell>
  );
}
