import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { ClearCart } from "@/components/store/clear-cart";
import {
  BeanieRain,
  KeepChecking,
  Receipt,
  ResultTitle,
  Rise,
  StatusMark,
  type OrderStatus,
} from "@/components/store/order-result";
import { PageShell } from "@/components/store/page-shell";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";
import { readProducts } from "@/lib/catalog";
import { confirmOrder, getOrder } from "@/lib/orders";

export const metadata: Metadata = { title: "Your order" };

type Action = { href: string; label: string };

const shop: Action = { href: "/#products", label: "Keep shopping" };
const account: Action = { href: "/account", label: "See your orders" };

const copy: Record<OrderStatus, { title: string; text: string; actions: Action[] }> = {
  paid: { title: "You’re offscript", text: "Payment received. Thanks for your order. You can find it in your account any time.", actions: [shop, account] },
  pending: { title: "Still confirming", text: "Paystack hasn't confirmed this payment yet. Don't pay again. This page keeps checking for two minutes.", actions: [account] },
  failed: { title: "Payment didn’t go through", text: "This payment wasn't completed. Your cart is still here if you want to try again.", actions: [{ href: "/checkout", label: "Back to checkout" }] },
  unknown: { title: "We can’t find that order", text: "Check your account for orders you've paid for.", actions: [account] },
};

async function Result({ searchParams }: Pick<PageProps<"/checkout/complete">, "searchParams">) {
  const { reference } = await searchParams;
  const id = typeof reference === "string" ? reference : "";
  const user = await requireUser(`/checkout/complete?reference=${encodeURIComponent(id)}`);

  const order = id ? await getOrder(id, user.id) : null;
  const status: OrderStatus = order
    ? await confirmOrder(id).catch((error) => {
        // Next.js stops background renders by throwing. That isn't a failed check.
        unstable_rethrow(error);
        console.error(error);
        return "pending" as const;
      })
    : "unknown";
  const { title, text, actions } = copy[status];

  const showReceipt = order && (status === "paid" || status === "pending");
  // Photos are a bonus: the receipt still works without them, or for a product that has since been deleted.
  const products = showReceipt ? await readProducts().catch(() => []) : [];
  const lines = (order?.lines ?? []).map((line) => ({
    ...line,
    image: products.find((product) => product.slug === line.slug)?.image,
  }));
  const images = lines.flatMap(({ image }) => image ?? []);

  return (
    // The key replays the entrance when a pending payment turns into a paid one.
    <div key={status} className={showReceipt ? "grid items-center gap-12 lg:grid-cols-2 lg:gap-16" : undefined}>
      {status === "paid" && <ClearCart orderId={id} />}
      {status === "paid" && images.length > 0 && <BeanieRain images={images} />}
      {status === "pending" && <KeepChecking />}
      <div>
        <StatusMark status={status} />
        <div className="mt-8">
          <ResultTitle>{title}</ResultTitle>
        </div>
        <Rise delay={0.6}>
          <p role="status" className="mt-5 max-w-md text-lg text-muted-foreground">
            {text}
          </p>
        </Rise>
        <Rise delay={0.75} className="mt-8 flex flex-wrap gap-3">
          {actions.map(({ href, label }, index) => (
            <Button key={href} asChild size="lg" variant={index ? "outline" : "default"} className={index ? "rounded-full bg-card px-6" : "rounded-full px-6"}>
              <Link href={href}>{label}</Link>
            </Button>
          ))}
        </Rise>
      </div>
      {showReceipt && (
        <Receipt
          reference={order._id}
          date={(order.paidAt ?? order.createdAt).toLocaleDateString("en-GB", { dateStyle: "long", timeZone: "Africa/Lagos" })}
          total={order.amount / 100}
          paid={status === "paid"}
          lines={lines}
        />
      )}
    </div>
  );
}

export default function CompletePage({ searchParams }: PageProps<"/checkout/complete">) {
  return (
    <PageShell className="flex flex-col justify-center">
      <Suspense
        fallback={
          <p role="status" className="flex items-center justify-center gap-3 text-lg font-medium">
            <LoaderCircle className="animate-spin" /> Checking your payment
          </p>
        }
      >
        <Result searchParams={searchParams} />
      </Suspense>
    </PageShell>
  );
}
