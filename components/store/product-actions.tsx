"use client";

import { Heart, Plus, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { Product } from "@/lib/products";
import { addToCart, toggleWishlist, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

type Props = { product: Product; className?: string };

/** "Only 3 left" or "Sold out". Renders nothing while there's plenty. */
export function StockNote({ product: { left }, className }: Props) {
  if (left === undefined) return null;
  return (
    <span
      className={cn(
        "w-fit rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap",
        left ? "bg-lime text-forest" : "bg-primary text-primary-foreground",
        className,
      )}
    >
      {left ? `Only ${left} left` : "Sold out"}
    </span>
  );
}

export function WishlistButton({ product, className }: Props) {
  const saved = useStore().wishlist.includes(product.slug);
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-pressed={saved}
      aria-label={`Save ${product.name} to wishlist`}
      onClick={() => toggleWishlist(product.slug)}
      className={cn("rounded-full active:scale-90", className)}
    >
      <Heart className={cn("text-red-500", saved && "fill-red-500")} />
    </Button>
  );
}

export function AddToCartButton({
  product,
  className,
  compact = false,
}: Props & { compact?: boolean }) {
  const inCart = useStore().cart[product.slug] ?? 0;
  const soldOut = product.left === 0;
  const add = () => {
    if (product.left !== undefined && inCart >= product.left) {
      toast.error(`Only ${product.left} left, and ${product.left === 1 ? "it's" : "they're"} already in your cart`);
      return;
    }
    addToCart(product.slug);
    toast.success(`${product.name} is in your cart`);
  };
  return compact ? (
    <Button
      variant="secondary"
      size="icon-sm"
      aria-label={soldOut ? `${product.name} is sold out` : `Add ${product.name} to cart`}
      disabled={soldOut}
      onClick={add}
      className={cn("rounded-full active:scale-90", className)}
    >
      <Plus />
    </Button>
  ) : (
    <Button size="lg" disabled={soldOut} onClick={add} className={cn("rounded-full", className)}>
      <ShoppingBag /> {soldOut ? "Sold out" : "Add to cart"}
    </Button>
  );
}
