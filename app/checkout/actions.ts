"use server";

import { updateTag } from "next/cache";
import { getCurrentUser } from "@/lib/auth";
import { createOrder, deleteOrder, getOrder } from "@/lib/orders";
import { initializeTransaction } from "@/lib/paystack";
import { PRODUCTS_TAG, readProducts } from "@/lib/catalog";
import { LOW_STOCK } from "@/lib/products";

type Result = { login: true } | { error: string } | { url: string };

/**
 * The only way into payment. It re-checks the session and prices the cart on the
 * server, because anything sent from the browser can be changed.
 */
export async function startPayment(cart: Record<string, number>): Promise<Result> {
  const user = await getCurrentUser();
  if (!user) return { login: true };

  // Read straight from the database so a price change applies immediately.
  const products = (await readProducts()).filter((product) => product.visible);
  const items = products.flatMap((product) => {
    const quantity = Number(cart?.[product.slug] ?? 0);
    return quantity ? [{ product, quantity }] : [];
  });
  if (!items.length) return { error: "Your cart is empty." };
  if (items.some(({ quantity }) => !Number.isInteger(quantity) || quantity < 1 || quantity > 99)) {
    return { error: "Check the quantities in your cart." };
  }
  for (const { product: { name, stock }, quantity } of items) {
    if (stock === null || quantity <= stock) continue;
    updateTag(PRODUCTS_TAG);
    if (stock === 0) return { error: `${name} is sold out. Remove it from your cart to continue.` };
    return {
      error: stock <= LOW_STOCK
        ? `Only ${stock} ${name} left. Lower the quantity in your cart.`
        : `We don't have that many ${name}. Lower the quantity in your cart.`,
    };
  }

  const site = process.env.BETTER_AUTH_URL || "http://localhost:3000";
  const order = await createOrder(user, items);
  try {
    const { authorization_url } = await initializeTransaction({
      email: user.email,
      amount: order.amount,
      currency: order.currency,
      reference: order._id,
      callback_url: new URL("/checkout/complete", site).href,
      metadata: { cancel_action: new URL("/checkout", site).href },
    });
    return { url: authorization_url };
  } catch (error) {
    console.error(error);
    await deleteOrder(order._id);
    return { error: "We couldn't reach Paystack. You haven't been charged. Try again." };
  }
}

/** Shows the new quantities in the store. A page can't clear the cache while it renders, so the receipt calls this. */
export async function refreshStock(orderId: string) {
  const user = await getCurrentUser();
  const order = user && (await getOrder(String(orderId), user.id));
  if (order?.status === "paid") updateTag(PRODUCTS_TAG);
}
