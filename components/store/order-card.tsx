import type { Order } from "@/lib/orders";
import { formatPrice } from "@/lib/products";

export function OrderCard({ order }: { order: Order }) {
  return (
    <div className="rounded-2xl bg-white p-5">
      <ul className="space-y-1">
        {order.lines.map((line) => (
          <li key={line.slug} className="flex justify-between gap-4">
            <span>
              {line.quantity} × {line.name}
            </span>
            <span className="tabular-nums">{formatPrice(line.price * line.quantity)}</span>
          </li>
        ))}
      </ul>
      <p className="mt-3 flex justify-between gap-4 border-t pt-3 font-bold">
        Total <span className="tabular-nums">{formatPrice(order.amount / 100)}</span>
      </p>
      <p className="mt-3 text-xs break-all text-muted-foreground">
        {order.createdAt.toLocaleDateString("en-GB", { dateStyle: "medium", timeZone: "UTC" })}, reference {order._id}
      </p>
    </div>
  );
}
