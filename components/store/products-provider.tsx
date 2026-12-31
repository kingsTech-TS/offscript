"use client";

import { createContext, useContext } from "react";
import type { Product } from "@/lib/products";

const ProductsContext = createContext<Product[]>([]);

export function ProductsProvider({ products, children }: { products: Product[]; children: React.ReactNode }) {
  return <ProductsContext value={products}>{children}</ProductsContext>;
}

/** Products currently on sale. */
export const useProducts = () => useContext(ProductsContext);
