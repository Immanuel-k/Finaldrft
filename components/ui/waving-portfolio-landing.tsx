"use client";

import * as React from "react";

const WIDE: Record<string, number> = { A: 1.04, M: 1.3, N: 1.04, Q: 1.02, V: 1.04, W: 1.44, X: 1.02 };

function glyphWidth(ch: string, w: number, s: number): number {
  if (ch === "I") return s * 1.45;
  if (ch === " ") return w * 0.45;
  return w * (WIDE[ch] ?? 1);
}

function glyphPath(ch: string, w: number, h: number, s: number): string {
  const i = s / 2;
  const x0 = i;
  const x1 = w - i;
  const y0 = i;
  const y1 = h - i;
  const xm = w / 2;
  const ym = h / 2;
  const bw = x1 - x0;
  const bh = y1 - y0;
  const r = bw / 2;
  const c = Math.min(bw * 0.62, bh / 4);
  const q = (...parts: (string | number)[]) =>
    parts.map((p) => (typeof p === "number" ? String(Math.round(p * 10) / 10) : p)).join(" ");
  const arc = (rad: number, sweep: 0 | 1, x: number, y: number) =>
    q("A", rad, rad, 0, 0, sweep, x, y);
  const stadium =
    q("M", x0, y0 + r) +
    arc(r, 1, x1, y0 + r) +
    q("L", x1, y1 - r) +
    arc(r, 1, x0, y1 - r) +
    "Z";
  const open =
    q("M", x1, y0 + r) +
    arc(r, 0, x0, y0 + r) +
    q("L", x0, y1 - r) +
    arc(r, 0, x1, y1 - r);
  const bowl = (yb: number) => {
    const k = Math.min(c, (yb - y0) / 2);
    return (
      q("M", x0, y1, "L", x0, y0, "L", x1 - k, y0) +
      arc(k, 1, x1, y0 + k) +
      q("L", x1, yb - k) +
      arc(k, 1, x1 - k, yb) +
      q("L", x0, yb)
    );
  };

  switch (ch) {
    case "A": {
      const ay = y0 + bh * 0.64;
      const t = (y1 - ay) / bh;
      return q("M", x0, y1, "L", xm, y0, "L", x1, y1, "M", x0 + (xm - x0) * t, ay, "L", x1 - (x1 - xm) * t, ay);
    }
    case "B": {
      const yb = y0 + bh * 0.47;
      const xt = x1 - s * 0.4;
      const ct = Math.min(c, (yb - y0) / 2, xt - x0);
      const cb = Math.min(c, (y1 - yb) / 2, bw);
      return (
        q("M", x0, yb, "L", xt - ct, yb) +
        arc(ct, 0, xt, yb - ct) +
        q("L", xt, y0 + ct) +
        arc(ct, 0, xt - ct, y0) +
        q("L", x0, y0, "L", x0, y1, "L", x1 - cb, y1) +
        arc(cb, 0, x1, y1 - cb) +
        q("L", x1, yb + cb) +
        arc(cb, 0, x1 - cb, yb) +
        q("L", x0, yb)
      );
    }
    case "C":
      return open;
    case "D": {
      const k = Math.min(bw * 0.75, bh / 2);
      return q("M", x0, y0, "L", x1 - k, y0) + arc(k, 1, x1, y0 + k) + q("L", x1, y1 - k) + arc(k, 1, x1 - k, y1) + q("L", x0, y1) + "Z";
    }
    case "E":
      return q("M", x1, y0, "L", x0, y0, "L", x0, y1, "L", x1, y1, "M", x0, ym, "L", x1 - bw * 0.12, ym);
    case "F":
      return q("M", x1, y0, "L", x0, y0, "L", x0, y1, "M", x0, ym - bh * 0.02, "L", x1 - bw * 0.12, ym - bh * 0.02);
    case "G":
      return open + q("L", x1, ym + bh * 0.04, "L", xm, ym + bh * 0.04);
    case "H":
      return q("M", x0, y0, "L", x0, y1, "M", x1, y0, "L", x1, y1, "M", x0, ym, "L", x1, ym);
    case "I":
      return q("M", xm, y0, "L", xm, y1);
    case "J":
      return q("M", x1, y0, "L", x1, y1 - r) + arc(r, 1, x0, y1 - r) + q("L", x0, y1 - r - bh * 0.06);
    case "K":
      return q("M", x0, y0, "L", x0, y1, "M", x1, y0, "L", x0, y0 + bh * 0.62, "M", x0 + bw * 0.28, y0 + bh * 0.47, "L", x1, y1);
    case "L":
      return q("M", x0, y0, "L", x0, y1, "L", x1, y1);
    case "M":
      return q("M", x0, y1, "L", x0, y0, "L", xm, y0 + bh * 0.55, "L", x1, y0, "L", x1, y1);
    case "N":
      return q("M", x0, y1, "L", x0, y0, "L", x1, y1, "L", x1, y0);
    case "O":
      return stadium;
    case "P":
      return bowl(y0 + bh * 0.52);
    case "Q":
      return stadium + q("M", xm + bw * 0.1, y1 - bh * 0.16, "L", x1 + s * 0.2, y1 + s * 0.3);
    case "R":
      return bowl(y0 + bh * 0.5) + q("M", x0 + bw * 0.42, y0 + bh * 0.5, "L", x1, y1);
    case "S":
      return q("M", x1, y0 + r) + arc(r, 0, x0, y0 + r) + q("C", x0, ym - bh * 0.02, x1, ym + bh * 0.02, x1, y1 - r) + arc(r, 1, x0, y1 - r);
    case "T":
      return q("M", x0, y0, "L", x1, y0, "M", xm, y0, "L", xm, y1);
    case "U":
      return q("M", x0, y0, "L", x0, y1 - r) + arc(r, 0, x1, y1 - r) + q("L", x1, y0);
    case "V":
      return q("M", x0, y0, "L", xm, y1, "L", x1, y0);
    case "W": {
      const k = bw * 0.24;
      return q("M", x0, y0, "L", x0 + k, y1, "L", xm, y0 + bh * 0.3, "L", x1 - k, y1, "L", x1, y0);
    }
    case "X":
      return q("M", x0, y0, "L", x1, y1, "M", x1, y0, "L", x0, y1);
    case "Y":
      return q("M", x0, y0, "L", xm, ym - bh * 0.04, "L", x1, y0, "M", xm, ym - bh * 0.04, "L", xm, y1);
    case "Z":
      return q("M", x0, y0, "L", x1, y0, "L", x0, y1, "L", x1, y1);
    default:
      return "";
  }
}

const AZ = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

export type WavingPortfolioLandingProps = {
  word?: string;
  /** Duration in ms to finish locking all letters sequentially (default 5000ms). */
  findDurationMs?: number;
  /** Total preloader duration in ms including settle + smooth curtain reveal (default 7000ms). */
  totalDurationMs?: number;
  accent?: string;
  paper?: string;
  onComplete?: () => void;
  className?: string;
};

/**
 * Clean 7-second letter-by-letter jumble-find preloader.
 * Every letter starts jumbling on deep glowy cherry red, locks sequentially F -> T
 * by 5s, settles briefly, and dissolves cleanly onto the site at 7s (no clipped zoom bug,
 * no HUD text).
 */
export default function WavingPortfolioLanding({
  word = "FINALDRFT",
  findDurationMs = 5000,
  totalDurationMs = 7000,
  paper = "#3F0611",
  accent = "#FAF5EE",
  onComplete,
  className = "",
}: WavingPortfolioLandingProps) {
  const target = React.useMemo(
    () => Array.from(word.toUpperCase().replace(/[^A-Z]/g, "") || "FINALDRFT"),
    [word],
  );

  const completeRef = React.useRef(onComplete);
  completeRef.current = onComplete;

  const [lockedCount, setLockedCount] = React.useState(0);
  const [activeChars, setActiveChars] = React.useState<string[]>(() =>
    target.map((_, idx) => AZ[(idx * 7 + 3) % 26]),
  );
  const [exitProgress, setExitProgress] = React.useState(0);
  const [allFoundPulse, setAllFoundPulse] = React.useState(false);

  const layout = React.useMemo(() => {
    const H = 220;
    const W = 116;
    const S = 22;
    const GAP = 32;
    let x = 0;
    const cells = target.map((ch, idx) => {
      const cw = glyphWidth(ch, W, S);
      const cell = { ch, idx, x, w: cw, h: H, s: S };
      x += cw + GAP;
      return cell;
    });
    const totalW = Math.max(1, x - GAP);
    return { cells, totalW, height: H };
  }, [target]);

  React.useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setLockedCount(target.length);
      const timer = window.setTimeout(() => completeRef.current?.(), 450);
      return () => window.clearTimeout(timer);
    }

    const start = performance.now();
    const firstLockMs = 950;
    const lastLockMs = findDurationMs;
    const stepMs =
      target.length > 1 ? (lastLockMs - firstLockMs) / (target.length - 1) : 0;

    const holdEndMs = Math.min(totalDurationMs - 950, findDurationMs + 900); // ~5.9s -> 1.1s fade out
    let lastJumbleTick = 0;
    let raf = 0;
    let finished = false;
    let thumped = false;

    const tick = (now: number) => {
      const elapsed = now - start;

      let locked = 0;
      for (let i = 0; i < target.length; i++) {
        if (elapsed >= firstLockMs + i * stepMs) locked++;
      }
      setLockedCount((prev) => (prev === locked ? prev : locked));

      if (locked === target.length && !thumped) {
        thumped = true;
        setAllFoundPulse(true);
      }

      if (locked < target.length && now - lastJumbleTick > 55) {
        lastJumbleTick = now;
        setActiveChars(
          target.map((finalCh, idx) => {
            if (idx < locked) return finalCh;
            const randIdx = Math.floor(Math.random() * 26);
            return AZ[randIdx] === finalCh ? AZ[(randIdx + 5) % 26] : AZ[randIdx];
          }),
        );
      }

      if (elapsed >= holdEndMs) {
        const ep = Math.min(
          1,
          Math.max(0, (elapsed - holdEndMs) / Math.max(300, totalDurationMs - holdEndMs)),
        );
        setExitProgress(ep);
      }

      if (elapsed >= totalDurationMs && !finished) {
        finished = true;
        completeRef.current?.();
        return;
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, findDurationMs, totalDurationMs]);

  // Smooth, bug-free editorial dissolve (subtle rise + gentle scale + fade; zero giant clipped letter zoom)
  const easeExit = exitProgress * exitProgress * (3 - 2 * exitProgress);
  const wordScale = 1 + easeExit * 0.08;
  const wordY = -easeExit * 24;
  const wordOpacity = 1 - easeExit;
  const rootOpacity = exitProgress > 0.15 ? Math.max(0, 1 - (exitProgress - 0.15) / 0.85) : 1;

  return (
    <div
      className={`wpl-j-root ${className}`}
      style={
        {
          "--wpl-paper": paper,
          "--wpl-accent": accent,
          opacity: rootOpacity,
        } as React.CSSProperties
      }
      aria-label={word}
    >
      <style>{CSS}</style>

      {/* Rich Deep Velvet Cherry Radial Glow */}
      <div className="wpl-j-glow" aria-hidden="true" />

      {/* Centered Letter-by-Letter Discovery Wordmark */}
      <div
        className={"wpl-j-center " + (allFoundPulse ? "is-thumped" : "")}
        style={{
          transform: `translate3d(0, ${wordY.toFixed(1)}px, 0) scale(${wordScale.toFixed(4)})`,
          opacity: wordOpacity,
        }}
      >
        <svg
          className="wpl-j-word-svg"
          viewBox={`-20 -28 ${layout.totalW + 40} ${layout.height + 56}`}
          preserveAspectRatio="xMidYMid meet"
        >
          {layout.cells.map((c, idx) => {
            const locked = idx < lockedCount;
            const ch = locked ? c.ch : (activeChars[idx] ?? "A");
            const drawW = locked ? c.w : Math.min(glyphWidth(ch, 116, c.s), c.w * 1.05);
            const xOffset = c.x + (c.w - drawW) / 2;
            const d = glyphPath(ch, drawW, c.h, c.s);

            return (
              <g
                key={idx}
                className={"wpl-j-letter " + (locked ? "is-locked" : "is-jumbling")}
                transform={`translate(${xOffset} 0)`}
              >
                <path
                  d={d}
                  fill="none"
                  stroke={locked ? accent : "rgba(250, 245, 238, 0.36)"}
                  strokeWidth={c.s}
                  strokeLinecap="square"
                  strokeMiterlimit={4}
                />
                <line
                  x1={0}
                  x2={drawW}
                  y1={c.h + 26}
                  y2={c.h + 26}
                  stroke={locked ? accent : "rgba(250, 245, 238, 0.14)"}
                  strokeWidth={locked ? 6 : 3}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

const CSS = `
.wpl-j-root {
  position: relative;
  width: 100%;
  height: 100svh;
  overflow: hidden;
  background: radial-gradient(ellipse 90% 75% at 50% 45%, #5C0A1B 0%, #3B0510 55%, #220208 100%);
  color: var(--wpl-accent, #FAF5EE);
  display: flex;
  align-items: center;
  justify-content: center;
  user-select: none;
}
.wpl-j-glow {
  position: absolute;
  inset: -15%;
  pointer-events: none;
  background:
    radial-gradient(circle 48vmax at 50% 48%, rgba(168, 28, 56, 0.36) 0%, transparent 65%),
    radial-gradient(circle 65vmax at 80% 80%, rgba(110, 12, 32, 0.28) 0%, transparent 70%);
}
.wpl-j-center {
  position: relative;
  z-index: 5;
  width: min(86vw, 900px);
  padding: 0 16px;
  transform-origin: 50% 50%;
  will-change: transform, opacity;
}
.wpl-j-center.is-thumped .wpl-j-word-svg {
  animation: wpl-j-thump 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
}
.wpl-j-word-svg {
  width: 100%;
  height: auto;
  overflow: visible;
  display: block;
  filter: drop-shadow(0 8px 28px rgba(18, 2, 6, 0.45));
}
.wpl-j-letter.is-locked path {
  animation: wpl-j-lock 0.34s cubic-bezier(0.22, 1.3, 0.36, 1) both;
}
@keyframes wpl-j-lock {
  0% { transform: translateY(-18px); opacity: 0.6; }
  65% { transform: translateY(3px); opacity: 1; }
  100% { transform: translateY(0); opacity: 1; }
}
@keyframes wpl-j-thump {
  0% { transform: scale(1); }
  35% { transform: scale(1.028); }
  100% { transform: scale(1); }
}
`;
