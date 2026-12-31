"use client";

import Image from "next/image";
import { useReducedMotion } from "motion/react";
import SimpleMarquee from "@/components/fancy/blocks/simple-marquee";
import { useProducts } from "./products-provider";

export function BeanieMarquee() {
  const products = useProducts();
  const still = useReducedMotion();
  if (!products.length) return <div className="h-4 lg:h-5" />;
  return (
    <div aria-hidden="true" className="overflow-hidden py-14 lg:py-20">
      <SimpleMarquee baseVelocity={still ? 0 : 3} direction="left" repeat={4} slowdownOnHover>
        <div className="flex items-center">
          {products.map((product) => (
            <div key={product.slug} className="flex shrink-0 items-center">
              <span className="type-wide text-5xl whitespace-nowrap uppercase lg:text-7xl">{product.name}</span>
              <Image {...product.image} alt="" sizes="160px" className="mx-8 h-20 w-auto lg:h-28" />
            </div>
          ))}
        </div>
      </SimpleMarquee>
    </div>
  );
}
