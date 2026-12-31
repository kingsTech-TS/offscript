import Image from "next/image";
import Link from "next/link";
import { PageShell } from "@/components/store/page-shell";
import { Button } from "@/components/ui/button";
import { getProducts } from "@/lib/catalog";
import { formatPrice } from "@/lib/products";

export default async function ProductNotFound() {
  const products = (await getProducts()).slice(0, 4);
  return (
    <PageShell active="Products">
      <title>Beanie not found | OFFSCRIPT</title>
      <h1 className="type-wide text-4xl leading-none text-balance lg:text-6xl">This beanie has left the building</h1>
      <p className="mt-4 max-w-md text-muted-foreground">
        It&rsquo;s no longer in the store, or the link is wrong.{products.length > 0 && " These ones are still here."}
      </p>
      <ul className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {products.map(({ slug, name, price, image }) => (
          <li key={slug}>
            <Link
              href={`/products/${slug}`}
              className="group block rounded-2xl bg-white p-4 outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
            >
              <span className="flex h-36 items-center justify-center lg:h-44">
                <Image
                  {...image}
                  alt=""
                  sizes="280px"
                  className="h-28 w-auto max-w-full object-contain transition-transform duration-500 ease-out group-hover:-rotate-6 group-hover:scale-105 lg:h-36"
                />
              </span>
              <span className="mt-2 block font-bold">{name}</span>
              <span className="text-sm text-muted-foreground tabular-nums">{formatPrice(price)}</span>
            </Link>
          </li>
        ))}
      </ul>
      <Button asChild size="lg" className="mt-8 rounded-full px-6">
        <Link href="/#products">See every beanie</Link>
      </Button>
    </PageShell>
  );
}
