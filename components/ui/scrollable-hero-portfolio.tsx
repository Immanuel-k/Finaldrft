"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

const STYLES = `
.faq-runway {
  position: relative;
  width: 100%;
  background: #3B0510;
}
.faq-stage {
  position: sticky;
  top: 0;
  height: 100svh;
  min-height: 360px;
  width: 100%;
  overflow: hidden;
  touch-action: pan-y;
  display: flex;
  align-items: center;
  justify-content: center;
  background:
    radial-gradient(ellipse 75% 65% at 50% 48%, rgba(138, 22, 46, 0.42) 0%, transparent 70%),
    radial-gradient(ellipse 95% 90% at 50% 50%, #4A0714 0%, #34040E 60%, #220208 100%);
  color: #FAF5EE;
  font-family: 'Syne', 'Space Grotesk', ui-sans-serif, sans-serif;
  --book-open: 0;
}
.faq-intro {
  position: absolute;
  left: clamp(24px, 7vw, 110px);
  top: 50%;
  width: min(300px, 26vw);
  z-index: 2;
  pointer-events: none;
  opacity: clamp(0, calc(1 - var(--book-open) * 3.2), 1);
  transform: translate3d(calc(-32px * var(--book-open)), -50%, 0);
  will-change: transform, opacity;
}
.faq-eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: ui-monospace, 'Cascadia Mono', Consolas, monospace;
  font-size: 11px;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: rgba(250, 245, 238, 0.8);
  margin-bottom: 14px;
}
.faq-eyebrow i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #FAF5EE;
}
.faq-intro h2 {
  margin: 0;
  font-size: clamp(36px, 4vw, 64px);
  line-height: 0.96;
  letter-spacing: -0.045em;
  font-weight: 700;
  color: #FAF5EE;
}
.faq-intro h2 em {
  font-style: normal;
  font-weight: 400;
  color: #E8C5CB;
}
.faq-intro p {
  margin: 18px 0 0;
  font-size: clamp(13px, 1.05vw, 15px);
  line-height: 1.6;
  color: rgba(250, 245, 238, 0.8);
  font-family: 'Inter', ui-sans-serif, sans-serif;
}

/* Balanced centering: starts slightly right beside intro, smoothly centers at 0 when full two-page spread opens */
.faq-book {
  --leaf-w: min(41vw, calc((100svh - 170px) * 1.24), 520px);
  position: relative;
  z-index: 4;
  width: calc(2 * var(--leaf-w));
  height: calc(var(--leaf-w) / 1.24);
  transform:
    perspective(2000px)
    translate3d(calc((1 - var(--book-open)) * -8%), 0, 0)
    rotateX(calc(18deg - 10deg * var(--book-open)))
    rotateZ(calc(-5deg + 5deg * var(--book-open)))
    scale(calc(0.76 + 0.24 * var(--book-open)));
  transform-style: preserve-3d;
  will-change: transform;
}
.faq-board {
  position: absolute;
  top: 0;
  width: 50%;
  height: 100%;
  border-radius: 4px 10px 10px 4px;
  background: #36191D;
  box-shadow: 0 28px 60px -18px rgba(24, 4, 8, 0.56);
  pointer-events: none;
}
.faq-board-left {
  left: 0;
  border-radius: 10px 4px 4px 10px;
  opacity: 0;
  visibility: hidden;
}
.faq-stage[data-open="true"] .faq-board-left {
  opacity: 1;
  visibility: visible;
}
.faq-board-right {
  right: 0;
}
.faq-spread {
  position: absolute;
  inset: 0;
  display: flex;
  transform-style: preserve-3d;
}
.faq-leaf-slot {
  position: relative;
  width: 50%;
  height: 100%;
  overflow: hidden;
}
.faq-leaf-slot-left {
  border-radius: 8px 0 0 8px;
  opacity: 0;
  visibility: hidden;
}
.faq-stage[data-open="true"] .faq-leaf-slot-left {
  opacity: 1;
  visibility: visible;
}
.faq-leaf-slot-right {
  border-radius: 0 8px 8px 0;
  opacity: clamp(0, calc((var(--book-open) - 0.025) * 16), 1);
}
.faq-leaf {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  background: #FAF5EE;
  color: #1E1815;
  padding: clamp(18px, 3vw, 42px);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.faq-leaf-left {
  box-shadow: inset -18px 0 32px -24px rgba(30, 24, 21, 0.22);
}
.faq-leaf-right {
  box-shadow: inset 18px 0 32px -24px rgba(30, 24, 21, 0.22);
}
.faq-leaf-dark {
  background: #EFE7DC;
  color: #1E1815;
}
.faq-cast-shadow {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 6;
  opacity: 0;
}
.faq-cast-shadow-left {
  background: linear-gradient(90deg, transparent 58%, rgba(24, 4, 8, 0.22) 100%);
}
.faq-cast-shadow-right {
  background: linear-gradient(270deg, transparent 58%, rgba(24, 4, 8, 0.22) 100%);
}

/* Front Hardcover */
.faq-cover {
  position: absolute;
  z-index: 25;
  top: 0;
  left: 50%;
  width: 50%;
  height: 100%;
  transform-origin: left center;
  transform-style: preserve-3d;
  transform: translateZ(4px) rotateY(calc(-180deg * var(--book-open)));
  pointer-events: none;
  will-change: transform;
}
.faq-stage[data-open="true"] .faq-cover {
  visibility: hidden;
}
.faq-cover-front, .faq-cover-back {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  border-radius: 3px 10px 10px 3px;
}
.faq-cover-front {
  background: linear-gradient(160deg, #FAF5EE, #EFE7DC 58%, #DCCAB4);
  border: 1px solid rgba(30, 24, 21, 0.14);
  box-shadow:
    inset 14px 0 24px -12px rgba(30, 24, 21, 0.12),
    0 24px 52px -16px rgba(24, 4, 8, 0.52);
  color: #8B152B;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 24px;
  text-align: center;
}
.faq-cover-back {
  transform: rotateY(180deg) translateZ(1px);
  background: #FAF5EE;
  border-radius: 8px 0 0 8px;
  overflow: hidden;
  box-shadow: inset -18px 0 32px -24px rgba(30, 24, 21, 0.22);
}

/* 6-Band Curling & Wrinkling Page Overlay */
.faq-curl-stage {
  position: absolute;
  z-index: 18;
  top: 0;
  left: 50%;
  width: 50%;
  height: 100%;
  transform-style: preserve-3d;
  pointer-events: none;
}
.faq-curl-strip {
  position: absolute;
  left: 0;
  width: 100%;
  transform-origin: left center;
  transform-style: preserve-3d;
  will-change: transform;
}
.faq-curl-face {
  position: absolute;
  inset: 0;
  overflow: hidden;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}
.faq-curl-face-front {
  border-radius: 0 8px 8px 0;
  transform: translateZ(0.4px);
}
.faq-curl-face-back {
  border-radius: 8px 0 0 8px;
  transform: rotateY(180deg) translateZ(0.4px);
}
.faq-curl-window {
  position: absolute;
  left: 0;
  width: 100%;
}
.faq-curl-sheen {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 4;
  opacity: 0;
}
.faq-curl-face-front .faq-curl-sheen {
  background: linear-gradient(
    90deg,
    rgba(24, 4, 8, 0.14) 0%,
    rgba(255, 252, 247, 0.34) 45%,
    rgba(24, 4, 8, 0.12) 100%
  );
}
.faq-curl-face-back .faq-curl-sheen {
  background: linear-gradient(
    270deg,
    rgba(24, 4, 8, 0.14) 0%,
    rgba(255, 252, 247, 0.34) 45%,
    rgba(24, 4, 8, 0.12) 100%
  );
}

.faq-meta-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-family: ui-monospace, 'Cascadia Mono', Consolas, monospace;
  font-size: clamp(9px, 0.85vw, 11px);
  letter-spacing: 0.14em;
  text-transform: uppercase;
  padding-bottom: 12px;
  color: #5E4D45;
  border-bottom: 1px solid rgba(30, 24, 21, 0.16);
}
.faq-leaf .faq-q-title,
.faq-q-title {
  margin: 0;
  font-size: clamp(17px, 1.85vw, 29px);
  line-height: 1.12;
  letter-spacing: -0.03em;
  font-weight: 700;
  color: #1E1815 !important;
}
.faq-q-body {
  margin: 12px 0 0;
  font-family: 'Inter', ui-sans-serif, sans-serif;
  font-size: clamp(12px, 1.02vw, 15px);
  line-height: 1.56;
  color: #3D312B;
}
.faq-tag-chip {
  font-family: ui-monospace, 'Cascadia Mono', Consolas, monospace;
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #7A1024;
}

/* Mobile vertical page-turning sheet (hidden on desktop) */
.faq-mobile-flip {
  display: none;
}

@media (max-width: 1080px), (max-height: 620px) {
  .faq-intro {
    display: none;
  }
  .faq-book {
    --leaf-w: min(44vw, calc((100svh - 140px) * 1.24), 480px);
    transform:
      perspective(1700px)
      translate3d(calc((1 - var(--book-open)) * -25%), 0, 0)
      rotateX(calc(12deg - 8deg * var(--book-open)))
      scale(calc(0.84 + 0.16 * var(--book-open)));
  }
}
@media (max-width: 639px) and (min-height: 501px) {
  .faq-runway {
    height: 255svh !important;
  }
  .faq-book {
    --leaf-w: min(92vw, 370px);
    width: var(--leaf-w);
    height: min(68svh, 500px);
    transform: perspective(1300px) scale(calc(0.94 + 0.06 * var(--book-open)));
  }
  .faq-board-left,
  .faq-board-right {
    display: none;
  }
  .faq-spread {
    flex-direction: column;
  }
  .faq-leaf-slot {
    width: 100%;
    height: 50%;
  }
  .faq-leaf-slot-left {
    border-radius: 10px 10px 0 0;
  }
  .faq-leaf-slot-right {
    border-radius: 0 0 10px 10px;
    opacity: clamp(0, calc((var(--book-open) - 0.18) * 12), 1);
  }
  .faq-leaf {
    padding: 16px 20px;
  }
  .faq-q-title {
    font-size: 16px;
  }
  .faq-q-body {
    font-size: 11.5px;
    line-height: 1.45;
    margin-top: 6px;
  }
  .faq-cover {
    top: 50%;
    left: 0;
    width: 100%;
    height: 50%;
    transform-origin: center top;
    transform: translateZ(4px) rotateX(calc(180deg * var(--book-open)));
  }
  .faq-cover-front {
    border-radius: 10px;
  }
  .faq-cover-back {
    transform: rotateX(180deg) translateZ(1px);
    border-radius: 10px 10px 0 0;
  }
  .faq-curl-stage {
    display: none;
  }
  .faq-mobile-flip {
    display: block;
    position: absolute;
    z-index: 20;
    top: 50%;
    left: 0;
    width: 100%;
    height: 50%;
    transform-origin: center top;
    transform-style: preserve-3d;
    pointer-events: none;
    will-change: transform;
  }
  .faq-mobile-flip-front {
    border-radius: 0 0 10px 10px;
    transform: translateZ(0.5px);
  }
  .faq-mobile-flip-back {
    border-radius: 10px 10px 0 0;
    transform: rotateX(180deg) translateZ(0.5px);
  }
}
`;

export type MinimalFaqItem = {
  id: string;
  tag: string;
  question: string;
  answer: string;
  detail: string;
  dark?: boolean;
};

const FAQ_SPREADS: [MinimalFaqItem, MinimalFaqItem][] = [
  [
    {
      id: "01",
      tag: "Workflow",
      question: "How does FINALDRFT run each project?",
      answer:
        "We begin with a focused clarity audit before touching visuals or code, then align tokens, refine content, build cleanly, and validate every launch.",
      detail: "Weekly sprint milestones",
    },
    {
      id: "02",
      tag: "Partners",
      question: "Who do you build with?",
      answer:
        "Ambitious founders, B2B teams, and modern digital brands replacing fragmented freelancers with one unified creative and engineering partner.",
      detail: "Seed through Enterprise",
      dark: true,
    },
  ],
  [
    {
      id: "03",
      tag: "Timeline",
      question: "How fast do engagements ship?",
      answer:
        "Editorial and executive branding sprints activate within days. Custom websites, UI token systems, and technical SEO launches ship in 3 to 6 weeks.",
      detail: "Predictable delivery dates",
      dark: true,
    },
    {
      id: "04",
      tag: "Engineering",
      question: "What stack powers your work?",
      answer:
        "Production Next.js, TypeScript, Tailwind CSS, Framer Motion, and modular Figma token systems engineered directly into clean maintainable code.",
      detail: "Zero bloated templates",
    },
  ],
  [
    {
      id: "05",
      tag: "Growth",
      question: "How do SEO & conversion align?",
      answer:
        "We pair semantic site architecture and technical health directly with persuasive copy and funnel optimization for compounding acquisition.",
      detail: "Intent-first growth",
    },
    {
      id: "06",
      tag: "Pricing",
      question: "How do retainers & scopes work?",
      answer:
        "Clear fixed-scope builds or flexible monthly retainers — structured around one rule: every unit of capital is invested, never wasted.",
      detail: "media.finaldrft@gmail.com",
      dark: true,
    },
  ],
];

const TOTAL_SPREADS = FAQ_SPREADS.length;
const STRIPS = 6;
const clamp = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));

function FaqLeaf({
  item,
  side,
}: {
  item: MinimalFaqItem;
  side: "left" | "right";
}) {
  return (
    <div
      className={
        "faq-leaf " +
        (side === "left" ? "faq-leaf-left " : "faq-leaf-right ") +
        (item.dark ? "faq-leaf-dark" : "")
      }
    >
      <div className="faq-meta-row">
        <span>{item.tag}</span>
        <span>FAQ · {item.id}</span>
      </div>
      <div className="my-auto py-3">
        <h3 className="faq-q-title">{item.question}</h3>
        <p className="faq-q-body">{item.answer}</p>
      </div>
      <div className="faq-tag-chip">{item.detail}</div>
    </div>
  );
}

export type ScrollableHeroPortfolioProps = {
  brand?: string;
  edition?: string;
  eyebrow?: string;
  headline?: string;
  headlineAccent?: string;
  intro?: string;
  className?: string;
  scrollHint?: string;
  year?: string;
  showHeader?: boolean;
  theme?: "system" | "dark" | "light";
};

export function ScrollableHeroPortfolio({
  brand = "FINALDRFT",
  edition = "Studio Guide",
  eyebrow = "",
  headline = "FAQ.",
  headlineAccent = "",
  intro = "Quick, straightforward answers about how we work, project timelines, pricing, and getting started.",
  className = "",
}: ScrollableHeroPortfolioProps) {
  const runwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const stripRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mobileFlipRef = useRef<HTMLDivElement>(null);
  const leftShadowRef = useRef<HTMLDivElement>(null);
  const rightShadowRef = useRef<HTMLDivElement>(null);

  const [spreadIdx, setSpreadIdx] = useState(0);
  const [flipPair, setFlipPair] = useState<[number, number] | null>(null);
  const [coverFullyOpen, setCoverFullyOpen] = useState(false);

  const flipPairRef = useRef<[number, number] | null>(null);
  const spreadRef = useRef(0);
  const coverOpenRef = useRef(false);
  const lastFracRef = useRef(0);

  const paintStrips = (frac: number) => {
    const lift = Math.sin(Math.PI * frac);
    for (let i = 0; i < STRIPS; i++) {
      const el = stripRefs.current[i];
      if (!el) continue;

      // Bottom corner lifts slightly earlier than top corner to create natural paper curl / wrinkle
      const phaseLag = (STRIPS - 1 - i) * 0.045;
      const localT = clamp((frac - phaseLag * (1 - frac)) / (1 - phaseLag * 0.5));
      const rotY = -180 * localT;
      // Subtle organic bend/wrinkle along each band mid-turn
      const wrinkle = Math.sin(Math.PI * localT) * ((i - 2.5) * 1.15);
      const skewY = Math.sin(Math.PI * localT) * ((i / (STRIPS - 1) - 0.5) * 4.5);

      el.style.transform = `rotateY(${rotY.toFixed(2)}deg) rotateX(${wrinkle.toFixed(2)}deg) skewY(${skewY.toFixed(2)}deg)`;

      const sheens = el.querySelectorAll<HTMLElement>(".faq-curl-sheen");
      const sheenAlpha = (lift * (0.55 + 0.15 * Math.sin(i * 1.1))).toFixed(3);
      sheens.forEach((s) => {
        s.style.opacity = sheenAlpha;
      });
    }

    if (mobileFlipRef.current) {
      mobileFlipRef.current.style.transform = `rotateX(${(180 * frac).toFixed(2)}deg)`;
    }
    if (leftShadowRef.current) {
      leftShadowRef.current.style.opacity = (lift * 0.85 * Math.max(0, frac * 2 - 0.5)).toFixed(3);
    }
    if (rightShadowRef.current) {
      rightShadowRef.current.style.opacity = (lift * 0.85 * Math.max(0, 1.5 - frac * 2)).toFixed(3);
    }
  };

  useLayoutEffect(() => {
    if (flipPair) {
      paintStrips(lastFracRef.current);
    } else {
      if (leftShadowRef.current) leftShadowRef.current.style.opacity = "0";
      if (rightShadowRef.current) rightShadowRef.current.style.opacity = "0";
    }
  }, [flipPair]);

  useEffect(() => {
    const runway = runwayRef.current;
    const stage = stageRef.current;
    if (!runway || !stage) return;

    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = matchMedia("(pointer: coarse)").matches;
    let raf = 0;
    let running = false;
    let visible = true;
    let then = performance.now();
    let targetP = 0;
    let smoothP = -1;

    const sample = () => {
      if (reduced) return 1;
      const r = runway.getBoundingClientRect();
      const max = Math.max(1, runway.offsetHeight - stage.clientHeight);
      return clamp(-r.top / max);
    };

    const apply = (p: number) => {
      // 0..0.22 opens the cover smoothly; 0.22..0.90 steps across all 3 FAQ spreads smoothly
      const cover = clamp(p / 0.22);
      stage.style.setProperty("--book-open", cover.toFixed(4));

      const isCoverOpen = cover >= 0.995;
      if (isCoverOpen !== coverOpenRef.current) {
        coverOpenRef.current = isCoverOpen;
        setCoverFullyOpen(isCoverOpen);
      }

      const spreadT = clamp((p - 0.22) / 0.68) * (TOTAL_SPREADS - 1);
      const base = Math.min(TOTAL_SPREADS - 1, Math.floor(spreadT));
      const frac = spreadT - base;

      let nextIdx = base;
      let nextFlip: [number, number] | null = null;

      if (p < 0.22) {
        nextIdx = 0;
        nextFlip = null;
      } else if (base < TOTAL_SPREADS - 1 && frac > 0.008 && frac < 0.992) {
        nextFlip = [base, base + 1];
      } else if (frac >= 0.992 && base < TOTAL_SPREADS - 1) {
        nextIdx = base + 1;
      }

      lastFracRef.current = frac;

      if (nextIdx !== spreadRef.current) {
        spreadRef.current = nextIdx;
        setSpreadIdx(nextIdx);
      }
      if (
        (nextFlip === null) !== (flipPairRef.current === null) ||
        (nextFlip && flipPairRef.current && (nextFlip[0] !== flipPairRef.current[0] || nextFlip[1] !== flipPairRef.current[1]))
      ) {
        flipPairRef.current = nextFlip;
        setFlipPair(nextFlip);
      }

      if (nextFlip) {
        paintStrips(frac);
      } else {
        if (leftShadowRef.current) leftShadowRef.current.style.opacity = "0";
        if (rightShadowRef.current) rightShadowRef.current.style.opacity = "0";
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - then) / 1000));
      then = now;
      targetP = sample();
      if (smoothP < 0 || coarse) smoothP = targetP;
      else smoothP += (targetP - smoothP) * (1 - Math.exp(-dt * 18));

      if (Math.abs(targetP - smoothP) < 0.00035) smoothP = targetP;
      apply(smoothP);

      if (visible && Math.abs(targetP - smoothP) > 0.00035) {
        raf = requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };

    const wake = () => {
      targetP = sample();
      if (running || !visible) {
        if (!visible && smoothP < 0) apply(targetP);
        return;
      }
      running = true;
      then = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) wake();
      },
      { rootMargin: "160px" },
    );
    io.observe(runway);
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake, { passive: true });

    smoothP = sample();
    apply(smoothP);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
    };
  }, []);

  const currentLeft = FAQ_SPREADS[spreadIdx][0];
  const currentRight = flipPair ? FAQ_SPREADS[flipPair[1]][1] : FAQ_SPREADS[spreadIdx][1];

  return (
    <>
      <style>{STYLES}</style>
      <div
        ref={runwayRef}
        className={`faq-runway ${className}`}
        style={{ height: "330svh" }}
      >
        <section
          ref={stageRef}
          className="faq-stage"
          data-open={coverFullyOpen ? "true" : undefined}
          aria-label="FINALDRFT FAQ"
        >
          <div className="faq-intro">
            {eyebrow ? (
              <span className="faq-eyebrow">
                <i /> {eyebrow}
              </span>
            ) : null}
            <h2>
              {headline}
              {headlineAccent ? <> <em>{headlineAccent}</em></> : null}
            </h2>
            {intro ? <p>{intro}</p> : null}
          </div>

          <div className="faq-book">
            <div className="faq-board faq-board-left" aria-hidden="true" />
            <div className="faq-board faq-board-right" aria-hidden="true" />

            <div className="faq-spread">
              <div className="faq-leaf-slot faq-leaf-slot-left">
                <FaqLeaf item={currentLeft} side="left" />
                <div ref={leftShadowRef} className="faq-cast-shadow faq-cast-shadow-left" />
              </div>
              <div className="faq-leaf-slot faq-leaf-slot-right">
                <FaqLeaf item={currentRight} side="right" />
                <div ref={rightShadowRef} className="faq-cast-shadow faq-cast-shadow-right" />
              </div>

              {flipPair && (
                <div ref={mobileFlipRef} className="faq-mobile-flip" aria-hidden="true">
                  <div className="faq-curl-face faq-mobile-flip-front">
                    <FaqLeaf item={FAQ_SPREADS[flipPair[0]][1]} side="right" />
                  </div>
                  <div className="faq-curl-face faq-mobile-flip-back">
                    <FaqLeaf item={FAQ_SPREADS[flipPair[1]][0]} side="left" />
                  </div>
                </div>
              )}

              {flipPair && (
                <div className="faq-curl-stage" aria-hidden="true">
                  {Array.from({ length: STRIPS }, (_, i) => {
                    const topPct = (i * 100) / STRIPS;
                    const heightPct = 100 / STRIPS;
                    return (
                      <div
                        key={i}
                        ref={(el) => {
                          stripRefs.current[i] = el;
                        }}
                        className="faq-curl-strip"
                        style={{
                          top: `${topPct}%`,
                          height: `calc(${heightPct}% + 0.75px)`,
                        }}
                      >
                        <div className="faq-curl-face faq-curl-face-front">
                          <div
                            className="faq-curl-window"
                            style={{
                              top: `${-i * 100}%`,
                              height: `${STRIPS * 100}%`,
                            }}
                          >
                            <FaqLeaf item={FAQ_SPREADS[flipPair[0]][1]} side="right" />
                          </div>
                          <div className="faq-curl-sheen" />
                        </div>
                        <div className="faq-curl-face faq-curl-face-back">
                          <div
                            className="faq-curl-window"
                            style={{
                              top: `${-i * 100}%`,
                              height: `${STRIPS * 100}%`,
                            }}
                          >
                            <FaqLeaf item={FAQ_SPREADS[flipPair[1]][0]} side="left" />
                          </div>
                          <div className="faq-curl-sheen" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="faq-cover" aria-hidden="true">
              <div className="faq-cover-front">
                <span className="text-[11px] font-mono uppercase tracking-[0.26em] text-[#8B152B]/80">
                  {brand}
                </span>
                <span className="text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[#1E1815]">
                  FAQ
                </span>
                <span className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#8B152B]/70">
                  {edition}
                </span>
              </div>
              <div className="faq-cover-back">
                <FaqLeaf item={FAQ_SPREADS[0][0]} side="left" />
              </div>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

export default ScrollableHeroPortfolio;
