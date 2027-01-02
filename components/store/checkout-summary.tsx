"use client";

import { useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LoaderCircle, Lock } from "lucide-react";
import { toast } from "sonner";
import { startPayment } from "@/app/checkout/actions";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/products";
import { useStore } from "@/lib/store";
import { StockNote } from "./product-actions";
import { useProducts } from "./products-provider";

export function CheckoutSummary({ email }: { email: string }) {
  const products = useProducts();
  const { cart } = useStore();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const lines = products.filter((product) => cart[product.slug]);
  const total = lines.reduce((sum, product) => sum + cart[product.slug] * product.price, 0);

  if (!lines.length) {
    return (
      <div className="mt-8">
        <p className="text-muted-foreground">Your cart is empty. Pick a beanie and come back.</p>
        <Button asChild size="lg" className="mt-6 rounded-full">
          <Link href="/#products">Shop beanies</Link>
        </Button>
      </div>
    );
  }

  const pay = () =>
    startTransition(async () => {
      try {
        const result = await startPayment(cart);
        if ("login" in result) router.push("/login?next=/checkout");
        else if ("url" in result) window.location.assign(result.url);
        else toast.error(result.error);
      } catch {
        toast.error("We couldn't start payment. Try again.");
      }
    });

  return (
    <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_24rem]">
      <ul className="space-y-3">
        {lines.map((product) => (
          <li key={product.slug} className="flex items-center gap-4 rounded-2xl bg-card p-4">
            <Image {...product.image} alt="" sizes="96px" className="size-20 object-contain" />
            <div className="min-w-0 flex-1">
              <p className="font-bold">{product.name}</p>
              <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                Quantity: {cart[product.slug]} <StockNote product={product} />
              </p>
            </div>
            <p className="font-bold tabular-nums">{formatPrice(product.price * cart[product.slug])}</p>
          </li>
        ))}
      </ul>
      <div className="rounded-2xl bg-card p-6">
        <p className="text-sm text-muted-foreground">Ordering as</p>
        <p className="font-medium break-all">{email}</p>
        <p className="mt-6 flex justify-between text-lg font-bold">
          Total <span className="tabular-nums">{formatPrice(total)}</span>
        </p>
        <Button size="lg" disabled={pending} onClick={pay} className="mt-6 h-12 w-full rounded-full">
          {pending ? <LoaderCircle className="animate-spin" /> : <Lock />} Pay with Paystack
        </Button>
        <p className="mt-3 text-center text-xs text-muted-foreground">
          You&rsquo;ll finish paying on Paystack&rsquo;s secure page.
        </p>
      </div>
    </div>
  );
}
