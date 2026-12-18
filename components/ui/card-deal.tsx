"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

export type DealCard = {
  /** The card's face styled with var(--deal-bg), var(--deal-ink), and var(--deal-mute). */
  content: ReactNode;
  /** Accessible label for screen readers. */
  label: string;
};

type Props = {
  cards: DealCard[];
  /** Grid columns on wider screens. Phones get one column. */
  columns?: number;
  /** Card height as a share of its width. */
  aspect?: number;
  /** Corner radius of the cards, in pixels. */
  radius?: number;
  /** Height of the section runway, in screens. */
  length?: number;
  /** The light tint: cards fill with it as they fly in and glow behind the grid on hover. */
  tint?: string;
  /** Text colour on a card while filled with the light tint. */
  tintInk?: string;
  /** Shadow tint behind flying cards. */
  shade?: string;
  /** Tilt angle scale during flight, kept for prop compatibility. */
  curl?: number;
  /** Share of the screen kept free above and below the grid. */
  headroom?: number;
  footroom?: number;
  /** Background & headline layers inside the sticky frame. */
  children?: ReactNode;
  className?: string;
};

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (t: number) => t * t * (3 - 2 * t);

function Face({ card }: { card: DealCard }) {
  return (
    <>
      <div className="absolute inset-0">{card.content}</div>
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          ["--deal-bg" as string]: "var(--tint)",
          ["--deal-ink" as string]: "var(--tint-ink)",
          ["--deal-mute" as string]:
            "color-mix(in srgb, var(--tint-ink) 76%, transparent)",
          maskImage:
            "radial-gradient(circle at 100% 0%, #000 calc(var(--fill) * 155% - 42%), transparent calc(var(--fill) * 155%))",
          WebkitMaskImage:
            "radial-gradient(circle at 100% 0%, #000 calc(var(--fill) * 155% - 42%), transparent calc(var(--fill) * 155%))",
        }}
      >
        {card.content}
      </div>
      <span
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(125deg, color-mix(in srgb, var(--shade) 40%, transparent), transparent 58%)",
          opacity: "var(--sh)",
        }}
      />
    </>
  );
}

/**
 * Lightweight, GPU-composited CardDeal — each card flies cleanly along a curved
 * parabolic arc with single-layer 3D tilt, radial light wash, and smooth reverse
 * closing on upward scroll (zero nested strip lag).
 */
export function CardDeal({
  cards,
  columns = 3,
  aspect = 0.74,
  radius = 22,
  length = 2.6,
  tint = "#8B152B",
  tintInk = "#FAF5EE",
  shade = "#3D0A14",
  curl = 90,
  headroom = 0.14,
  footroom = 0.1,
  children,
  className = "",
}: Props) {
  const section = useRef<HTMLElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const settings = useRef({
    columns,
    aspect,
    length,
    curl,
    headroom,
    footroom,
  });
  useEffect(() => {
    settings.current = { columns, aspect, length, curl, headroom, footroom };
  });

  useEffect(() => {
    const sec = section.current!;
    const pane = panel.current!;
    const els = [...pane.querySelectorAll<HTMLDivElement>("[data-card]")];
    const light = pane.querySelector<HTMLDivElement>("[data-light]")!;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const n = els.length;
    const hiddenFlags = els.map(() => true);
    let raf = 0;
    let then = performance.now();
    let P = -1;
    let W = 0;
    let H = 0;
    let size = { w: 0, h: 0 };
    let grid: { x: number; y: number }[] = [];
    let overflow = 0;
    let side: number[] = [];
    let box = { x: 0, y: 0, w: 0, h: 0 };
    const glow = { x: 0, y: 0, tx: 0, ty: 0 };

    const layout = () => {
      W = pane.clientWidth;
      H = pane.clientHeight;
      const { columns, aspect, length, headroom, footroom } = settings.current;
      const phone = W < 640;
      const cols = phone ? 1 : W < 1024 ? Math.min(2, columns) : Math.min(columns, n);
      const rows = Math.ceil(n / cols);
      const gap = phone ? 12 : Math.min(24, Math.max(12, W * 0.015));
      const topRoom = H < 640 ? Math.min(headroom, 0.11) : headroom;
      const botRoom = H < 640 ? Math.min(footroom, 0.07) : footroom;
      const availW = Math.min(W * 0.92, 1140);
      const availH = H * (1 - topRoom - botRoom);
      const w = phone
        ? Math.min(availW, 460)
        : Math.min(
            (availW - gap * (cols - 1)) / cols,
            (availH - gap * (rows - 1)) / rows / aspect,
          );
      size = { w, h: w * aspect };
      const totalW = cols * w + (cols - 1) * gap;
      const totalH = rows * size.h + (rows - 1) * gap;
      overflow = Math.max(0, totalH - availH);
      const top = H * topRoom + Math.max(0, (availH - totalH) / 2) - H / 2;

      side = els.map((_, i) =>
        cols === 1 ? (i % 2 ? 1 : -1) : i % cols < cols / 2 ? -1 : 1,
      );
      grid = els.map((_, i) => {
        const r = Math.floor(i / cols);
        const c = i % cols;
        return {
          x: -totalW / 2 + c * (w + gap) + w / 2,
          y: top + r * (size.h + gap) + size.h / 2,
        };
      });
      box = { x: -totalW / 2, y: top, w: totalW, h: totalH };
      els.forEach((el) => {
        el.style.width = `${w}px`;
        el.style.height = `${size.h}px`;
        el.style.margin = `${-size.h / 2}px 0 0 ${-w / 2}px`;
      });
      pane.style.perspective = `${Math.max(1000, W * 1.15)}px`;
      sec.style.height = `calc(${length} * 100svh + ${Math.round(overflow * 1.5)}px)`;
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, (now - then) / 1000);
      then = now;

      const rect = sec.getBoundingClientRect();
      const target = reduced
        ? 1
        : clamp(-rect.top / Math.max(1, rect.height - H));
      P = P < 0 ? target : P + (target - P) * (1 - Math.exp(-dt * 18));
      if (Math.abs(target - P) < 0.0004) P = target;
      pane.style.setProperty("--p", P.toFixed(4));

      const START = 0.03;
      const FLIGHT = n > 1 ? (0.76 - START) / (1 + (n - 1) * 0.3) : 0.72;
      const STEP = FLIGHT * 0.3;
      const pt = clamp(
        (P - (START + FLIGHT * 0.75)) / (0.94 - (START + FLIGHT * 0.75)),
      );
      const pan = overflow * smooth(pt);
      pane.style.setProperty("--pan", pan.toFixed(1));

      let landed = 0;
      const isPhone = W < 640;
      const curlScale = Math.min(1.2, Math.max(0.4, settings.current.curl / 90));
      els.forEach((el, i) => {
        const g = { x: grid[i].x, y: grid[i].y - pan };
        const s = side[i];
        const run = reduced ? 9 : (P - START - i * STEP) / FLIGHT;
        const t = clamp(run);

        if (t <= 0.01) {
          if (!hiddenFlags[i]) {
            el.style.opacity = "0";
            el.style.pointerEvents = "none";
            hiddenFlags[i] = true;
          }
          return;
        }
        hiddenFlags[i] = false;

        const e = 1 - (1 - t) ** 1.5;
        const u = 1 - e;
        const from = {
          x: g.x + s * W * 0.16,
          y: H / 2 + size.h * 0.65 + H * 0.08,
        };
        const via = { x: g.x + s * W * 0.025, y: g.y + H * 0.24 };
        const x = u * u * from.x + 2 * u * e * via.x + e * e * g.x;
        const y = u * u * from.y + 2 * u * e * via.y + e * e * g.y;
        const z = isPhone ? 0 : Math.sin(Math.PI * t) * 110;
        const v = (1 - t) ** 1.5;
        const rx = 20 * curlScale * v;
        const ry = -s * 42 * curlScale * v ** 1.3;
        const rz = -s * 32 * curlScale * v ** 1.2;

        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`;
        el.style.opacity = t >= 0.2 ? "1" : String(smooth(clamp(t * 5)));
        el.style.pointerEvents = t > 0.9 ? "auto" : "none";

        el.style.setProperty("--sh", (0.28 * v).toFixed(3));
        el.style.setProperty(
          "--fill",
          (reduced || isPhone
            ? 0
            : smooth(clamp(t / 0.55)) * (1 - smooth(clamp((run - 0.95) / 0.35)))
          ).toFixed(3),
        );
        landed += smooth(clamp((t - 0.6) / 0.4)) / n;
      });
      pane.style.setProperty("--form", landed.toFixed(3));

      const k = 1 - Math.exp(-dt * 8);
      glow.x += (glow.tx - glow.x) * k;
      glow.y += (glow.ty - glow.y) * k;
      light.style.setProperty("--gx", `${(W / 2 + glow.x).toFixed(1)}px`);
      light.style.setProperty("--gy", `${(H / 2 + glow.y).toFixed(1)}px`);

      const moving =
        Math.abs(target - P) > 0.0004 ||
        Math.abs(glow.tx - glow.x) + Math.abs(glow.ty - glow.y) > 0.5;
      if (visible && moving) raf = requestAnimationFrame(frame);
      else running = false;
    };

    let running = false;
    let visible = true;
    const wake = () => {
      if (running || !visible) return;
      running = true;
      then = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting;
        if (visible) wake();
      },
      { rootMargin: "150px" },
    );
    io.observe(sec);
    addEventListener("scroll", wake, { passive: true });

    layout();
    const ro = new ResizeObserver(() => {
      layout();
      wake();
    });
    ro.observe(pane);
    wake();

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const b = pane.getBoundingClientRect();
      glow.tx = e.clientX - b.left - b.width / 2;
      glow.ty = e.clientY - b.top - b.height / 2;
      wake();
    };
    const onLeave = () => {
      glow.tx = 0;
      glow.ty = box.y + box.h / 2;
      wake();
    };
    onLeave();
    pane.addEventListener("pointermove", onMove);
    pane.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      removeEventListener("scroll", wake);
      ro.disconnect();
      pane.removeEventListener("pointermove", onMove);
      pane.removeEventListener("pointerleave", onLeave);
    };
  }, [cards.length]);

  return (
    <section
      ref={section}
      className={`relative ${className}`}
      style={{ height: `calc(${length} * 100svh)` }}
    >
      <div
        ref={panel}
        className="sticky top-0 h-svh overflow-hidden touch-pan-y"
        style={
          {
            "--tint": tint,
            "--tint-ink": tintInk,
            "--shade": shade,
            "--radius": `${radius}px`,
            "--p": 0,
            "--form": 0,
            "--pan": 0,
          } as CSSProperties
        }
      >
        {children}
        <div
          data-light
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            opacity: "var(--form)",
            background:
              "radial-gradient(circle 34vmax at var(--gx, 50%) var(--gy, 50%), color-mix(in srgb, var(--tint) 36%, transparent) 0%, color-mix(in srgb, var(--tint) 14%, transparent) 44%, transparent 72%)",
          }}
        />
        <div
          className="pointer-events-none absolute top-1/2 left-1/2 h-0 w-0 [transform-style:preserve-3d]"
          aria-hidden="true"
        >
          {cards.map((card, i) => (
            <div
              key={i}
              data-card
              className="absolute top-0 left-0 overflow-hidden will-change-transform"
              style={{
                borderRadius: "var(--radius)",
                opacity: 0,
                contain: "layout style paint",
              }}
            >
              <Face card={card} />
            </div>
          ))}
        </div>
        <ul className="sr-only">
          {cards.map((c, i) => (
            <li key={i}>{c.label}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default CardDeal;
