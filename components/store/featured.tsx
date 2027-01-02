"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";
import ClickSpark from "@/components/ClickSpark";
import ComesInGoesOutUnderline from "@/components/fancy/text/underline-comes-in-goes-out";
import { Badge } from "@/components/ui/badge";
import { formatPrice, MAX_FEATURED } from "@/lib/products";
import { AddToCartButton, StockNote, WishlistButton } from "./product-actions";
import { useProducts } from "./products-provider";

export function Featured() {
  const featured = useProducts()
    .filter((product) => product.featured)
    .slice(0, MAX_FEATURED);
  if (!featured.length) return null;

  return (
    <section aria-labelledby="featured" className="relative z-10 px-5 pt-12 pb-6 lg:px-[4.1%] lg:pt-0 lg:pb-10">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <h2 id="featured" className="text-xl font-bold tracking-tight lg:text-[1.75rem]">
            Featured collection
          </h2>
          <p className="text-[0.9375rem] text-muted-foreground">The pieces everyone&rsquo;s talking about.</p>
        </div>
        <Link href="/#products" className="flex shrink-0 items-center gap-1 text-sm font-medium">
          <ComesInGoesOutUnderline>View all beanies</ComesInGoesOutUnderline>
          <ArrowUpRight className="size-4" />
        </Link>
      </div>
      <ClickSpark sparkColor={["#7ed348", "#4f9a3a"]} sparkCount={10}>
        <ul className="-mx-5 flex snap-x scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 lg:mx-0 lg:grid lg:grid-cols-5 lg:overflow-visible lg:p-0">
          {featured.map((product, index) => (
            <motion.li
              key={product.slug}
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 + index * 0.07, ease: [0.22, 1, 0.36, 1] }}
              className="group relative w-56 shrink-0 snap-start rounded-2xl bg-card p-3 lg:w-auto"
            >
              <div className="flex items-center justify-between">
                <Badge className="rounded-md px-2.5 py-1">{product.name}</Badge>
                <WishlistButton product={product} className="z-10" />
              </div>
              <Link
                href={`/products/${product.slug}`}
                aria-label={`View ${product.name}`}
                className="flex h-36 items-center justify-center rounded-lg outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-[3px] focus-visible:after:ring-ring"
              >
                <Image
                  {...product.image}
                  alt=""
                  loading="eager"
                  sizes="220px"
                  className="h-32 w-auto max-w-[88%] object-contain transition-transform duration-500 ease-out group-hover:-translate-y-1 group-hover:-rotate-6 group-hover:scale-105"
                />
              </Link>
              <StockNote product={product} className="pointer-events-none absolute bottom-12 left-1/2 -translate-x-1/2" />
              <div className="relative mt-2 flex h-8 items-center justify-center">
                <p className="font-bold tabular-nums">{formatPrice(product.price)}</p>
                <AddToCartButton product={product} compact className="absolute right-0 z-10" />
              </div>
            </motion.li>
          ))}
        </ul>
      </ClickSpark>
    </section>
  );
}
