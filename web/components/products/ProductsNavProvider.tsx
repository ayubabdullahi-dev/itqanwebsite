"use client";

import { createContext, useContext } from "react";

import type { ProductNavItem } from "@/lib/products";

const ProductsNavContext = createContext<ProductNavItem[]>([]);

/** Gives the header's Products menu (a client component) the published products. */
export function ProductsNavProvider({ products, children }: { products: ProductNavItem[]; children: React.ReactNode }) {
  return <ProductsNavContext value={products}>{children}</ProductsNavContext>;
}

export function useProductsNav(): ProductNavItem[] {
  return useContext(ProductsNavContext);
}
