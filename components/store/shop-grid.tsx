import Image from "next/image";
import Link from "next/link";
import { getProducts } from "@/lib/catalog";
import { formatPrice } from "@/lib/products";
import { cn } from "@/lib/utils";
import { AddToCartButton, StockNote, WishlistButton } from "./product-actions";

export async function ShopGrid() {
  const products = await getProducts();
  // Widen the first look when that fills the last row: two columns on phones, four on desktop.
  const wideOnPhone = products.length % 2 === 1;
  const wideOnDesktop = products.length % 4 === 3;

  return (
    <section id="products" aria-labelledby="shop" className="frame scroll-mt-4 px-5 py-12 lg:px-[4.1%] lg:py-20">
      <h2 id="shop" className="type-wide text-4xl leading-none lg:text-6xl">
        Every beanie
      </h2>
      <p className="mt-3 max-w-md text-muted-foreground">
        The full drop, on real heads. Tap a photo for the details.
      </p>
      <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 lg:grid-cols-4">
        {products.map((product, index) => (
          <li key={product.slug} className={cn("group relative flex flex-col", index === 0 && (wideOnPhone ? "col-span-2" : "col-span-1"), index === 0 && (wideOnDesktop ? "lg:col-span-2" : "lg:col-span-1"))}>
            <Link
              href={`/products/${product.slug}`}
              className="relative block h-72 overflow-hidden rounded-2xl outline-none focus-visible:ring-[3px] focus-visible:ring-ring sm:h-96 lg:h-[26rem]"
            >
              <Image
                src={product.photo}
                alt={product.photoAlt}
                fill
                sizes={index === 0 ? "(min-width: 1024px) 700px, 100vw" : "(min-width: 1024px) 350px, 50vw"}
                className={cn(
                  "object-cover transition-transform duration-700 ease-out group-hover:scale-105",
                  index === 0 ? "object-[50%_55%]" : "object-[50%_25%]",
                )}
              />
            </Link>
            <StockNote product={product} className="pointer-events-none absolute top-3 left-3" />
            <WishlistButton product={product} className="absolute top-3 right-3 bg-card" />
            <div className="mt-3 flex items-start justify-between gap-2">
              <div>
                <h3 className="font-bold">{product.name}</h3>
                <p className="text-sm text-muted-foreground tabular-nums">{formatPrice(product.price)}</p>
              </div>
              <AddToCartButton product={product} compact />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
