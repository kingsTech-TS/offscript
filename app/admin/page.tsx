import { Suspense } from "react";
import Link from "next/link";
import { formatDate, Loading, PageTitle } from "@/components/admin/parts";
import { SalesChart } from "@/components/admin/sales-chart";
import { getOverview } from "@/lib/admin";
import { formatPrice } from "@/lib/products";

function Stat({ label, value, href }: { label: string; value: string; href?: string }) {
  const content = (
    <>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
    </>
  );
  const box = "block rounded-2xl bg-card p-5";
  return href ? (
    <Link href={href} className={`${box} outline-none hover:bg-lime/40 dark:hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring`}>
      {content}
    </Link>
  ) : (
    <div className={box}>{content}</div>
  );
}

async function Overview() {
  const { days, sales, orders, best, recent, customers, unread } = await getOverview();
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        <Stat label="Sales, last 30 days" value={formatPrice(sales)} />
        <Stat label="Paid orders, last 30 days" value={orders.toLocaleString("en-US")} href="/admin/orders?status=paid" />
        <Stat label="Customer accounts" value={customers.toLocaleString("en-US")} />
        <Stat label="Unread messages" value={unread.toLocaleString("en-US")} href="/admin/messages" />
      </div>
      <section className="rounded-2xl bg-card p-5">
        <h2 className="font-bold">Sales per day</h2>
        <p className="mb-5 text-sm text-muted-foreground">Paid orders in naira over the last 30 days, by UTC date</p>
        <SalesChart days={days} />
      </section>
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.4fr_1fr]">
        <section className="rounded-2xl bg-card p-5">
          <h2 className="mb-3 font-bold">Latest paid orders</h2>
          {recent.length ? (
            <ul className="divide-y">
              {recent.map((order) => (
                <li key={order._id} className="flex items-center justify-between gap-4 py-3 text-sm">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{order.email}</p>
                    <p className="text-muted-foreground">{formatDate(order.paidAt ?? order.createdAt)}</p>
                  </div>
                  <p className="font-bold whitespace-nowrap tabular-nums">{formatPrice(order.amount / 100)}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">No paid orders yet.</p>
          )}
        </section>
        <section className="rounded-2xl bg-card p-5">
          <h2 className="mb-3 font-bold">Best sellers, last 30 days</h2>
          {best.length ? (
            <ol className="divide-y">
              {best.map((product) => (
                <li key={product._id} className="flex justify-between gap-4 py-3 text-sm">
                  <span className="font-medium">{product.name}</span>
                  <span className="whitespace-nowrap text-muted-foreground tabular-nums">{product.quantity} sold</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-muted-foreground">Nothing sold in this period yet.</p>
          )}
        </section>
      </div>
    </div>
  );
}

export default function OverviewPage() {
  return (
    <>
      <PageTitle>Overview</PageTitle>
      <Suspense fallback={<Loading />}>
        <Overview />
      </Suspense>
    </>
  );
}
