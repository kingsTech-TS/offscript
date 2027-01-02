"use client";

import { useEffect } from "react";
import { refreshStock } from "@/app/checkout/actions";
import { clearCartFor } from "@/lib/store";

/** Empties the cart once per order, so revisiting the receipt keeps a newer cart. */
export function ClearCart({ orderId }: { orderId: string }) {
  useEffect(() => {
    if (clearCartFor(orderId)) refreshStock(orderId).catch(() => {});
  }, [orderId]);
  return null;
}
