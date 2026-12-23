"use client";
import { useEffect } from "react";
import { addRecentProduct, type RecentProduct } from "@/lib/recent";

/** Drops the product into "Recently viewed" (this browser only). Renders nothing. */
export function RecordView({ product }: { product: RecentProduct }) {
  useEffect(() => {
    addRecentProduct(product);
  }, [product.slug]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

/** Saves a search made on the full results page into "Recent searches". */
export function RecordSearch({ term }: { term: string }) {
  useEffect(() => {
    if (term) import("@/lib/recent").then((m) => m.addRecentTerm(term));
  }, [term]);
  return null;
}
