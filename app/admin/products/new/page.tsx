import type { Metadata } from "next";
import { PageTitle } from "@/components/admin/parts";
import { ProductForm } from "@/components/admin/product-form";

export const metadata: Metadata = { title: "Add beanie" };

export default function NewProductPage() {
  return (
    <>
      <PageTitle>Add beanie</PageTitle>
      <ProductForm />
    </>
  );
}
