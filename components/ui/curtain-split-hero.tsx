"use client";

import { useEffect, useRef } from "react";

export type WorkflowStageItem = {
  step: string;
  title: string;
  summary: string;
};

const DEFAULT_WORKFLOW_STAGES: WorkflowStageItem[] = [
  {
    step: "01",
    title: "Discovery & Audit",
    summary: "Deep tear-down of positioning, technical health, and user friction.",
  },
  {
    step: "02",
    title: "Brand Narrative",
    summary: "Sharpening core messaging so every touchpoint speaks with authority.",
  },
  {
    step: "03",
    title: "Token Architecture",
    summary: "Modular color, type, and layout tokens built seamlessly for production.",
  },
  {
    step: "04",
    title: "Clean Engineering",
    summary: "Fast, accessible React and TypeScript interfaces without template bloat.",
  },
  {
    step: "05",
    title: "Motion & Polish",
    summary: "Purposeful interactions tuned for responsiveness and visual calm.",
  },
  {
    step: "06",
    title: "Growth & Scale",
    summary: "Search visibility and conversion systems engineered to compound.",
  },
];

export interface CurtainSplitHeroProps {
  eyebrow?: string;
  title?: string;
  subtitle?: string;
  description?: string;
  stages?: WorkflowStageItem[];
  className?: string;
}

const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));

/**
 * Lightweight, GPU-composited CurtainSplitHero for FINALDRFT Workflow.
 * Opens automatically as page scrolls down, closes cleanly when scrolling back up,
 * and lays out large text-only editorial cards with zero overlap.
 */
export default function CurtainSplitHero({
  eyebrow = "How We Ship",
  title = "Workflow.",
  subtitle = "Concept to Final Draft",
  description = "A calm, disciplined sequence turning raw ideas into fast, authoritative digital experiences.",
  stages = DEFAULT_WORKFLOW_STAGES,
  className = "",
}: CurtainSplitHeroProps) {
  const runwayRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const centerRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLSpanElement>(null);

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
    let W = stage.clientWidth || 1000;
    let H = stage.clientHeight || 580;
    let targetP = 0;
    let smoothP = -1;
    let ptrX = 0;
    let ptrY = 0;
    let tPtrX = 0;
    let tPtrY = 0;

    const sample = () => {
      if (reduced) return 1;
      const rect = runway.getBoundingClientRect();
      const enterOffset = stage.clientHeight * 0.48;
      const maxScroll = Math.max(1, runway.offsetHeight - stage.clientHeight + enterOffset);
      return clamp((enterOffset - rect.top) / maxScroll);
    };

    const paint = () => {
      const mobile = W < 768;
      // Opens smoothly as section approaches top so hash navigation (#workflow) lands already open
      const p = reduced ? 1 : clamp(smoothP / 0.58);
      const easeP = 1 - Math.pow(1 - p, 3);

      const total = stages.length;
      const perSide = Math.ceil(total / 2);

      // Large, clean non-overlapping card dimensions adapting cleanly to mobile portrait & laptop landscape
      const cardW = mobile ? Math.min(156, W * 0.43) : Math.min(254, W * 0.245);
      const cardH = mobile ? Math.min(92, Math.max(68, H * 0.175)) : Math.min(134, Math.max(88, H * 0.22));

      const vStep = mobile ? cardH + 10 : Math.min(cardH + 24, H * 0.28);
      const xSpread = mobile ? W * 0.245 : Math.min(W * 0.355, 388);

      stages.forEach((_, i) => {
        const el = cardRefs.current[i];
        if (!el) return;

        const isLeft = i % 2 === 0;
        const row = Math.floor(i / 2); // 0, 1, 2
        const norm = perSide > 1 ? row / (perSide - 1) - 0.5 : 0; // -0.5, 0, +0.5
        const sideMult = isLeft ? -1 : 1;

        el.style.width = `${cardW}px`;
        el.style.height = `${cardH}px`;

        const initX = sideMult * (row * 6 + 4);
        const initY = mobile ? 56 + norm * 16 : norm * 14;
        const initRot = sideMult * (row * 1.8);

        const archCurve = mobile ? 0 : (1 - Math.abs(norm) * 1.2) * 16;
        const targetX = sideMult * (xSpread + archCurve);
        const targetY = mobile
          ? 76 + norm * (vStep * (perSide - 1))
          : norm * (vStep * (perSide - 1));
        const targetRot = sideMult * (norm * 5.5);

        const px = ptrX * (isLeft ? -10 : 10) * easeP;
        const py = ptrY * 8 * easeP;

        const x = initX + (targetX - initX) * easeP + px;
        const y = initY + (targetY - initY) * easeP + py;
        const rot = initRot + (targetRot - initRot) * easeP;

        el.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), 0) rotate(${rot.toFixed(2)}deg)`;
      });

      if (centerRef.current) {
        const textP = clamp(0.28 + p * 0.85);
        const ty = (1 - textP) * 16;
        centerRef.current.style.opacity = textP.toFixed(3);
        centerRef.current.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0)`;
      }

      if (lineRef.current) {
        const lineP = clamp((p - 0.28) / 0.52);
        lineRef.current.style.transform = `scaleX(${lineP.toFixed(3)})`;
      }

      if (dotRef.current) {
        dotRef.current.style.backgroundColor = p > 0.65 ? "#FAF5EE" : "rgba(250, 245, 238, 0.45)";
      }
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - then) / 1000));
      then = now;
      targetP = sample();

      const k = 1 - Math.exp(-dt * 18);
      if (smoothP < 0 || coarse) smoothP = targetP;
      else smoothP += (targetP - smoothP) * k;

      ptrX += (tPtrX - ptrX) * (1 - Math.exp(-dt * 8));
      ptrY += (tPtrY - ptrY) * (1 - Math.exp(-dt * 8));

      if (Math.abs(targetP - smoothP) < 0.0004) smoothP = targetP;
      if (Math.abs(tPtrX - ptrX) < 0.001) ptrX = tPtrX;
      if (Math.abs(tPtrY - ptrY) < 0.001) ptrY = tPtrY;

      paint();

      const active =
        Math.abs(targetP - smoothP) > 0.0004 ||
        Math.abs(tPtrX - ptrX) > 0.001 ||
        Math.abs(tPtrY - ptrY) > 0.001;

      if (visible && active) {
        raf = requestAnimationFrame(tick);
      } else {
        running = false;
      }
    };

    const wake = () => {
      targetP = sample();
      if (running || !visible) {
        if (!visible && smoothP < 0) paint();
        return;
      }
      running = true;
      then = performance.now();
      raf = requestAnimationFrame(tick);
    };

    const ro = new ResizeObserver(() => {
      W = stage.clientWidth || 1000;
      H = stage.clientHeight || 580;
      paint();
      wake();
    });
    ro.observe(stage);

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) wake();
      },
      { rootMargin: "180px" },
    );
    io.observe(runway);

    const onMove = (e: PointerEvent) => {
      if (reduced) return;
      const rect = stage.getBoundingClientRect();
      tPtrX = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      tPtrY = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
      wake();
    };
    const onLeave = () => {
      tPtrX = 0;
      tPtrY = 0;
      wake();
    };

    window.addEventListener("scroll", wake, { passive: true });
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerleave", onLeave);

    smoothP = sample();
    paint();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("scroll", wake);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
    };
  }, [stages]);

  return (
    <section
      ref={runwayRef}
      className={`relative h-[145svh] md:h-[180svh] w-full bg-[#3B0510] ${className}`}
      style={{
        background:
          "radial-gradient(ellipse 80% 65% at 50% 50%, rgba(132, 20, 44, 0.36) 0%, transparent 70%), linear-gradient(180deg, #3B0510 0%, #2D030C 100%)",
      }}
      aria-label="FINALDRFT Workflow"
    >
      <div className="sticky top-0 flex h-[100svh] w-full touch-pan-y items-center justify-center px-4 sm:px-8 pt-16 pb-6">
        <div
          ref={stageRef}
          className="relative h-[min(80svh,620px)] w-full max-w-6xl overflow-hidden rounded-3xl text-[#FAF5EE] border border-[#FAF5EE]/14 shadow-[0_28px_72px_-20px_rgba(12,1,4,0.68)] flex items-center justify-center"
          style={{
            background:
              "radial-gradient(circle 42vmax at 50% 50%, rgba(140, 22, 46, 0.42) 0%, rgba(72, 8, 22, 0.72) 55%, #2B030B 100%)",
          }}
        >
          {/* Minimalist Dot Grid */}
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(250,245,238,0.22)_1px,transparent_1px)] [background-size:26px_26px] [mask-image:radial-gradient(ellipse_75%_75%_at_50%_50%,#000_55%,transparent_100%)] opacity-55" />

          {/* Center Editorial Statement (outer offset preserves Tailwind mobile positioning cleanly) */}
          <div className="pointer-events-none z-[5] -translate-y-44 md:translate-y-0">
            <div
              ref={centerRef}
              className="flex flex-col items-center text-center px-5 max-w-xs sm:max-w-sm will-change-transform"
              style={{ opacity: 0 }}
            >
              <span className="text-[10px] font-mono uppercase tracking-[0.24em] text-[#FAF5EE]/75">
                {eyebrow}
              </span>
              <h2 className="mt-2 text-3xl sm:text-4xl md:text-5xl font-bold tracking-[-0.04em] leading-[0.95] text-[#FAF5EE]">
                {title}
              </h2>
              <span className="mt-1.5 text-xs sm:text-sm font-medium text-[#FAF5EE]/80">
                {subtitle}
              </span>
              <div
                ref={lineRef}
                className="my-3 sm:my-4 h-px w-14 sm:w-16 bg-[#FAF5EE]/45 origin-center will-change-transform"
              />
              <p className="hidden md:block max-w-[30ch] text-xs font-medium text-[#FAF5EE]/80 leading-relaxed">
                {description}
              </p>
            </div>
          </div>

          {/* Typographic Workflow Cards */}
          <div className="pointer-events-none absolute inset-0 z-10">
            {stages.map((item, i) => (
              <div
                key={item.step}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                className="pointer-events-auto absolute left-1/2 top-1/2 will-change-transform"
                style={{ zIndex: 10 + i }}
              >
                <div className="group flex h-full w-full flex-col justify-between rounded-2xl bg-[#FAF5EE] p-4 sm:p-5 border border-[#FAF5EE]/35 shadow-[0_18px_38px_-16px_rgba(24,4,8,0.38)] transition-all duration-300 hover:-translate-y-1 hover:bg-[#EFE7DC]">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] sm:text-xs font-semibold tracking-[0.16em] text-[#8B152B]">
                      {item.step}
                    </span>
                    <span className="h-1.5 w-1.5 rounded-full bg-[#8B152B]/35 transition-colors group-hover:bg-[#8B152B]" />
                  </div>
                  <div>
                    <h3 className="text-sm sm:text-base font-bold tracking-[-0.02em] text-[#1E1815] leading-snug">
                      {item.title}
                    </h3>
                    <p className="mt-1 hidden sm:block text-[11px] sm:text-xs leading-relaxed text-[#5E4D45]">
                      {item.summary}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Minimal Stage Badge */}
          <div className="pointer-events-none absolute bottom-4 z-30 flex items-center gap-2 rounded-full bg-[#8B152B]/90 backdrop-blur-md px-3.5 py-1.5 border border-[#FAF5EE]/20 text-[10px] font-mono uppercase tracking-[0.14em] text-[#FAF5EE]/85">
            <span
              ref={dotRef}
              className="h-1.5 w-1.5 rounded-full bg-[#FAF5EE]/50 transition-colors duration-300"
            />
            <span>FINALDRFT · Studio Workflow</span>
          </div>
        </div>
      </div>
    </section>
  );
}
