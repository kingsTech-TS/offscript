"use client";

import { motion } from "motion/react";
import { useId } from "react";

/** A streak of lime light, built from stacked strokes that get thinner and brighter. */
export function LightRibbon({
  paths,
  delay = 0,
  className,
}: {
  paths: string[];
  delay?: number;
  className?: string;
}) {
  const id = useId().replace(/[^\w-]/g, "");
  const layers = [
    { width: 64, color: "#b6f58a", opacity: 0.38, blur: true },
    { width: 24, color: "#a4f06b", opacity: 0.6, blur: true },
    { width: 6, color: "#d6ffb0", opacity: 0.95, blur: false },
    { width: 2, color: "#ffffff", opacity: 1, blur: false },
  ];
  return (
    <svg viewBox="0 0 1400 800" preserveAspectRatio="none" fill="none" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id={`${id}-fade`} gradientUnits="userSpaceOnUse" x1="250" x2="1130" y1="0" y2="0">
          <stop stopColor="#fff" stopOpacity="0" />
          <stop offset="0.25" stopColor="#fff" />
          <stop offset="0.75" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id={`${id}-mask`} maskUnits="userSpaceOnUse" x="0" y="0" width="1400" height="800">
          <rect width="1400" height="800" fill={`url(#${id}-fade)`} />
        </mask>
        <filter id={`${id}-blur`} filterUnits="userSpaceOnUse" x="0" y="0" width="1400" height="800">
          <feGaussianBlur stdDeviation="11" />
        </filter>
      </defs>
      <g mask={`url(#${id}-mask)`}>
        {paths.flatMap((path, index) =>
          layers.map((layer) => (
            <motion.path
              key={`${index}-${layer.width}`}
              d={path}
              stroke={layer.color}
              strokeWidth={index ? layer.width / 2 : layer.width}
              strokeOpacity={layer.opacity}
              filter={layer.blur ? `url(#${id}-blur)` : undefined}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.4, delay: delay + index * 0.12, ease: [0.22, 1, 0.36, 1] }}
            />
          )),
        )}
      </g>
    </svg>
  );
}
