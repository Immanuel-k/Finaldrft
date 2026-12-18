"use client"

import { useEffect, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent } from "react"

/**
 * GustSignpostHero
 *
 * A hero built as one street post: an upper board carrying the top line and a lower arrow
 * board carrying the brand, both clamped to a brushed pole, on a warm beige field. Click
 * (or tap) anywhere and a heavy gust comes through: each sign spins about the pole, its
 * angular velocity spiking under the gust and then bleeding off with real inertia, the
 * nearer sign first and the heavier one later, until both coast back round to face you.
 *
 * - The plates are two-sided (the back reads the right way round, and its arrow points the
 *   same way in the world), with real thickness, brackets and a light that follows the angle.
 * - The intro is a first gust that spins the signs into place.
 * - Keyboard: the "Send a gust" label is a button.
 * - prefers-reduced-motion: no spin; the signs simply fade in and stay put.
 */

export interface GustSignpostHeroProps {
  /** Small line above the wordmark on the top sign. */
  owner?: string
  /** The wordmark on the top sign (the headline). */
  word?: string
  /** Big line on the arrow sign. */
  line?: string
  /** Small line under it. */
  subline?: string
  /** Address the call to action mails. */
  email?: string
  /** Label of the call to action (defaults to the address itself). */
  cta?: string
  /** Topic word in the top-left corner. */
  topic?: string
  /** Hero height, a definite length. */
  height?: string
  /** Render the corner chrome labels (disable when nested inside another layout). */
  showChrome?: boolean
  /** Trigger the intro gust once active becomes true. */
  active?: boolean
  /** Use transparent background so parent background shows through. */
  transparent?: boolean
  className?: string
  style?: CSSProperties
}

// #region spin
export const SPIN = {
  kick: 720,
  cap: 1500,
  push: 0.22,
  inertia: [1, 1.24],
  tau: [0.82, 1.02],
  handoff: 0.72,
  minShare: 0.36,
  stagger: 0.12,
}

export interface Spinner {
  a: number
  w: number
  mode: "rest" | "free" | "coast"
  plan: number
  pulses: { t0: number; dw: number }[]
  target: number
  x0: number
  v0: number
  lam: number
  ct: number
}

export function makeSpinner(): Spinner {
  return { a: 0, w: 0, mode: "rest", plan: 0, pulses: [], target: 0, x0: 0, v0: 0, lam: 0, ct: 0 }
}

export function gust(s: Spinner, i: number, now: number, strength: number, dir: number, delay: number) {
  s.pulses.push({ t0: now + delay, dw: (dir * SPIN.kick * strength) / SPIN.inertia[i] })
  if (s.mode === "rest") s.mode = "free"
}

export function coastTarget(a: number, w: number, tau: number) {
  const dir = w >= 0 ? 1 : -1
  const E = a + w * tau
  const t = dir > 0 ? Math.floor(E / 360) * 360 : Math.ceil(E / 360) * 360
  const share = ((t - a) * dir) / Math.max(1e-6, Math.abs(w) * tau)
  return share >= SPIN.minShare ? { target: t, plan: 1 } : { target: t + dir * 360, plan: 2 }
}

export function coastRate(d: number, w: number, tau: number) {
  const v = Math.max(Math.abs(w), 1)
  const r = d / (v * tau)
  const k = r <= 1 ? 1 + Math.sqrt(1 - r) : 1
  return (k * v) / d
}

export function stepSpinner(s: Spinner, i: number, now: number, dt: number) {
  if (s.mode === "rest") return
  const n = Math.max(1, Math.ceil(dt * 960 - 1e-9))
  const h = dt / n
  const D = SPIN.push
  for (let k = 0; k < n; k++) {
    const t = now - dt + (k + 1) * h
    let alpha = 0
    let busy = false
    for (const p of s.pulses) {
      const u = t - p.t0
      if (u < 0) busy = true
      else if (u <= D) {
        alpha += ((p.dw * Math.PI) / (2 * D)) * Math.sin((Math.PI * u) / D)
        busy = true
      }
    }
    s.pulses = s.pulses.filter((p) => t - p.t0 <= D)
    if (busy) {
      if (s.mode === "coast") s.mode = "free"
      s.plan = 0
    }
    if (s.mode === "free") {
      const tau = SPIN.tau[i]
      s.w += alpha * h
      if (Math.abs(s.w) > SPIN.cap) s.w = Math.sign(s.w) * SPIN.cap
      if (!busy) s.w *= Math.exp(-h / tau)
      s.a += s.w * h
      if (!busy) {
        if (s.plan === 0) {
          const c = coastTarget(s.a, s.w, tau)
          s.target = c.target
          s.plan = c.plan
        }
        const share = ((s.target - s.a) * Math.sign(s.w)) / Math.max(1e-6, Math.abs(s.w) * tau)
        if (s.plan === 2 || share <= SPIN.handoff) {
          s.x0 = s.a - s.target
          s.v0 = s.w
          s.lam = coastRate(Math.abs(s.x0), s.w, tau)
          s.ct = 0
          s.mode = "coast"
        }
      }
    } else if (s.mode === "coast") {
      s.ct += h
      const L = s.lam
      const e = Math.exp(-L * s.ct)
      const x = (s.x0 + (s.v0 + L * s.x0) * s.ct) * e
      const v = (s.v0 - L * (s.v0 + L * s.x0) * s.ct) * e
      s.a = s.target + x
      s.w = v
      if (Math.abs(x) < 0.25 && Math.abs(v) < 2) {
        s.a = 0
        s.w = 0
        s.mode = "rest"
        s.plan = 0
        return
      }
    }
  }
}

export function strengthFor(dx: number, halfWidth: number) {
  return 0.62 + 0.78 * Math.min(1, Math.abs(dx) / Math.max(1, halfWidth))
}
// #endregion

const POSE = [
  { yaw: -37, tilt: -7, y: -0.142, x: 0.03 },
  { yaw: 19, tilt: 4, y: 0.116, x: -0.02 },
]

const FONT_HREF = "https://fonts.googleapis.com/css2?family=Orbitron:wght@700&family=Exo+2:wght@700&display=swap"

function rng(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

const WRAP = (() => {
  const r = rng(7)
  const wedges: string[] = []
  const foci = [
    [170, 40],
    [520, 210],
    [820, 60],
  ]
  for (let i = 0; i < 26; i++) {
    const f = foci[i % 3]
    const ang = r() * Math.PI * 2
    const len = 160 + r() * 340
    const spread = 0.03 + r() * 0.06
    const x1 = f[0] + Math.cos(ang) * len
    const y1 = f[1] + Math.sin(ang) * len
    const x2 = f[0] + Math.cos(ang + spread) * len
    const y2 = f[1] + Math.sin(ang + spread) * len
    wedges.push("M" + f[0] + " " + f[1] + "L" + x1.toFixed(1) + " " + y1.toFixed(1) + "L" + x2.toFixed(1) + " " + y2.toFixed(1) + "Z")
  }
  const creases: string[] = []
  for (let i = 0; i < 30; i++) {
    const x = r() * 1000
    const y = r() * 255
    const ang = r() * Math.PI * 2
    const len = 30 + r() * 120
    const bend = (r() - 0.5) * 30
    const mx = x + Math.cos(ang) * len * 0.5 + Math.cos(ang + 1.57) * bend
    const my = y + Math.sin(ang) * len * 0.5 + Math.sin(ang + 1.57) * bend
    creases.push(
      "M" + x.toFixed(1) + " " + y.toFixed(1) + "Q" + mx.toFixed(1) + " " + my.toFixed(1) + " " +
        (x + Math.cos(ang) * len).toFixed(1) + " " + (y + Math.sin(ang) * len).toFixed(1),
    )
  }
  return { wedges, creases }
})()

const FACETS = (() => {
  const r = rng(23)
  const cols = 9
  const rows = 4
  const pts: number[][] = []
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const edgeX = i === 0 || i === cols - 1
      const edgeY = j === 0 || j === rows - 1
      pts.push([
        (i / (cols - 1)) * 1000 + (edgeX ? 0 : (r() - 0.5) * 90),
        (j / (rows - 1)) * 255 + (edgeY ? 0 : (r() - 0.5) * 60),
      ])
    }
  const tris: { d: string; f: string }[] = []
  for (let j = 0; j < rows - 1; j++)
    for (let i = 0; i < cols - 1; i++) {
      const a = pts[j * cols + i]
      const b = pts[j * cols + i + 1]
      const c = pts[(j + 1) * cols + i]
      const d = pts[(j + 1) * cols + i + 1]
      const flip = r() > 0.5
      const t1 = flip ? [a, b, d] : [a, b, c]
      const t2 = flip ? [a, d, c] : [b, d, c]
      for (const t of [t1, t2]) {
        const v = r()
        const f =
          v > 0.55
            ? "rgba(250,246,240," + (0.04 + (v - 0.55) * 0.24).toFixed(3) + ")"
            : "rgba(44,33,27," + (0.04 + v * 0.18).toFixed(3) + ")"
        tris.push({ d: "M" + t.map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join("L") + "Z", f })
      }
    }
  return tris
})()

const GRAIN =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='1.15' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 0.17  0 0 0 0 0.13  0 0 0 0 0.11  0 0 0 0.35 0'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>\")"

const CSS =
  ".gs-root{position:relative;box-sizing:border-box;width:100%;overflow:hidden;container-type:size;background:#EFE6D8;color:#2C211B;" +
  "font-family:ui-sans-serif,system-ui,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;-webkit-tap-highlight-color:transparent;cursor:pointer;user-select:none;-webkit-user-select:none;touch-action:manipulation}" +
  ".gs-root *,.gs-root *::before,.gs-root *::after{box-sizing:border-box}" +
  ".gs-stage{position:absolute;inset:0;--W:min(84cqw,110cqh);--H:calc(var(--W) * .255);--T:calc(var(--W) * .011);--P:calc(var(--W) * .058);" +
  "perspective:calc(var(--W) * 2.8);perspective-origin:50% 46%}" +
  ".gs-scene{position:absolute;left:50%;top:49.5%;width:0;height:0;transform-style:preserve-3d;transform:rotateX(-5deg)}" +
  ".gs-pole{position:absolute;left:calc(var(--P) * -.5);top:calc(var(--W) * -.345);width:var(--P);height:calc(var(--W) * .68);" +
  "background:linear-gradient(90deg,#9A8772 0%,#D3C4B0 20%,#F4ECE0 40%,#DFD2BF 58%,#B5A18B 82%,#8B7763 100%);" +
  "-webkit-mask-image:linear-gradient(180deg,#000 86%,transparent 100%);mask-image:linear-gradient(180deg,#000 86%,transparent 100%)}" +
  ".gs-cap{position:absolute;left:50%;top:calc(var(--W) * -.373);width:calc(var(--P) * 1.62);height:calc(var(--W) * .05);transform:translateX(-50%);display:block;overflow:visible}" +
  ".gs-sign{position:absolute;left:calc(var(--W) * -.5);top:calc(var(--H) * -.5);width:var(--W);height:var(--H);transform-style:preserve-3d;opacity:0;" +
  "transition:opacity .7s cubic-bezier(.2,.7,.2,1)}" +
  ".gs-root.is-in .gs-sign{opacity:1}" +
  ".gs-root.is-in .gs-s2{transition-delay:.12s}" +
  ".gs-face,.gs-slice{position:absolute;inset:0;border-radius:calc(var(--W) * .022)}" +
  ".gs-slice{transform:translateZ(var(--z))}" +
  ".gs-face{overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;isolation:isolate}" +
  ".gs-front{transform:translateZ(calc(var(--T) * .5))}" +
  ".gs-back{transform:rotateY(180deg) translateZ(calc(var(--T) * .5))}" +
  ".gs-s1 .gs-face{background:linear-gradient(170deg,#FAF5EE 0%,#EFE5D6 54%,#DFCEB8 100%);box-shadow:inset 0 0 0 calc(var(--W) * .0025) rgba(255,252,247,.82),inset 0 calc(var(--W) * -.01) calc(var(--W) * .02) rgba(30,24,21,.18)}" +
  ".gs-s1 .gs-slice{background:#C8B39B}" +
  ".gs-s2 .gs-face{background:linear-gradient(168deg,#351E22 0%,#241216 54%,#16090C 100%);box-shadow:inset 0 0 0 calc(var(--W) * .0025) rgba(250,245,238,.28),inset 0 calc(var(--W) * -.01) calc(var(--W) * .02) rgba(10,3,5,.48)}" +
  ".gs-s2 .gs-slice{background:#120709}" +
  ".gs-tex{position:absolute;inset:0;width:100%;height:100%;display:block;max-width:none;pointer-events:none}" +
  ".gs-shade{position:absolute;inset:0;pointer-events:none;z-index:6;" +
  "background:linear-gradient(105deg,rgba(255,252,247,0) calc(var(--gl,0%) + 20%),rgba(255,252,247,.28) calc(var(--gl,0%) + 34%),rgba(255,252,247,0) calc(var(--gl,0%) + 50%))," +
  "rgba(44,33,27,var(--dk,0))}" +
  ".gs-h1{margin:0;font-weight:inherit;position:absolute;left:7.6%;top:26%;z-index:3;line-height:1}" +
  ".gs-owner{display:block;font-family:'Exo 2',ui-sans-serif,system-ui,sans-serif;font-weight:700;font-size:calc(var(--W) * .028);letter-spacing:.08em;text-transform:uppercase;color:#5A4335;margin:0 0 calc(var(--W) * .008) calc(var(--W) * .004)}" +
  ".gs-word{display:block;font-family:Orbitron,'Exo 2',ui-sans-serif,system-ui,sans-serif;font-weight:700;font-size:calc(var(--W) * .115);letter-spacing:.02em;white-space:nowrap;line-height:.92;padding-bottom:.06em;" +
  "background:linear-gradient(100deg,transparent 0 31%,rgba(250,246,240,.5) 33% 36%,transparent 38% 61%,rgba(250,246,240,.42) 62.5% 64%,transparent 66%)," +
  "linear-gradient(180deg,#2C211B 0%,#3E2E24 58%,rgba(74,55,43,.78) 85%,rgba(90,67,53,.45) 100%);-webkit-background-clip:text;background-clip:text;color:transparent;-webkit-text-fill-color:transparent}" +
  ".gs-wrap{z-index:4;mix-blend-mode:screen}" +
  ".gs-sub{margin:0;position:absolute;left:18%;top:27%;z-index:3;color:#FAF6F0;font-family:'Exo 2',ui-sans-serif,system-ui,sans-serif;font-weight:700;line-height:1}" +
  ".gs-back .gs-sub{left:auto;right:18%;text-align:right}" +
  ".gs-big{display:block;font-size:calc(var(--W) * .086);letter-spacing:.03em;white-space:nowrap;font-family:Orbitron,'Exo 2',ui-sans-serif,system-ui,sans-serif}" +
  ".gs-small{display:block;font-size:calc(var(--W) * .024);letter-spacing:.1em;margin-top:calc(var(--W) * .014);opacity:.85;white-space:nowrap;color:#E7D9C6}" +
  ".gs-arrow{position:absolute;right:2.6%;top:17%;height:66%;width:auto;z-index:3;display:block;max-width:none}" +
  ".gs-back .gs-arrow{right:auto;left:2.6%;transform:scaleX(-1)}" +
  ".gs-stk{position:absolute;z-index:5;display:block;max-width:none;overflow:visible}" +
  ".gs-bracket{position:absolute;left:50%;width:calc(var(--W) * .17);height:calc(var(--W) * .017);margin-left:calc(var(--W) * -.085 - var(--x,0px));border-radius:calc(var(--W) * .004);" +
  "background:linear-gradient(180deg,#F5EFE6 0%,#D8C8B4 45%,#AC9880 100%);box-shadow:0 calc(var(--W) * .003) calc(var(--W) * .004) rgba(44,33,27,.25)}" +
  ".gs-bracket.t{top:calc(var(--W) * -.006)}" +
  ".gs-bracket.b{bottom:calc(var(--W) * -.006)}" +
  ".gs-bracket.f{transform:translateZ(calc(var(--T) * .5 + 1px));backface-visibility:hidden;-webkit-backface-visibility:hidden}" +
  ".gs-bracket.k{transform:rotateY(180deg) translateZ(calc(var(--T) * .5 + 1px));backface-visibility:hidden;-webkit-backface-visibility:hidden}" +
  ".gs-chrome{position:absolute;inset:0;display:grid;grid-template-columns:1fr auto 1fr;grid-template-rows:auto 1fr auto;" +
  "grid-template-areas:'topic gust .' '. . .' 'credit handle cta';padding:var(--pad);--pad:clamp(16px,2.3cqw,30px);pointer-events:none;z-index:10}" +
  ".gs-lab{font-size:clamp(12px,1.15cqw,17px);line-height:1.22;font-weight:500;letter-spacing:.01em;text-transform:uppercase;color:#2C211B;opacity:0;translate:0 8px;" +
  "transition:opacity .6s cubic-bezier(.2,.7,.2,1),translate .6s cubic-bezier(.2,.7,.2,1);transition-delay:var(--d,0s)}" +
  ".gs-root.is-in .gs-lab{opacity:1;translate:0 0}" +
  ".gs-topic{grid-area:topic;justify-self:start;align-self:start}" +
  ".gs-credit{grid-area:credit;justify-self:start;align-self:end}" +
  ".gs-handle{grid-area:handle;justify-self:center;align-self:end;text-align:center;text-transform:none}" +
  ".gs-cta{grid-area:cta;justify-self:end;align-self:end;pointer-events:auto;text-decoration:none;text-transform:none;white-space:nowrap;" +
  "background:linear-gradient(currentColor,currentColor) 0 100%/0 1px no-repeat;transition:opacity .6s cubic-bezier(.2,.7,.2,1),translate .6s cubic-bezier(.2,.7,.2,1),background-size .35s cubic-bezier(.2,.7,.2,1)}" +
  ".gs-cta:hover{background-size:100% 1px}" +
  ".gs-cta:focus-visible,.gs-gust:focus-visible{outline:2px solid #2C211B;outline-offset:3px}" +
  ".gs-gust{grid-area:gust;justify-self:center;align-self:start;pointer-events:auto;font:inherit;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:.04em;" +
  "color:#EFE6D8;background:#2C211B;border:0;border-radius:999px;padding:7px 12px;cursor:pointer;opacity:0;clip-path:inset(50%);white-space:nowrap}" +
  ".gs-gust:focus-visible{opacity:1;clip-path:none}" +
  "@container (max-height: 520px) and (min-width: 560px){.gs-stage{--W:min(84cqw,102cqh)}.gs-lab{font-size:12px}.gs-chrome{grid-template-areas:'. gust topic' '. . .' 'cta handle .'}.gs-topic{justify-self:end}.gs-cta{justify-self:start}.gs-credit{display:none}}" +
  "@container (max-width: 600px){.gs-stage{--W:min(86cqw,60cqh)}.gs-chrome{grid-template-columns:1fr 1fr;grid-template-areas:'topic gust' '. .' 'credit cta'}.gs-gust{justify-self:end}.gs-handle{display:none}.gs-lab{font-size:12px}}" +
  "@media (prefers-reduced-motion: reduce){.gs-sign,.gs-lab{transition:none!important}.gs-lab{translate:0 0}}"

const SLICES = [-0.36, -0.12, 0.12, 0.36]

function Wrap() {
  return (
    <svg className="gs-tex gs-wrap" viewBox="0 0 1000 255" preserveAspectRatio="none" aria-hidden="true">
      {WRAP.wedges.map((d, i) => (
        <path key={i} d={d} fill={"rgba(255,252,247," + (0.06 + (i % 5) * 0.03).toFixed(3) + ")"} />
      ))}
      {WRAP.creases.map((d, i) => (
        <path key={"c" + i} d={d} fill="none" stroke={"rgba(255,252,247," + (0.2 + (i % 4) * 0.08).toFixed(2) + ")"} strokeWidth={0.8 + (i % 3) * 0.6} strokeLinecap="round" />
      ))}
    </svg>
  )
}

function Facets() {
  return (
    <svg className="gs-tex" viewBox="0 0 1000 255" preserveAspectRatio="none" aria-hidden="true" style={{ zIndex: 1 }}>
      {FACETS.map((t, i) => (
        <path key={i} d={t.d} fill={t.f} />
      ))}
    </svg>
  )
}

function Seal({ id, style, rot }: { id: string; style: CSSProperties; rot: number }) {
  return (
    <svg className="gs-stk" viewBox="0 0 120 120" style={style} aria-hidden="true">
      <defs>
        <path id={id} d="M60 60 m-41 0 a41 41 0 1 1 82 0 a41 41 0 1 1 -82 0" />
        <linearGradient id={id + "g"} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#EFE6D8" />
          <stop offset="1" stopColor="#C7B299" />
        </linearGradient>
        <linearGradient id={id + "p"} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FAF6F0" />
          <stop offset=".6" stopColor="#DFD2BF" />
          <stop offset="1" stopColor="#A6907A" />
        </linearGradient>
        <clipPath id={id + "c"}>
          <path d="M60 4 A56 56 0 1 0 116 60 L96 60 L84 22 Z" />
        </clipPath>
      </defs>
      <g transform={"rotate(" + rot + " 60 60)"}>
        <circle cx="60" cy="60" r="56" fill={"url(#" + id + "g)"} clipPath={"url(#" + id + "c)"} />
        <g clipPath={"url(#" + id + "c)"}>
          <circle cx="60" cy="60" r="52" fill="none" stroke="#4A372B" strokeWidth="1.5" />
          <text fontFamily="'Exo 2',ui-sans-serif,sans-serif" fontWeight="700" fontSize="11.2" letterSpacing="1.6" fill="#4A372B">
            <textPath href={"#" + id}>FINALDRFT · DIGITAL · STUDIO ·</textPath>
          </text>
          <path d="M42 40h36l10 10v24l-10 10H42L32 74V50z" fill="none" stroke="#4A372B" strokeWidth="4.5" strokeLinejoin="miter" />
          <path d="M51 48h18v5H57v5h10v5H57v13h-6z" fill="#4A372B" />
        </g>
        <path d="M116 60 L96 60 L84 22 Q104 30 116 60Z" fill={"url(#" + id + "p)"} />
        <path d="M96 60 L84 22" stroke="rgba(44,33,27,.28)" strokeWidth="1.2" />
      </g>
    </svg>
  )
}

function Badge({ style }: { style: CSSProperties }) {
  return (
    <svg className="gs-stk" viewBox="0 0 160 78" style={style} aria-hidden="true">
      <defs>
        <linearGradient id="gs-bdg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#A81E37" />
          <stop offset="1" stopColor="#6E0E1F" />
        </linearGradient>
      </defs>
      <path d="M12 4h136a10 10 0 0 1 10 10v50a10 10 0 0 1-10 10H26L4 56V14A10 10 0 0 1 12 4z" fill="url(#gs-bdg)" />
      <g transform="skewX(-12) translate(22 0)" fill="#FAF6F0" fontFamily="Orbitron,'Exo 2',sans-serif" fontWeight="700">
        <text x="14" y="34" fontSize="20" letterSpacing="1">STUDIO</text>
        <text x="26" y="62" fontSize="20" letterSpacing="1">EDITION</text>
      </g>
      <path d="M4 56 L26 78 L24 58Z" fill="#EFE6D8" />
      <path d="M4 56 L24 58" stroke="rgba(44,33,27,.3)" strokeWidth="1" />
    </svg>
  )
}

function Doodle({ style }: { style: CSSProperties }) {
  return (
    <svg className="gs-stk" viewBox="0 0 120 150" style={style} aria-hidden="true">
      <defs>
        <linearGradient id="gs-dg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FAF6F0" />
          <stop offset="1" stopColor="#DFD2BF" />
        </linearGradient>
      </defs>
      <path d="M10 4h100a8 8 0 0 1 8 8v126a8 8 0 0 1-8 8H10a8 8 0 0 1-8-8V12a8 8 0 0 1 8-8z" fill="url(#gs-dg)" />
      <g fill="none" stroke="#3F2E24" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M64 58c-8-1-14 6-12 13 2 8 13 10 19 4 7-7 4-19-5-24-11-6-25 0-28 12-4 14 7 27 21 28 16 1 28-11 27-26" />
        <path d="M86 70 L98 104 L91 99 L86 112 L80 110 L85 97 L76 98Z" fill="#FAF6F0" />
        <path d="M24 30l4 6M30 24l0 8M20 40l7 1" />
      </g>
      <text x="60" y="134" textAnchor="middle" fontFamily="Orbitron,'Exo 2',sans-serif" fontWeight="700" fontSize="13" letterSpacing="1.4" fill="#3F2E24">
        FINALDRFT
      </text>
    </svg>
  )
}

function Arrow() {
  return (
    <svg className="gs-arrow" viewBox="0 0 80 100" aria-hidden="true">
      <defs>
        <linearGradient id="gs-ag" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FAF6F0" />
          <stop offset="1" stopColor="#DFD2BF" />
        </linearGradient>
      </defs>
      <path d="M2 30h40V4l36 46-36 46V70H2z" fill="url(#gs-ag)" />
    </svg>
  )
}

export default function GustSignpostHero({
  owner = "",
  word = "WE ARE",
  line = "FINALDRFT",
  subline = "DIGITAL AGENCY · DESIGN · MOTION",
  email = "media.finaldrft@gmail.com",
  cta,
  topic = "FINALDRFT",
  height = "100svh",
  showChrome = true,
  active = true,
  transparent = false,
  className,
  style,
}: GustSignpostHeroProps) {
  const rootRef = useRef(null as HTMLElement | null)
  const signRefs = useRef([null, null] as (HTMLDivElement | null)[])
  const spins = useRef([makeSpinner(), makeSpinner()])
  const raf = useRef(0)
  const last = useRef(0)
  const sim = useRef(0)
  const reduced = useRef(false)
  const [inView, setIn] = useState(false)

  const paint = (i: number) => {
    const el = signRefs.current[i]
    if (!el) return
    const p = POSE[i]
    const yaw = p.yaw + spins.current[i].a
    el.style.transform =
      "translate3d(0, calc(var(--W) * " + p.y + "), 0) rotateY(" + yaw.toFixed(3) + "deg) translate3d(calc(var(--W) * " + p.x + "), 0, calc(var(--P) * .62)) rotateZ(" + p.tilt + "deg)"
    const r = (yaw * Math.PI) / 180
    const lit = Math.cos(r + 0.42)
    const back = Math.cos(r + Math.PI + 0.42)
    el.style.setProperty("--dkf", Math.max(0, 0.42 * (1 - lit) - 0.06).toFixed(3))
    el.style.setProperty("--dkb", Math.max(0, 0.42 * (1 - back) - 0.06).toFixed(3))
    el.style.setProperty("--gl", (Math.sin(r) * 140 - 30).toFixed(1) + "%")
  }

  const loop = (t: number) => {
    const wall = performance.now() / 1000
    const dt = Math.min(0.05, Math.max(0, wall - last.current))
    last.current = wall
    sim.current += dt
    const now = sim.current
    let moving = false
    spins.current.forEach((s, i) => {
      stepSpinner(s, i, now, dt)
      paint(i)
      if (s.mode !== "rest") moving = true
    })
    raf.current = moving ? requestAnimationFrame(loop) : 0
    void t
  }

  const kick = (clientX: number | null, clientY: number | null) => {
    if (reduced.current) return
    const root = rootRef.current
    if (!root) return
    const R = root.getBoundingClientRect()
    const cx = R.left + R.width / 2
    const W = Math.min(R.width * (R.width <= 600 ? 0.86 : 0.84), R.height * (R.width <= 600 ? 0.6 : R.height <= 520 ? 1.02 : 1.1))
    const x = clientX == null ? cx + W * 0.4 : clientX
    const y = clientY == null ? R.top + R.height * 0.3 : clientY
    const dir = x >= cx ? 1 : -1
    const str = strengthFor(x - cx, W / 2)
    const now = sim.current
    const midY = R.top + R.height * 0.495
    const d0 = Math.abs(y - (midY + W * POSE[0].y))
    const d1 = Math.abs(y - (midY + W * POSE[1].y))
    const first = d0 <= d1 ? 0 : 1
    spins.current.forEach((s, i) => gust(s, i, now, str, dir, i === first ? 0 : SPIN.stagger))
    if (!raf.current) {
      last.current = performance.now() / 1000
      raf.current = requestAnimationFrame(loop)
    }
  }

  const onDown = (e: RPointerEvent<HTMLElement>) => {
    if ((e.target as HTMLElement).closest("a,button")) return
    if (e.button !== 0) return
    kick(e.clientX, e.clientY)
  }

  useEffect(() => {
    reduced.current = matchMedia("(prefers-reduced-motion: reduce)").matches
    paint(0)
    paint(1)
    if (!active) return
    let alive = true
    let t1 = 0
    const start = () => {
      if (!alive) return
      setIn(true)
      if (!reduced.current) {
        t1 = window.setTimeout(() => {
          const now = sim.current
          spins.current.forEach((s, i) => gust(s, i, now, 0.95, 1, i * SPIN.stagger))
          if (!raf.current) {
            last.current = performance.now() / 1000
            raf.current = requestAnimationFrame(loop)
          }
        }, 220)
      }
    }
    const f = document.fonts
    const wait = f
      ? Promise.race([
          Promise.all([f.load("700 40px Orbitron"), f.load("700 20px 'Exo 2'")]),
          new Promise((r) => setTimeout(r, 1500)),
        ])
      : Promise.resolve()
    wait.then(start, start)
    return () => {
      alive = false
      clearTimeout(t1)
      cancelAnimationFrame(raf.current)
      raf.current = 0
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active])

  const faceShade = (back: boolean) => (
    <span className="gs-shade" style={{ "--dk": back ? "var(--dkb)" : "var(--dkf)" } as CSSProperties} />
  )

  const brackets = (
    <>
      <span className="gs-bracket t f" />
      <span className="gs-bracket b f" />
      <span className="gs-bracket t k" />
      <span className="gs-bracket b k" />
    </>
  )

  const sub = (
    <>
      <span className="gs-big">{line}</span>
      {subline && <span className="gs-small">{subline}</span>}
    </>
  )

  return (
    <section
      ref={rootRef}
      className={"gs-root" + (inView ? " is-in" : "") + (className ? " " + className : "")}
      style={{
        height,
        background: transparent ? "transparent" : "#3B0510",
        color: "#FAF5EE",
        ...style,
      }}
      onPointerDown={onDown}
      aria-label={`${word} ${line}`}
    >
      <link rel="stylesheet" href={FONT_HREF} />
      <style>{CSS}</style>
      <div className="gs-stage" aria-hidden="false">
        <div className="gs-scene">
          <div className="gs-pole" />
          <svg className="gs-cap" viewBox="0 0 60 30" preserveAspectRatio="none" aria-hidden="true">
            <defs>
              <linearGradient id="gs-cg" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0" stopColor="#8B7763" />
                <stop offset=".35" stopColor="#F5EFE6" />
                <stop offset=".6" stopColor="#D6C6B2" />
                <stop offset="1" stopColor="#8B7763" />
              </linearGradient>
            </defs>
            <path d="M6 8 L18 2 H42 L54 8 V24 L42 30 H18 L6 24Z" fill="url(#gs-cg)" />
            <path d="M18 2 V30 M42 2 V30" stroke="rgba(44,33,27,.22)" strokeWidth="1" />
            <path d="M6 8 L18 2 H42 L54 8 L42 12 H18Z" fill="rgba(255,252,247,.55)" />
          </svg>

          {/* upper board */}
          <div
            className="gs-sign gs-s1"
            ref={(el) => {
              signRefs.current[0] = el
            }}
            style={{ "--x": "calc(var(--W) * " + POSE[0].x + ")" } as CSSProperties}
          >
            {SLICES.map((z) => (
              <span key={z} className="gs-slice" style={{ "--z": "calc(var(--T) * " + z + ")" } as CSSProperties} />
            ))}
            <div className="gs-face gs-back" aria-hidden="true" style={{ backgroundImage: GRAIN }}>
              <p className="gs-h1" style={{ margin: 0 }}>
                {owner && <span className="gs-owner">{owner}</span>}
                <span className="gs-word">{word}</span>
              </p>
              <Wrap />
              {faceShade(true)}
            </div>
            <div className="gs-face gs-front" style={{ backgroundImage: GRAIN }}>
              <h1 className="gs-h1">
                {owner && <span className="gs-owner">{owner}</span>}
                <span className="gs-word">{word}</span>
              </h1>
              <Badge style={{ right: "1.8%", top: "5%", width: "14.5%", transform: "rotate(-7deg)" }} />
              <Seal id="gs-seal1" style={{ right: "3.4%", top: "38%", width: "11.5%" }} rot={-14} />
              <Wrap />
              {faceShade(false)}
            </div>
            {brackets}
          </div>

          {/* lower board */}
          <div
            className="gs-sign gs-s2"
            ref={(el) => {
              signRefs.current[1] = el
            }}
            style={{ "--x": "calc(var(--W) * " + POSE[1].x + ")" } as CSSProperties}
          >
            {SLICES.map((z) => (
              <span key={z} className="gs-slice" style={{ "--z": "calc(var(--T) * " + z + ")" } as CSSProperties} />
            ))}
            <div className="gs-face gs-back" aria-hidden="true">
              <Facets />
              <p className="gs-sub">{sub}</p>
              <Arrow />
              {faceShade(true)}
            </div>
            <div className="gs-face gs-front">
              <Facets />
              <Doodle style={{ left: "2.2%", top: "9%", width: "13.5%" }} />
              <p className="gs-sub">{sub}</p>
              <Arrow />
              <Seal id="gs-seal2" style={{ right: "10.8%", top: "52%", width: "9.8%" }} rot={22} />
              {faceShade(false)}
            </div>
            {brackets}
          </div>
        </div>
      </div>

      {showChrome && (
        <div className="gs-chrome">
          <span className="gs-lab gs-topic" style={{ "--d": ".5s" } as CSSProperties}>
            {topic}
          </span>
          <button type="button" className="gs-gust" onClick={() => kick(null, null)}>
            Send a gust
          </button>
          <span className="gs-lab gs-credit" style={{ "--d": ".7s" } as CSSProperties}>
            FINALDRFT
            <br />
            Editorial Studio
          </span>
          <span className="gs-lab gs-handle" style={{ "--d": ".82s" } as CSSProperties}>
            @finaldrft.media
          </span>
          <a className="gs-lab gs-cta" href={"mailto:" + email} style={{ "--d": ".94s" } as CSSProperties}>
            {cta ?? email}
          </a>
        </div>
      )}
    </section>
  )
}
