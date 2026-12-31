"use client";

import Image from "next/image";
import { motion } from "motion/react";

/** "404", with a beanie that drops onto the zero. Sizes are in em so it scales as one piece. */
export function Lost() {
  return (
    <p
      aria-hidden="true"
      className="type-wide flex justify-center pt-[0.42em] text-[clamp(7rem,30vw,20rem)] leading-[0.72] select-none"
    >
      <span>4</span>
      <span className="relative">
        0
        <motion.span
          className="absolute bottom-[56%] left-1/2 block w-[0.82em]"
          initial={{ x: "-50%", y: "-160%", rotate: -24, opacity: 0 }}
          animate={{ x: "-50%", y: "0%", rotate: -5, opacity: 1 }}
          whileHover={{ y: "-14%", rotate: 8 }}
          transition={{ type: "spring", stiffness: 170, damping: 13, opacity: { duration: 0.2 } }}
        >
          <Image src="/beanies/mustard-wave.webp" alt="" width={361} height={393} preload sizes="270px" className="h-auto w-full" />
        </motion.span>
      </span>
      <span>4</span>
    </p>
  );
}
