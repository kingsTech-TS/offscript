import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { Pencil, Plus } from "lucide-react";
import { Empty, Loading, PageTitle } from "@/components/admin/parts";
import { DeleteProduct, ProductSwitch } from "@/components/admin/product-controls";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listProducts } from "@/lib/admin";
import { formatPrice, LOW_STOCK } from "@/lib/products";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Products" };

async function Products() {
  const products = await listProducts();
  if (!products.length) return <Empty>No products yet. Add your first beanie.</Empty>;
  return (
    <div className="rounded-2xl bg-card p-2">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Beanie</TableHead>
            <TableHead className="text-right">Price</TableHead>
            <TableHead className="text-right">Quantity</TableHead>
            <TableHead>In store</TableHead>
            <TableHead>Featured</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.map(({ slug, name, price, stock, image, visible, featured }) => (
            <TableRow key={slug}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <Image {...image} alt="" sizes="48px" className="size-12 object-contain" />
                  <span className="font-medium">{name}</span>
                </div>
              </TableCell>
              <TableCell className="text-right tabular-nums">{formatPrice(price)}</TableCell>
              <TableCell className="text-right tabular-nums">
                {stock === null ? <span className="text-muted-foreground">No limit</span> : stock.toLocaleString("en-US")}
                {stock !== null && stock <= LOW_STOCK && (
                  <span className={cn("ml-2 rounded-full px-2 py-0.5 text-xs font-bold", stock ? "bg-lime text-forest" : "bg-primary text-primary-foreground")}>
                    {stock ? "Low" : "Sold out"}
                  </span>
                )}
              </TableCell>
              <TableCell>
                <ProductSwitch slug={slug} flag="visible" on={visible} label={`Show ${name} in store`} />
              </TableCell>
              <TableCell>
                <ProductSwitch slug={slug} flag="featured" on={featured} label={`Feature ${name}`} />
              </TableCell>
              <TableCell>
                <div className="flex justify-end gap-1">
                  <Button asChild variant="ghost" size="icon-sm" className="rounded-full">
                    <Link href={`/admin/products/${slug}`} aria-label={`Edit ${name}`}>
                      <Pencil />
                    </Link>
                  </Button>
                  <DeleteProduct slug={slug} name={name} />
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <>
      <PageTitle
        action={
          <Button asChild className="rounded-full">
            <Link href="/admin/products/new">
              <Plus /> Add beanie
            </Link>
          </Button>
        }
      >
        Products
      </PageTitle>
      <Suspense fallback={<Loading />}>
        <Products />
      </Suspense>
    </>
  );
}
