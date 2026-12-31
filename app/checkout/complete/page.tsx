import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { ClearCart } from "@/components/store/clear-cart";
import { OrderCard } from "@/components/store/order-card";
import { PageShell } from "@/components/store/page-shell";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";
import { confirmOrder, getOrder } from "@/lib/orders";

export const metadata: Metadata = { title: "Your order" };

const copy = {
  paid: { title: "You're offscript", text: "Payment received. Thanks for your order.", href: "/#products", action: "Keep shopping" },
  pending: { title: "Still confirming", text: "Paystack hasn't confirmed this payment yet. Don't pay again. Refresh this page in a minute.", href: "/account", action: "Go to your account" },
  failed: { title: "Payment didn't go through", text: "This payment wasn't completed. Your cart is still here if you want to try again.", href: "/checkout", action: "Back to checkout" },
  unknown: { title: "We can't find that order", text: "Check your account for orders you've paid for.", href: "/account", action: "Go to your account" },
};

async function Result({ searchParams }: Pick<PageProps<"/checkout/complete">, "searchParams">) {
  const { reference } = await searchParams;
  const id = typeof reference === "string" ? reference : "";
  const user = await requireUser(`/checkout/complete?reference=${encodeURIComponent(id)}`);

  const order = id ? await getOrder(id, user.id) : null;
  const status = order
    ? await confirmOrder(id).catch((error) => {
        console.error(error);
        return "pending" as const;
      })
    : "unknown";
  const { title, text, href, action } = copy[status];

  return (
    <>
      {status === "paid" && <ClearCart orderId={id} />}
      <h1 className="type-wide text-4xl leading-none text-balance lg:text-6xl">{title}</h1>
      <p className="mt-4 max-w-md text-muted-foreground">{text}</p>
      {order && status !== "failed" && (
        <div className="mt-8 max-w-xl">
          <OrderCard order={order} />
        </div>
      )}
      <Button asChild size="lg" className="mt-8 rounded-full">
        <Link href={href}>{action}</Link>
      </Button>
    </>
  );
}

export default function CompletePage({ searchParams }: PageProps<"/checkout/complete">) {
  return (
    <PageShell>
      <Suspense fallback={<div className="h-64 max-w-xl animate-pulse rounded-2xl bg-muted" />}>
        <Result searchParams={searchParams} />
      </Suspense>
    </PageShell>
  );
}
