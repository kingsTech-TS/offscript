"use client";

import { useEffect, useRef } from "react";
import {
  animate,
  motion,
  useInView,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";

const LETTERS = [..."OFFSCRIPT"];
const AWAY = -9999;
const RISE = { duration: 0.8, stagger: 0.06 };

function Letter({
  char,
  index,
  shown,
  pointerX,
}: {
  char: string;
  index: number;
  shown: boolean;
  pointerX: MotionValue<number>;
}) {
  const ref = useRef<HTMLSpanElement>(null);

  // 1 when the pointer is on this letter, easing to 0 about two letters away.
  const target = useTransform(pointerX, (x) => {
    const letter = ref.current;
    const row = letter?.offsetParent;
    if (!letter || !row) return 0;
    const center = letter.offsetLeft + letter.offsetWidth / 2;
    const distance = Math.min(1, Math.abs(x - center) / (row.clientWidth * 0.24));
    return (1 + Math.cos(Math.PI * distance)) / 2;
  });
  const pull = useSpring(target, { stiffness: 260, damping: 18 });
  const scaleY = useTransform(pull, [0, 1], [1, 1.45]);
  const green = useTransform(pull, [0, 1], [0, 100]);
  const color = useMotionTemplate`color-mix(in srgb, #62bd38 ${green}%, var(--foreground))`;

  return (
    <span ref={ref} className="block">
      <motion.span
        className="block"
        initial={{ y: "110%" }}
        animate={{ y: shown ? "0%" : "110%" }}
        transition={{ duration: RISE.duration, delay: index * RISE.stagger, ease: [0.16, 1, 0.3, 1] }}
      >
        <motion.span className="block origin-bottom" style={{ scaleY, color }}>
          {char}
        </motion.span>
      </motion.span>
    </span>
  );
}

/** Footer logo: rises in, sends one wave across, then stretches toward the pointer. */
export function Wordmark() {
  const ref = useRef<HTMLDivElement>(null);
  const shown = useInView(ref, { once: true, amount: 0.4 });
  const still = useReducedMotion();
  const pointerX = useMotionValue(AWAY);

  useEffect(() => {
    if (!shown || still || !ref.current) return;
    const width = ref.current.clientWidth;
    const wave = animate(pointerX, [-width * 0.25, width * 1.25], {
      duration: 1.5,
      delay: RISE.duration,
      ease: "easeInOut",
    });
    return () => wave.stop();
  }, [shown, still, pointerX]);

  const follow = (event: React.PointerEvent<HTMLDivElement>) => {
    if (still) return;
    pointerX.stop();
    pointerX.set(event.clientX - event.currentTarget.getBoundingClientRect().left);
  };
  const release = () => {
    pointerX.stop();
    pointerX.set(AWAY);
  };

  return (
    <div className="@container mt-8 lg:mt-10" aria-hidden="true">
      {/* 25.2cqw makes the nine letters fill the row; the top padding is room to stretch. */}
      <div
        ref={ref}
        onPointerDown={follow}
        onPointerMove={follow}
        onPointerLeave={release}
        onPointerCancel={release}
        className="type-logo relative flex touch-pan-y justify-between overflow-hidden pt-[9cqw] text-[25.2cqw] leading-[0.7] select-none"
      >
        {LETTERS.map((char, index) => (
          <Letter key={index} char={char} index={index} shown={shown} pointerX={pointerX} />
        ))}
      </div>
    </div>
  );
}
