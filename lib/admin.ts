import "server-only";
import type { WithId } from "mongodb";
import { requireAdmin } from "./auth";
import { readProducts } from "./catalog";
import { getDb } from "./db";
import { messagesCollection } from "./messages";
import type { Order } from "./orders";

// Each function checks for an admin itself, so no page can forget to.

export const PAGE_SIZE = 20;
const DAYS = 30;
const DAY = 24 * 60 * 60 * 1000;
const orders = () => getDb().collection<Order>("orders");

export async function getOverview() {
  await requireAdmin();
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const since = new Date(today.getTime() - (DAYS - 1) * DAY);
  const paid = { status: "paid" as const, paidAt: { $gte: since } };

  const [byDay, best, recent, customers, unread] = await Promise.all([
    orders()
      .aggregate<{ _id: string; amount: number; count: number }>([
        { $match: paid },
        { $group: { _id: { $dateToString: { format: "%Y-%m-%d", date: "$paidAt" } }, amount: { $sum: "$amount" }, count: { $sum: 1 } } },
      ])
      .toArray(),
    orders()
      .aggregate<{ _id: string; name: string; quantity: number }>([
        { $match: paid },
        { $unwind: "$lines" },
        { $group: { _id: "$lines.slug", name: { $last: "$lines.name" }, quantity: { $sum: "$lines.quantity" } } },
        { $sort: { quantity: -1, _id: 1 } },
        { $limit: 5 },
      ])
      .toArray(),
    orders().find({ status: "paid" }).sort({ paidAt: -1 }).limit(5).toArray(),
    getDb().collection("user").countDocuments({ role: { $ne: "admin" } }),
    messagesCollection().countDocuments({ read: false }),
  ]);

  const found = new Map(byDay.map((day) => [day._id, day]));
  const days = Array.from({ length: DAYS }, (_, index) => {
    const date = new Date(since.getTime() + index * DAY).toISOString().slice(0, 10);
    const day = found.get(date);
    return { date, sales: (day?.amount ?? 0) / 100, orders: day?.count ?? 0 };
  });
  return {
    days,
    sales: byDay.reduce((sum, day) => sum + day.amount, 0) / 100,
    orders: byDay.reduce((sum, day) => sum + day.count, 0),
    best, recent, customers, unread,
  };
}

export async function getUnreadCount() {
  await requireAdmin();
  return messagesCollection().countDocuments({ read: false });
}

export async function listProducts() {
  await requireAdmin();
  return readProducts();
}

export async function listOrders(status: Order["status"] | undefined, page: number) {
  await requireAdmin();
  const filter = status ? { status } : {};
  const [items, total] = await Promise.all([
    orders().find(filter).sort({ createdAt: -1 }).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE).toArray(),
    orders().countDocuments(filter),
  ]);
  return { items: items as WithId<Order>[], total };
}

export async function listMessages(page: number) {
  await requireAdmin();
  const [items, total] = await Promise.all([
    messagesCollection().find().sort({ createdAt: -1 }).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE).toArray(),
    messagesCollection().countDocuments(),
  ]);
  return {
    items: items.map(({ _id, email, message, read, createdAt }) => ({ id: _id.toString(), email, message, read, createdAt })),
    total,
  };
}
