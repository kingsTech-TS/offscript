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
import { formatPrice } from "@/lib/products";

export const metadata: Metadata = { title: "Products" };

async function Products() {
  const products = await listProducts();
  if (!products.length) return <Empty>No products yet. Add your first beanie.</Empty>;
  return (
    <div className="rounded-2xl bg-white p-2">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Beanie</TableHead>
            <TableHead className="text-right">Price</TableHead>
            <TableHead>In store</TableHead>
            <TableHead>Featured</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {products.map(({ slug, name, price, image, visible, featured }) => (
            <TableRow key={slug}>
              <TableCell>
                <div className="flex items-center gap-3">
                  <Image {...image} alt="" sizes="48px" className="size-12 object-contain" />
                  <span className="font-medium">{name}</span>
                </div>
              </TableCell>
              <TableCell className="text-right tabular-nums">{formatPrice(price)}</TableCell>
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
