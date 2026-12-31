import Link from "next/link";
import { Button } from "@/components/ui/button";

export function PageTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-3xl font-bold tracking-tight">{children}</h1>
      {action}
    </div>
  );
}

export function Loading() {
  return <div className="h-96 animate-pulse rounded-2xl bg-muted" />;
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-2xl bg-white p-8 text-center text-muted-foreground">{children}</p>;
}

export const formatDate = (date: Date) =>
  `${date.toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC" })} UTC`;

export function readPage(value: string | string[] | undefined) {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 && page < 100_000 ? page : 1;
}

export function Pager({ page, total, size, href }: { page: number; total: number; size: number; href: (page: number) => string }) {
  const pages = Math.max(1, Math.ceil(total / size));
  if (pages === 1 && page === 1) return null;
  return (
    <nav aria-label="Pages" className="mt-5 flex items-center gap-3 text-sm">
      {page > 1 && (
        <Button asChild variant="outline" size="sm" className="rounded-full bg-white">
          <Link href={href(page - 1)}>Newer</Link>
        </Button>
      )}
      <span className="text-muted-foreground tabular-nums">
        Page {page} of {pages}
      </span>
      {page < pages && (
        <Button asChild variant="outline" size="sm" className="rounded-full bg-white">
          <Link href={href(page + 1)}>Older</Link>
        </Button>
      )}
    </nav>
  );
}
