"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import VerticalCutReveal from "@/components/fancy/text/vertical-cut-reveal";
import { formatPrice, type Product } from "@/lib/products";

export type OrderStatus = "paid" | "pending" | "failed" | "unknown";

const EASE = [0.22, 1, 0.36, 1] as const;

/** Fades content up into place. */
export function Rise({ delay = 0, className, children }: { delay?: number; className?: string; children: React.ReactNode }) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

export function ResultTitle({ children }: { children: string }) {
  return (
    <h1 className="type-wide text-[clamp(2.25rem,10vw,3rem)] leading-[1.15] lg:text-6xl lg:leading-[1.15]">
      <VerticalCutReveal
        splitBy="characters"
        staggerDuration={0.02}
        transition={{ type: "spring", stiffness: 200, damping: 24, delay: 0.25 }}
      >
        {children}
      </VerticalCutReveal>
    </h1>
  );
}

const marks: Record<OrderStatus, string[]> = {
  paid: ["M15 25.5 21.5 32 34 18"],
  pending: ["M24 14v10l6.5 4"],
  failed: ["M17 17l14 14", "M31 17 17 31"],
  unknown: ["M18.5 19a5.5 5.5 0 1 1 8 4.9c-1.7.9-2.5 1.9-2.5 3.6", "M24 33.5v.1"],
};

/** A badge that pops in, then draws its symbol. */
export function StatusMark({ status }: { status: OrderStatus }) {
  const paid = status === "paid";
  return (
    <div className="relative size-20" aria-hidden="true">
      {(paid || status === "pending") && (
        <motion.span
          className="absolute inset-0 rounded-full bg-lime"
          initial={{ scale: 1, opacity: 0 }}
          animate={{ scale: [1, 1.9], opacity: [0.7, 0] }}
          transition={{ duration: 1.4, delay: 0.5, ease: "easeOut", repeat: paid ? 1 : Infinity }}
        />
      )}
      <motion.svg
        viewBox="0 0 48 48"
        fill="none"
        stroke="currentColor"
        strokeWidth={4}
        strokeLinecap="round"
        strokeLinejoin="round"
        className={
          status === "failed"
            ? "relative size-full rounded-full bg-destructive/15 text-destructive"
            : "relative size-full rounded-full bg-lime text-forest"
        }
        initial={{ scale: 0, rotate: -40 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 260, damping: 15 }}
      >
        {marks[status].map((d, index) => (
          <motion.path
            key={d}
            d={d}
            initial={{ pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 1 }}
            transition={{ duration: 0.45, delay: 0.35 + index * 0.2, ease: "easeOut", opacity: { duration: 0.01, delay: 0.35 + index * 0.2 } }}
          />
        ))}
      </motion.svg>
    </div>
  );
}

// Shared by the receipt and the rain, so each photo downloads once.
const PHOTO_SIZE = "110px";
const DROPS = 18;

function Drop({ image, index }: { image: Product["image"]; index: number }) {
  // Falling before the photo has loaded would mean nobody sees it.
  const [loaded, setLoaded] = useState(false);
  // Spread evenly but out of order, so they don't fall as a diagonal line.
  const column = (index * 7) % DROPS;
  const spin = (index % 2 ? 1 : -1) * (140 + ((index * 53) % 200));
  return (
    <motion.div
      className="absolute top-0"
      style={{ left: `${(column / DROPS) * 100}%`, width: 56 + ((index * 29) % 48) }}
      initial={{ y: "-30vh", rotate: 0 }}
      animate={loaded ? { y: "120vh", rotate: spin } : undefined}
      transition={{ duration: 2 + ((index * 13) % 10) / 8, delay: 0.3 + ((index * 5) % DROPS) * 0.07, ease: [0.4, 0.1, 0.8, 0.9] }}
    >
      <Image {...image} alt="" sizes={PHOTO_SIZE} loading="eager" onLoad={() => setLoaded(true)} className="h-auto w-full" />
    </motion.div>
  );
}

/** The beanies from the order, falling past once. */
export function BeanieRain({ images }: { images: Product["image"][] }) {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 overflow-hidden motion-reduce:hidden">
      {Array.from({ length: DROPS }, (_, index) => (
        <Drop key={index} image={images[index % images.length]} index={index} />
      ))}
    </div>
  );
}

const LINES_PRINTED = 22;
const PRINT = { duration: 1.5, delay: 0.7 };

export type ReceiptData = {
  reference: string;
  date: string;
  total: number;
  paid: boolean;
  lines: { slug: string; name: string; price: number; quantity: number; image?: Product["image"] }[];
};

/** A paper receipt that feeds out of a slot line by line, then gets stamped. */
export function Receipt({ reference, date, total, paid, lines }: ReceiptData) {
  return (
    <section aria-label="Receipt" className="mx-auto w-full max-w-md">
      <div className="h-4 rounded-full bg-primary" />
      <div className="-mt-2 overflow-hidden px-4">
        <motion.div
          initial={{ y: "-100%" }}
          animate={{ y: "0%" }}
          transition={{ ...PRINT, ease: (t: number) => Math.ceil(t * LINES_PRINTED) / LINES_PRINTED }}
          className="bg-card px-5 pt-8 pb-10 [mask:conic-gradient(from_-45deg_at_bottom,#0000,#000_1deg_89deg,#0000_90deg)_50%/16px_100%]"
        >
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="type-logo text-3xl leading-none">OFFSCRIPT</p>
              <p className="mt-2 text-sm text-muted-foreground">{date}</p>
            </div>
            {paid && (
              <motion.p
                initial={{ scale: 2.4, rotate: 8, opacity: 0 }}
                animate={{ scale: 1, rotate: -9, opacity: 1 }}
                transition={{ type: "spring", stiffness: 420, damping: 20, delay: PRINT.delay + PRINT.duration + 0.15 }}
                className="type-wide rounded-lg border-[3px] border-current px-3 py-1 text-xl text-[#2f7d22] uppercase dark:text-lime"
              >
                Paid
              </motion.p>
            )}
          </div>
          <ul className="mt-6 divide-y divide-dashed divide-input border-y border-dashed border-input">
            {lines.map(({ slug, name, price, quantity, image }) => (
              <li key={slug} className="flex items-center gap-4 py-3">
                <span className="grid size-16 shrink-0 place-items-center rounded-xl bg-background p-2">
                  {image && <Image {...image} alt="" sizes={PHOTO_SIZE} loading="eager" className="max-h-full w-auto object-contain" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold">{name}</span>
                  <span className="text-sm text-muted-foreground tabular-nums">
                    {quantity} × {formatPrice(price)}
                  </span>
                </span>
                <span className="font-medium tabular-nums">{formatPrice(price * quantity)}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 flex items-baseline justify-between gap-4 text-xl font-bold">
            Total <span className="tabular-nums">{formatPrice(total)}</span>
          </p>
          <p className="mt-5 text-xs text-muted-foreground">
            Order reference
            <span className="mt-0.5 block break-all text-foreground">{reference}</span>
          </p>
        </motion.div>
      </div>
    </section>
  );
}

const CHECK_EVERY = 5000;
const MAX_CHECKS = 24;

/** Asks the server again every few seconds while Paystack is still confirming. */
export function KeepChecking() {
  const router = useRouter();
  const checks = useRef(0);
  useEffect(() => {
    const timer = setInterval(() => {
      if (++checks.current > MAX_CHECKS) clearInterval(timer);
      else router.refresh();
    }, CHECK_EVERY);
    return () => clearInterval(timer);
  }, [router]);
  return null;
}
