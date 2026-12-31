"use client";

import { useEffect } from "react";
import { clearCartFor } from "@/lib/store";

/** Empties the cart once per order, so revisiting the receipt keeps a newer cart. */
export function ClearCart({ orderId }: { orderId: string }) {
  useEffect(() => clearCartFor(orderId), [orderId]);
  return null;
}
