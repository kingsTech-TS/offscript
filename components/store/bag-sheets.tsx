"use client";

import Image from "next/image";
import Link from "next/link";
import { Heart, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { formatPrice, type Product } from "@/lib/products";
import { setQuantity, useStore } from "@/lib/store";
import { AddToCartButton, StockNote, WishlistButton } from "./product-actions";
import { useProducts } from "./products-provider";

/** The most of one beanie checkout accepts. */
const MAX_QUANTITY = 99;
const round = "rounded-full bg-card hover:bg-lime hover:text-forest";

function Row({ product, children }: { product: Product; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-4 rounded-xl bg-card p-3">
      <SheetClose asChild>
        <Link href={`/products/${product.slug}`} className="shrink-0">
          <Image
            {...product.image}
            alt={product.name}
            sizes="80px"
            className="size-20 object-contain"
          />
        </Link>
      </SheetClose>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{product.name}</p>
        <p className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          {formatPrice(product.price)} <StockNote product={product} />
        </p>
        <div className="mt-1 flex items-center gap-1">{children}</div>
      </div>
    </li>
  );
}

export function CartSheet() {
  const products = useProducts();
  const { cart } = useStore();
  const lines = products.filter((product) => cart[product.slug]);
  const count = lines.reduce((sum, product) => sum + cart[product.slug], 0);
  const total = lines.reduce((sum, p) => sum + cart[p.slug] * p.price, 0);

  return (
    <Sheet>
      <SheetTrigger className="group flex items-center gap-2 rounded-full text-sm font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-ring">
        <span className="relative grid size-9 place-items-center rounded-full bg-card transition-colors group-hover:bg-lime group-hover:text-forest">
          <ShoppingBag className="size-4" />
          {count > 0 && (
            <span className="absolute top-2 right-2 size-2 rounded-full bg-orange-500" />
          )}
        </span>
        <span className="tabular-nums">Cart({count})</span>
      </SheetTrigger>
      <SheetContent className="w-full">
        <SheetHeader>
          <SheetTitle className="type-wide text-2xl">Your cart</SheetTitle>
          <SheetDescription>
            {count ? `${count} ${count === 1 ? "beanie" : "beanies"}` : "Nothing in here yet. Pick a beanie to get started."}
          </SheetDescription>
        </SheetHeader>
        <ul className="flex-1 space-y-3 overflow-y-auto px-4">
          {lines.map((product) => {
            const quantity = cart[product.slug];
            return (
              <Row key={product.slug} product={product}>
                <Button variant="ghost" size="icon-sm" aria-label={`Remove one ${product.name}`} onClick={() => setQuantity(product.slug, quantity - 1)}>
                  <Minus />
                </Button>
                <span className="w-6 text-center text-sm tabular-nums">{quantity}</span>
                <Button variant="ghost" size="icon-sm" disabled={quantity >= (product.left ?? MAX_QUANTITY)} aria-label={`Add one ${product.name}`} onClick={() => setQuantity(product.slug, quantity + 1)}>
                  <Plus />
                </Button>
                <Button variant="ghost" size="icon-sm" className="ml-auto" aria-label={`Remove ${product.name} from cart`} onClick={() => setQuantity(product.slug, 0)}>
                  <Trash2 />
                </Button>
              </Row>
            );
          })}
        </ul>
        {count > 0 && (
          <SheetFooter>
            <p className="flex justify-between font-semibold">
              Subtotal <span className="tabular-nums">{formatPrice(total)}</span>
            </p>
            <SheetClose asChild>
              <Button asChild size="lg" className="rounded-full">
                <Link href="/checkout">Check out</Link>
              </Button>
            </SheetClose>
          </SheetFooter>
        )}
      </SheetContent>
    </Sheet>
  );
}

export function WishlistSheet() {
  const products = useProducts();
  const { wishlist } = useStore();
  const saved = products.filter((product) => wishlist.includes(product.slug));
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className={round} aria-label={`Wishlist, ${saved.length} saved`}>
          <Heart className={saved.length ? "fill-red-500 text-red-500" : undefined} />
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full">
        <SheetHeader>
          <SheetTitle className="type-wide text-2xl">Wishlist</SheetTitle>
          <SheetDescription>
            {saved.length ? `${saved.length} saved` : "Tap the heart on a beanie to save it here."}
          </SheetDescription>
        </SheetHeader>
        <ul className="flex-1 space-y-3 overflow-y-auto px-4 pb-4">
          {saved.map((product) => (
            <Row key={product.slug} product={product}>
              <AddToCartButton product={product} compact />
              <WishlistButton product={product} />
            </Row>
          ))}
        </ul>
      </SheetContent>
    </Sheet>
  );
}
