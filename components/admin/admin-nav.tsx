"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChartNoAxesColumn, Mail, ReceiptText, Shirt, Store } from "lucide-react";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";

const links = [
  { label: "Overview", href: "/admin", icon: ChartNoAxesColumn },
  { label: "Products", href: "/admin/products", icon: Shirt },
  { label: "Orders", href: "/admin/orders", icon: ReceiptText },
  { label: "Messages", href: "/admin/messages", icon: Mail },
];

const item =
  "flex shrink-0 items-center gap-2.5 rounded-full px-4 py-2.5 text-sm font-medium outline-none transition-colors hover:bg-card focus-visible:ring-[3px] focus-visible:ring-ring";

export function AdminNav({ unread }: { unread: number }) {
  const path = usePathname();
  return (
    <nav aria-label="Dashboard" className="flex flex-wrap gap-1 lg:flex-col">
      {links.map(({ label, href, icon: Icon }) => {
        const active = href === "/admin" ? path === href : path.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(item, active && "bg-primary text-primary-foreground hover:bg-primary")}
          >
            <Icon className="size-4" /> {label}
            {label === "Messages" && unread > 0 && (
              <span className="relative ml-auto rounded-full bg-lime px-2 text-xs font-bold text-forest tabular-nums">
                {unread}
                <span className="sr-only"> unread</span>
              </span>
            )}
          </Link>
        );
      })}
      <Link href="/" className={item}>
        <Store className="size-4" /> View store
      </Link>
      <ThemeToggle labelled className={item} />
    </nav>
  );
}
