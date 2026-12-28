"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Component as RollingText } from "@/components/ui/animated-menu";

export type NavTabItem = {
  label: string;
  href: string;
};

const DEFAULT_TABS: NavTabItem[] = [
  { label: "Home", href: "#" },
  { label: "FAQ", href: "#faq" },
  { label: "What We Do ?", href: "#services" },
  { label: "Projects", href: "#projects" },
  { label: "Workflow", href: "#workflow" },
  { label: "Tariffs", href: "#tariffs" },
  { label: "Contact Us", href: "#footer" },
];

type CursorPosition = {
  left: number;
  top: number;
  width: number;
  height: number;
  opacity: number;
};

export function SlideTabs({
  tabs = DEFAULT_TABS,
  className = "",
}: {
  tabs?: NavTabItem[];
  className?: string;
}) {
  const [position, setPosition] = useState<CursorPosition>({
    left: 0,
    top: 0,
    width: 0,
    height: 0,
    opacity: 0,
  });
  const [selected, setSelected] = useState(0);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const tabsRef = useRef<(HTMLLIElement | null)[]>([]);

  const snapToIndex = (index: number) => {
    const el = tabsRef.current[index];
    if (!el) return;
    setPosition({
      left: el.offsetLeft,
      top: el.offsetTop,
      width: el.offsetWidth,
      height: el.offsetHeight,
      opacity: 1,
    });
  };

  useEffect(() => {
    snapToIndex(selected);
    const onResize = () => snapToIndex(selected);
    window.addEventListener("resize", onResize);
    let active = true;
    document.fonts?.ready?.then(() => {
      if (active) snapToIndex(selected);
    });
    return () => {
      active = false;
      window.removeEventListener("resize", onResize);
    };
  }, [selected, tabs.length]);

  // Subtle scroll-spy so the frosted glass cursor tracks active section cleanly
  useEffect(() => {
    const onScroll = () => {
      if (window.scrollY < window.innerHeight * 0.45) {
        setSelected(0);
        return;
      }
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 160) {
        setSelected(tabs.length - 1);
        return;
      }
      const probeY = window.innerHeight * 0.38;
      let active = 0;
      tabs.forEach((tab, idx) => {
        if (!tab.href.startsWith("#") || tab.href === "#") return;
        const target = document.getElementById(tab.href.slice(1));
        if (!target) return;
        const rect = target.getBoundingClientRect();
        if (rect.top <= probeY) active = idx;
      });
      setSelected(active);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, [tabs]);

  const highlightedIdx = hoveredIdx ?? selected;

  return (
    <ul
      onMouseLeave={() => {
        setHoveredIdx(null);
        snapToIndex(selected);
      }}
      style={{
        backgroundColor: "rgba(33, 2, 8, 0.92)",
        borderColor: "rgba(250, 245, 238, 0.28)",
      }}
      className={`relative flex w-fit max-w-full flex-wrap md:flex-nowrap items-center justify-center gap-y-0.5 rounded-[1.35rem] md:rounded-full border border-[#FAF5EE]/25 bg-[#210208]/90 backdrop-blur-md p-1.5 shadow-[0_14px_38px_-12px_rgba(12,1,4,0.72),inset_0_1px_0_rgba(250,245,238,0.2)] ${className}`}
    >
      {tabs.map((tab, i) => {
        const isDarkInk = highlightedIdx === i;
        return (
          <Tab
            key={tab.label}
            ref={(el) => {
              tabsRef.current[i] = el;
            }}
            href={tab.href}
            isHovered={hoveredIdx === i}
            isDarkInk={isDarkInk}
            onHoverStart={() => {
              setHoveredIdx(i);
              snapToIndex(i);
            }}
            onClick={() => {
              setHoveredIdx(null);
              setSelected(i);
              snapToIndex(i);
            }}
          >
            {tab.label}
          </Tab>
        );
      })}

      <Cursor position={position} />
    </ul>
  );
}

type TabProps = {
  children: string;
  href: string;
  isHovered: boolean;
  isDarkInk: boolean;
  onHoverStart: () => void;
  onClick: () => void;
};

const Tab = React.forwardRef<HTMLLIElement, TabProps>(
  ({ children, href, isHovered, isDarkInk, onHoverStart, onClick }, ref) => {
    return (
      <li
        ref={ref}
        onPointerEnter={(e) => {
          if (e.pointerType !== "touch") onHoverStart();
        }}
        className="relative z-10 shrink-0 list-none"
      >
        <a
          href={href}
          onClick={onClick}
          className={`relative flex items-center justify-center rounded-full px-2.5 py-1 sm:px-3 sm:py-2 xl:px-4 text-[10px] sm:text-[11px] xl:text-xs font-bold uppercase tracking-[0.04em] sm:tracking-[0.05em] transition-colors duration-200 select-none ${
            isDarkInk ? "text-[#2B030C]" : "text-[#FAF5EE] hover:text-[#FAF5EE] md:hover:text-[#2B030C]"
          }`}
        >
          <RollingText center hovered={isHovered}>
            {children}
          </RollingText>
        </a>
      </li>
    );
  },
);
Tab.displayName = "SlideTabItem";

function Cursor({ position }: { position: CursorPosition }) {
  return (
    <motion.li
      aria-hidden="true"
      animate={{
        left: position.left,
        top: position.top,
        width: position.width,
        height: position.height,
        opacity: position.opacity,
      }}
      transition={{
        type: "spring",
        stiffness: 420,
        damping: 34,
        mass: 0.65,
      }}
      className="pointer-events-none absolute z-0 list-none rounded-full bg-[#FAF5EE] shadow-[0_6px_18px_rgba(12,1,4,0.32)]"
    />
  );
}

export default SlideTabs;
