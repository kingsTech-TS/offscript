import "server-only";
import { randomUUID } from "node:crypto";
import { productsCollection } from "./catalog";
import { getClient, getDb } from "./db";
import { verifyTransaction } from "./paystack";
import type { Product } from "./products";

/** The currency product prices are written in. */
export const CURRENCY = "NGN";

export type Order = {
  /** Also the Paystack transaction reference. */
  _id: string;
  userId: string;
  email: string;
  lines: { slug: string; name: string; price: number; quantity: number }[];
  /** In kobo. */
  amount: number;
  currency: string;
  status: "pending" | "paid";
  createdAt: Date;
  paidAt?: Date;
};

const orders = () => getDb().collection<Order>("orders");

export async function createOrder(
  user: { id: string; email: string },
  items: { product: Product; quantity: number }[],
): Promise<Order> {
  const order: Order = {
    _id: `offscript-${randomUUID()}`,
    userId: user.id,
    email: user.email,
    lines: items.map(({ product: { slug, name, price }, quantity }) => ({ slug, name, price, quantity })),
    amount: items.reduce((sum, { product, quantity }) => sum + Math.round(product.price * 100) * quantity, 0),
    currency: CURRENCY,
    status: "pending",
    createdAt: new Date(),
  };
  await orders().insertOne(order);
  return order;
}

export const deleteOrder = (id: string) => orders().deleteOne({ _id: id, status: "pending" });

export const getOrder = (id: string, userId: string) => orders().findOne({ _id: id, userId });

export const getPaidOrders = (userId: string) =>
  orders().find({ userId, status: "paid" }).sort({ paidAt: -1 }).limit(50).toArray();

/**
 * Asks Paystack whether an order was paid and records it. Both the return page and
 * the webhook call this, in either order, so it has to be safe to repeat.
 */
export async function confirmOrder(id: string): Promise<"paid" | "pending" | "failed" | "unknown"> {
  const order = await orders().findOne({ _id: id });
  if (!order) return "unknown";
  if (order.status === "paid") return "paid";

  const transaction = await verifyTransaction(id);
  if (transaction.status !== "success") {
    return ["failed", "abandoned", "reversed"].includes(transaction.status) ? "failed" : "pending";
  }
  if (transaction.reference !== id || transaction.amount !== order.amount || transaction.currency !== order.currency) {
    console.error(`Order ${id} was paid with a different amount or currency. Check it in Paystack.`);
    return "pending";
  }
  // One transaction, so the stock goes down exactly once even if the page and the webhook arrive together.
  await getClient().withSession((session) =>
    session.withTransaction(async () => {
      const { modifiedCount } = await orders().updateOne(
        { _id: id, status: "pending" },
        { $set: { status: "paid", paidAt: new Date() } },
        { session },
      );
      if (!modifiedCount) return;
      for (const { slug, quantity } of order.lines) {
        await productsCollection().updateOne(
          { _id: slug, stock: { $gte: 0 } },
          [{ $set: { stock: { $max: [0, { $subtract: ["$stock", quantity] }] } } }],
          { session },
        );
      }
    }),
  );
  return "paid";
}
