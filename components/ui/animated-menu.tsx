"use client";

import React from "react";
import { motion } from "framer-motion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const STAGGER = 0.025;

/** Two-layer staggered vertical character roll hover effect from animated-menu. */
const Component: React.FC<{
  children: string;
  className?: string;
  center?: boolean;
  hovered?: boolean;
}> = ({ children, className, center = false, hovered }) => {
  const [isCoarse, setIsCoarse] = React.useState(false);
  React.useEffect(() => {
    setIsCoarse(window.matchMedia("(pointer: coarse)").matches);
  }, []);

  if (isCoarse) {
    return (
      <span className={cn("inline-block whitespace-nowrap", className)} style={{ lineHeight: 1.15 }}>
        {children}
      </span>
    );
  }

  const animateProp =
    hovered !== undefined
      ? { initial: false as const, animate: hovered ? "hovered" : "initial" }
      : { initial: "initial", whileHover: "hovered" };

  return (
    <motion.span
      {...animateProp}
      className={cn("relative inline-block overflow-hidden whitespace-nowrap py-0.5 -my-0.5", className)}
      style={{
        lineHeight: 1.1,
      }}
    >
      {/* Top Text (Slides up) */}
      <span className="block" aria-hidden="true">
        {children.split("").map((l, i) => {
          const delay = center
            ? STAGGER * Math.abs(i - (children.length - 1) / 2)
            : STAGGER * i;

          return (
            <motion.span
              variants={{
                initial: { y: 0 },
                hovered: { y: "-105%" },
              }}
              transition={{
                duration: 0.28,
                ease: [0.22, 1, 0.36, 1],
                delay,
              }}
              className="inline-block"
              key={i}
            >
              {l === " " ? "\u00A0" : l}
            </motion.span>
          );
        })}
      </span>

      {/* Bottom Text (Slides in from bottom) */}
      <span className="absolute inset-0 block">
        {children.split("").map((l, i) => {
          const delay = center
            ? STAGGER * Math.abs(i - (children.length - 1) / 2)
            : STAGGER * i;

          return (
            <motion.span
              variants={{
                initial: { y: "105%" },
                hovered: { y: 0 },
              }}
              transition={{
                duration: 0.28,
                ease: [0.22, 1, 0.36, 1],
                delay,
              }}
              className="inline-block"
              key={i}
            >
              {l === " " ? "\u00A0" : l}
            </motion.span>
          );
        })}
      </span>
    </motion.span>
  );
};

export { Component };
export default Component;
