import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Loading, PageTitle } from "@/components/admin/parts";
import { ProductForm } from "@/components/admin/product-form";
import { listProducts } from "@/lib/admin";

export const metadata: Metadata = { title: "Edit beanie" };

async function Edit({ params }: Pick<PageProps<"/admin/products/[slug]">, "params">) {
  const { slug } = await params;
  const product = (await listProducts()).find((item) => item.slug === slug);
  if (!product) notFound();
  // The key gives each product, and each saved version of it, a fresh form.
  return <ProductForm key={JSON.stringify(product)} product={product} />;
}

export default function EditProductPage({ params }: PageProps<"/admin/products/[slug]">) {
  return (
    <>
      <PageTitle>Edit beanie</PageTitle>
      <Suspense fallback={<Loading />}>
        <Edit params={params} />
      </Suspense>
    </>
  );
}
