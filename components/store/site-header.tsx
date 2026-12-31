"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Menu, UserRound } from "lucide-react";
import LetterSwapForward from "@/components/fancy/text/letter-swap-forward-anim";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ThemeToggle } from "@/components/theme-toggle";
import { cn } from "@/lib/utils";
import { CartSheet, WishlistSheet } from "./bag-sheets";

const links = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/#products" },
  { label: "About", href: "/#about" },
  { label: "Contact us", href: "/#contact" },
];

export function SiteHeader({ active = "Home" }: { active?: string }) {
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const pendingHref = useRef<string | null>(null);

  // The open sheet locks scrolling, so navigate only once it has closed.
  const finishNavigation = (event: Event) => {
    if (!pendingHref.current) return;
    event.preventDefault();
    router.push(pendingHref.current);
    pendingHref.current = null;
  };

  return (
    <header className="relative z-30 flex items-center justify-between gap-3 px-5 pt-5 lg:grid lg:grid-cols-[1fr_auto_1fr] lg:px-[4.1%] lg:pt-8">
      <Link href="/" className="type-logo text-3xl leading-none lg:text-[2.1rem]">
        OFFSCRIPT
      </Link>

      <nav aria-label="Main" className="hidden rounded-full bg-card p-1 lg:block">
        <ul className="flex">
          {links.map(({ label, href }) => (
            <li key={label}>
              <Link
                href={href}
                aria-current={label === active ? "page" : undefined}
                className={cn(
                  "block rounded-full px-4 py-2 text-sm font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-ring",
                  label === active && "bg-primary text-primary-foreground",
                )}
              >
                <LetterSwapForward label={label} staggerDuration={0.02} />
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="flex items-center justify-end gap-2">
        <CartSheet />
        <WishlistSheet />
        <Button
          variant="ghost"
          size="icon"
          asChild
          className="hidden rounded-full bg-card hover:bg-lime hover:text-forest sm:inline-flex"
        >
          <Link href="/account" aria-label="Account">
            <UserRound />
          </Link>
        </Button>
        <ThemeToggle className="hidden size-9 place-items-center rounded-full bg-card outline-none transition-colors hover:bg-lime hover:text-forest focus-visible:ring-[3px] focus-visible:ring-ring sm:grid" />
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Open menu" className="rounded-full bg-card lg:hidden">
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent onCloseAutoFocus={finishNavigation}>
            <SheetHeader>
              <SheetTitle className="type-logo text-3xl">OFFSCRIPT</SheetTitle>
              <SheetDescription className="sr-only">Site menu</SheetDescription>
            </SheetHeader>
            <nav aria-label="Mobile" className="flex flex-col px-4">
              {[...links, { label: "Account", href: "/account" }].map(({ label, href }) => (
                <Link
                  key={label}
                  href={href}
                  onClick={(event) => {
                    if (event.metaKey || event.ctrlKey) return;
                    event.preventDefault();
                    pendingHref.current = href;
                    setMenuOpen(false);
                  }}
                  className="type-wide py-3 text-2xl"
                >
                  {label}
                </Link>
              ))}
            </nav>
            <ThemeToggle
              labelled
              className="mx-4 flex w-fit items-center gap-2.5 rounded-full bg-card px-4 py-2.5 text-sm font-medium outline-none focus-visible:ring-[3px] focus-visible:ring-ring"
            />
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
