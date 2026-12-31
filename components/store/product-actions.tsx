"use client";

import { Heart, Plus, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import type { Product } from "@/lib/products";
import { addToCart, toggleWishlist, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

type Props = { product: Product; className?: string };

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
  const add = () => {
    addToCart(product.slug);
    toast.success(`${product.name} is in your cart`);
  };
  return compact ? (
    <Button
      variant="secondary"
      size="icon-sm"
      aria-label={`Add ${product.name} to cart`}
      onClick={add}
      className={cn("rounded-full active:scale-90", className)}
    >
      <Plus />
    </Button>
  ) : (
    <Button size="lg" onClick={add} className={cn("rounded-full", className)}>
      <ShoppingBag /> Add to cart
    </Button>
  );
}
