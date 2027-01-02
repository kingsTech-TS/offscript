import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PageShell } from "@/components/store/page-shell";
import { AddToCartButton, StockNote, WishlistButton } from "@/components/store/product-actions";
import { getProduct, getProducts } from "@/lib/catalog";
import { formatPrice } from "@/lib/products";

export async function generateStaticParams() {
  const slugs = (await getProducts()).map(({ slug }) => ({ slug }));
  // Next needs at least one entry, even when every product is hidden.
  return slugs.length ? slugs : [{ slug: "none" }];
}

export async function generateMetadata({ params }: PageProps<"/products/[slug]">): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  return product ? { title: product.name, description: product.description } : {};
}

async function ProductDetails({ params }: Pick<PageProps<"/products/[slug]">, "params">) {
  const product = await getProduct((await params).slug);
  if (!product) notFound();

  return (
    <div className="grid gap-8 lg:grid-cols-2 lg:gap-16">
      <div className="relative h-[28rem] overflow-hidden rounded-2xl lg:h-[44rem]">
        <Image
          src={product.photo}
          alt={product.photoAlt}
          fill
          preload
          sizes="(min-width: 1024px) 700px, 100vw"
          className="object-cover object-[50%_25%]"
        />
      </div>
      <div className="flex flex-col items-start justify-center">
        <Link href="/#products" className="flex items-center gap-2 text-sm font-medium hover:underline">
          <ArrowLeft className="size-4" /> All beanies
        </Link>
        <h1 className="type-wide mt-6 text-5xl leading-none lg:text-7xl">{product.name}</h1>
        <p className="mt-4 flex items-center gap-3 text-xl font-bold tabular-nums">
          {formatPrice(product.price)} <StockNote product={product} />
        </p>
        <p className="mt-4 max-w-md text-lg text-muted-foreground">{product.description}</p>
        <div className="mt-8 flex items-center gap-3">
          <AddToCartButton product={product} className="h-12 px-8" />
          <WishlistButton product={product} className="size-12 bg-card" />
        </div>
        <div className="mt-10 grid h-64 w-full max-w-md place-items-center rounded-2xl bg-card p-6">
          <Image {...product.image} alt={`${product.name} on its own`} sizes="400px" className="h-52 w-auto object-contain" />
        </div>
      </div>
    </div>
  );
}

// The boundary lets products added after a build render on their first visit.
export default function ProductPage({ params }: PageProps<"/products/[slug]">) {
  return (
    <PageShell active="Products" className="pt-8 lg:pt-10">
      <Suspense fallback={<div className="h-[28rem] animate-pulse rounded-2xl bg-muted lg:h-[44rem]" />}>
        <ProductDetails params={params} />
      </Suspense>
    </PageShell>
  );
}
