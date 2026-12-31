import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { CircleCheck, Clock } from "lucide-react";
import { Empty, formatDate, Loading, PageTitle, Pager, readPage } from "@/components/admin/parts";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { listOrders, PAGE_SIZE } from "@/lib/admin";
import { formatPrice } from "@/lib/products";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Orders" };

const filters = [
  { label: "All", value: undefined },
  { label: "Paid", value: "paid" as const },
  { label: "Not paid", value: "pending" as const },
];

async function Orders({ searchParams }: Pick<PageProps<"/admin/orders">, "searchParams">) {
  const query = await searchParams;
  const status = filters.find(({ value }) => value && value === query.status)?.value;
  const page = readPage(query.page);
  const { items, total } = await listOrders(status, page);
  const href = (value: string | undefined, to = 1) =>
    `/admin/orders?${new URLSearchParams({ ...(value && { status: value }), ...(to > 1 && { page: String(to) }) })}`;

  return (
    <>
      <nav aria-label="Filter orders" className="mb-4 flex gap-1">
        {filters.map(({ label, value }) => (
          <Link
            key={label}
            href={href(value)}
            aria-current={value === status ? "true" : undefined}
            className={cn("rounded-full px-4 py-2 text-sm font-medium hover:bg-card", value === status && "bg-card")}
          >
            {label}
          </Link>
        ))}
      </nav>
      {items.length ? (
        <div className="rounded-2xl bg-card p-2">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ordered</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Items</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((order) => (
                <TableRow key={order._id} className="align-top">
                  <TableCell>
                    {formatDate(order.createdAt)}
                    <p className="max-w-48 text-xs whitespace-normal break-all text-muted-foreground">{order._id}</p>
                  </TableCell>
                  <TableCell>
                    <a href={`mailto:${order.email}`} className="hover:underline">
                      {order.email}
                    </a>
                  </TableCell>
                  <TableCell>
                    {order.lines.map((line) => (
                      <p key={line.slug}>
                        {line.quantity} × {line.name}
                      </p>
                    ))}
                  </TableCell>
                  <TableCell>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
                        order.status === "paid" ? "bg-lime text-forest" : "bg-muted text-muted-foreground",
                      )}
                    >
                      {order.status === "paid" ? <CircleCheck className="size-3.5" /> : <Clock className="size-3.5" />}
                      {order.status === "paid" ? "Paid" : "Not paid"}
                    </span>
                  </TableCell>
                  <TableCell className="text-right font-bold tabular-nums">{formatPrice(order.amount / 100)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      ) : (
        <Empty>No orders here yet.</Empty>
      )}
      <Pager page={page} total={total} size={PAGE_SIZE} href={(to) => href(status, to)} />
    </>
  );
}

export default function OrdersPage({ searchParams }: PageProps<"/admin/orders">) {
  return (
    <>
      <PageTitle>Orders</PageTitle>
      <Suspense fallback={<Loading />}>
        <Orders searchParams={searchParams} />
      </Suspense>
    </>
  );
}
