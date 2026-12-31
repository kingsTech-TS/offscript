"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { motion } from "motion/react";
import CountUp from "@/components/CountUp";
import VerticalCutReveal from "@/components/fancy/text/vertical-cut-reveal";
import Magnet from "@/components/Magnet";
import { Button } from "@/components/ui/button";
import { LightRibbon } from "./light-ribbon";

const headline = ["THE ART OF", "GOING", "OFFSCRIPT"];

// Placeholder figures: replace with real ones before launch.
const stats = [
  { value: 500, suffix: "+", label: "Happy customers worldwide" },
  { value: 100, suffix: "%", label: "Handcrafted materials" },
];

export function Hero() {
  return (
    <section className="relative flex flex-col px-5 lg:block lg:h-[clamp(560px,50cqw,760px)] lg:px-[4.1%]">
      <div className="relative -mt-2 h-[min(108vw,560px)] lg:absolute lg:inset-x-0 lg:-top-3 lg:mt-0 lg:-bottom-8 lg:h-auto">
        <LightRibbon
          delay={0.3}
          className="absolute inset-0 size-full"
          paths={["M250 560 C 520 520 820 330 1130 190", "M270 600 C 540 540 840 380 1130 235"]}
        />
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-y-0 left-1/2 aspect-[735/914] -translate-x-1/2 [mask-image:linear-gradient(to_bottom,#000_72%,transparent_97%)] lg:left-[45%]"
        >
          <Image
            src="/hero-model.webp"
            alt="Model with hands on their cheeks wearing a red and navy striped beanie"
            fill
            preload
            sizes="(min-width: 1024px) 680px, 90vw"
            className="object-contain object-bottom"
          />
        </motion.div>
        <LightRibbon
          delay={0.6}
          className="absolute inset-0 size-full"
          paths={["M250 770 C 520 760 800 690 1130 560", "M280 735 C 560 730 830 640 1130 520"]}
        />
      </div>

      <div className="relative z-10 flex flex-col items-center text-center lg:absolute lg:top-[21%] lg:right-[3.4%] lg:w-[35%]">
        <h1 className="type-wide text-[clamp(1.75rem,10.2vw,4.5rem)] leading-[0.98] whitespace-nowrap lg:text-[clamp(2rem,4.5cqw,4.25rem)]">
          {headline.map((line, index) => (
            <VerticalCutReveal
              key={line}
              splitBy="characters"
              staggerDuration={0.025}
              transition={{ type: "spring", stiffness: 200, damping: 24, delay: 0.25 + index * 0.15 }}
              containerClassName="flex-nowrap justify-center"
            >
              {line}
            </VerticalCutReveal>
          ))}
        </h1>
        <Magnet padding={50} wrapperClassName="mt-6">
          <Button asChild size="lg" className="group h-12 rounded-full pr-1.5 pl-6">
            <Link href="/#products">
              Discover more
              <span className="ml-2 grid size-9 place-items-center rounded-full bg-lime text-forest">
                <ArrowUpRight className="transition-transform group-hover:rotate-45" />
              </span>
            </Link>
          </Button>
        </Magnet>
      </div>

      <div className="relative z-10 mx-auto mt-10 max-w-[19rem] text-center lg:absolute lg:bottom-[9%] lg:left-[4.1%] lg:m-0">
        <dl className="mx-auto flex w-fit divide-x divide-forest rounded-xl bg-lime py-3 text-forest">
          {stats.map(({ value, suffix, label }) => (
            <div key={label} className="flex w-32 flex-col-reverse px-3">
              <dt className="text-xs leading-tight">{label}</dt>
              <dd className="text-xl font-extrabold [font-stretch:115%]">
                <CountUp to={value} suffix={suffix} duration={1.6} />
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-base font-bold">Made to be noticed.</p>
        <p className="mt-1 text-[0.9375rem] leading-snug text-muted-foreground">
          Slouched, striped, studded or stitched. Pull one on and make up the rest as you go.
        </p>
      </div>
    </section>
  );
}
