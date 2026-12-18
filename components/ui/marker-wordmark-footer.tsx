"use client"

import { useEffect, useRef, useState, type CSSProperties } from "react"

/**
 * MarkerWordmarkFooter — Adapted for FINALDRFT Studio
 *
 * A Deep Velvet Cherry footer built around a hand-lettered, marker-weight
 * two-line SVG wordmark ("final / drft") whose strokes draw in with stagger
 * and react to the pointer via damped springs (hover lean, press kick, drag & throw).
 * Preserves all FINALDRFT links, disciplines, quote, live IST clock, copyable email,
 * and copyright credits in Warm Satin Beige (#FAF5EE) on Deep Velvet Cherry (#220208).
 */

export interface MarkerLink {
  label: string
  href: string
}

export interface MarkerColumn {
  title: string
  links: MarkerLink[]
}

export interface MarkerWordmarkFooterProps {
  /** Three link columns; the fourth column (contact) is built from the props below. */
  columns?: MarkerColumn[]
  /** Address that the contact column copies to the clipboard. */
  email?: string
  /** Optional editorial tagline shown in the footer strip. */
  quote?: string
  /** IANA zone for the live clock and the short label shown after the time. */
  timeZone?: string
  zoneLabel?: string
  /** Availability line. Pass an empty string to hide it. */
  availability?: string
  owner?: string
  year?: number
  /** Footer height, a definite length. */
  height?: string
  className?: string
  style?: CSSProperties
}

// #region lettering
export interface Glyph {
  d: string
  w: number
  asc: boolean
}

/** Marker lettering, baseline y = 0, x-height 112, ascender 196. Stroke width is applied in the SVG. */
export const GLYPHS: Record<string, Glyph> = {
  f: { d: "M42 0 L44 -148 C44 -184 60 -196 82 -190 M12 -112 L74 -114", w: 88, asc: true },
  i: { d: "M24 -112 L20 0 M26 -166 L26 -164", w: 46, asc: true },
  n: { d: "M12 -112 L5 0 M10 -66 C20 -104 44 -114 64 -114 C88 -114 98 -94 96 -58 L93 0", w: 104, asc: false },
  l: { d: "M26 -196 L20 -18 C19 -2 25 2 38 -2", w: 54, asc: true },
  t: { d: "M36 -184 L32 -18 C32 -2 44 4 68 -4 M8 -112 L68 -116", w: 78, asc: true },
  k: { d: "M12 -196 L4 0 M90 -112 L12 -46 M40 -72 L96 0", w: 100, asc: true },
  e: {
    d: "M12 -58 L96 -68 C96 -104 74 -116 52 -116 C26 -116 8 -92 8 -58 C8 -24 28 0 56 0 C78 0 92 -12 100 -28",
    w: 108,
    asc: false,
  },
  d: {
    d: "M96 -60 C96 -98 76 -112 54 -112 C26 -112 8 -90 8 -56 C8 -22 26 0 54 0 C78 0 94 -16 96 -60 M100 -196 L94 0",
    w: 108,
    asc: true,
  },
  h: { d: "M12 -196 L5 0 M10 -66 C20 -104 44 -114 64 -114 C88 -114 98 -94 96 -58 L93 0", w: 104, asc: true },
  a: {
    d: "M96 -60 C96 -98 76 -112 54 -112 C26 -112 8 -90 8 -56 C8 -22 26 0 54 0 C78 0 94 -16 96 -60 M100 -112 L94 0",
    w: 108,
    asc: false,
  },
  r: { d: "M10 -112 L5 0 M10 -62 C18 -98 40 -114 72 -106", w: 78, asc: false },
  s: { d: "M90 -98 C72 -120 26 -122 24 -86 C22 -56 88 -62 86 -28 C84 2 32 6 8 -16", w: 98, asc: false },
  w: { d: "M6 -112 L26 0 L54 -82 L82 0 L102 -112", w: 108, asc: false },
}

/** Per-letter hand: rotation (deg), vertical shift and extra advance, cycled over the whole word. */
export const HAND: { r: number; dy: number; adv: number }[] = [
  { r: -10, dy: 8, adv: -8 },
  { r: 7, dy: -10, adv: -12 },
  { r: -6, dy: 12, adv: -6 },
  { r: 9, dy: -6, adv: -14 },
  { r: -8, dy: 10, adv: -8 },
  { r: 12, dy: -12, adv: -10 },
  { r: -7, dy: 6, adv: -8 },
  { r: 8, dy: -8, adv: -14 },
  { r: -11, dy: 11, adv: -6 },
]

export const SX = 1.5
export const STROKE = 30
/** Each letter carries a background-matched outline wider than its ink, so overlapping letters cut clean gaps. */
export const KNOCKOUT = 16

export interface Placed {
  ch: string
  strokes: string[]
  x: number
  y: number
  w: number
  r: number
  cx: number
  cy: number
  i: number
}

export interface Lettering {
  letters: Placed[]
  vb: { x: number; y: number; w: number; h: number }
}

/** Lays lines of letters out. Each line has an indent; ascender lines get extra headroom. */
export function layoutLines(lines: { text: string; indent: number }[]): Lettering {
  const letters: Placed[] = []
  let base = 0
  let n = 0
  let minX = Infinity
  let maxX = -Infinity
  let top = Infinity
  lines.forEach((line, li) => {
    const asc = [...line.text].some((c) => GLYPHS[c] && GLYPHS[c].asc)
    if (li > 0) base += asc ? 208 : 128
    let x = line.indent
    for (const ch of line.text) {
      const g = GLYPHS[ch]
      if (!g) continue
      const h = HAND[n % HAND.length]
      const w = g.w * SX
      const y = base + h.dy
      letters.push({
        ch,
        strokes: g.d.split(/(?=M)/).map((t) => t.trim()),
        x,
        y,
        w,
        r: h.r,
        cx: x + w / 2,
        cy: y - 60,
        i: n,
      })
      minX = Math.min(minX, x)
      maxX = Math.max(maxX, x + w)
      top = Math.min(top, y - (g.asc ? 196 : 116))
      x += w + h.adv
      n++
    }
  })
  const pad = 18
  const vx = minX - pad
  const vy = top - pad
  return { letters, vb: { x: vx, y: vy, w: maxX - minX + pad * 2, h: base + 20 - top + pad * 2 } }
}

export const WIDE = [
  { text: "final", indent: 0 },
  { text: "drft", indent: 118 },
]
export const NARROW = [
  { text: "final", indent: 0 },
  { text: "drft", indent: 68 },
]

/** A damped spring step. Time based, so it feels the same at 60 and 144 Hz. */
export function springStep(s: { p: number; v: number }, target: number, k: number, c: number, dt: number): void {
  const a = k * (target - s.p) - c * s.v
  s.v += a * dt
  s.p += s.v * dt
}
// #endregion

const SPRING_K = 70
const SPRING_C = 2 * Math.sqrt(SPRING_K) * 0.62

const DEFAULT_COLUMNS: MarkerColumn[] = [
  {
    title: "Navigation",
    links: [
      { label: "Home", href: "#" },
      { label: "FAQ", href: "#faq" },
      { label: "What We Do ?", href: "#services" },
      { label: "Projects", href: "#projects" },
      { label: "Workflow", href: "#workflow" },
      { label: "Tariffs", href: "#tariffs" },
      { label: "Schedule Briefing", href: "#briefing" },
    ],
  },
  {
    title: "Disciplines",
    links: [
      { label: "SEO & Search Growth", href: "#tariffs" },
      { label: "Personal Branding", href: "#tariffs" },
      { label: "Editing & Refinement", href: "#tariffs" },
      { label: "Web Development", href: "#tariffs" },
      { label: "Growth Marketing", href: "#tariffs" },
      { label: "Graphic & UI/UX Tokens", href: "#tariffs" },
    ],
  },
  {
    title: "Elsewhere",
    links: [
      { label: "Instagram (@finaldrft.media)", href: "https://instagram.com/finaldrft.media" },
      { label: "LinkedIn", href: "https://www.linkedin.com/company/final-drft/posts/?feedView=all" },
      { label: "GitHub", href: "https://github.com/Immanuel-k/Finaldrft" },
      { label: "Drive Archive", href: "https://drive.google.com/drive/folders/195zoUOT6J302bCxD0C5RWdYtNfzhYlfH" },
    ],
  },
]

// Matched to FINALDRFT Deep Velvet Cherry + Warm Satin Beige palette
const INK = "#FAF5EE"
const BG = "#220208"

const CSS =
  ".mwf-root{position:relative;isolation:isolate;overflow:hidden;box-sizing:border-box;width:100%;display:flex;flex-direction:column;padding:clamp(24px,3.5vw,52px) clamp(20px,3vw,44px);font-family:var(--font-megalona,'Syne','Space Grotesk',ui-sans-serif,system-ui,sans-serif);font-size:11px;line-height:1.45;letter-spacing:.09em;text-transform:uppercase;-webkit-font-smoothing:antialiased;touch-action:pan-y;border-top:1px solid rgba(250,245,238,0.14)}" +
  ".mwf-root *,.mwf-root *::before,.mwf-root *::after{box-sizing:border-box}" +
  ".mwf-root a{color:inherit;text-decoration:none}" +
  ".mwf-root button{font:inherit;letter-spacing:inherit;text-transform:inherit;color:inherit;background:none;border:0;padding:0;margin:0;cursor:pointer}" +
  ".mwf-root ul{list-style:none;margin:0;padding:0}" +
  ".mwf-root p{margin:0}" +
  ".mwf-stage{position:relative;flex:1 1 auto;min-height:220px;display:block}" +
  ".mwf-svg{position:absolute;left:0;top:0;width:100%;height:100%;max-width:none;display:block;overflow:visible;cursor:default}" +
  ".mwf-in,.mwf-in>g{transform-box:fill-box;transform-origin:center}" +
  ".mwf-in{opacity:0;transform:translateY(34px);transition:opacity .35s ease,transform 1.2s cubic-bezier(.2,.7,.1,1);transition-delay:calc(var(--i) * 95ms + 80ms)}" +
  ".mwf-on .mwf-in{opacity:1;transform:none}" +
  ".mwf-dr{stroke-dasharray:1 2;stroke-dashoffset:1.05;transition:stroke-dashoffset .8s cubic-bezier(.6,0,.3,1);transition-delay:calc(var(--i) * 95ms + var(--j) * 170ms + 120ms)}" +
  ".mwf-on .mwf-dr{stroke-dashoffset:0}" +
  ".mwf-l{cursor:grab;touch-action:none}" +
  ".mwf-root[data-drag],.mwf-root[data-drag] .mwf-l{cursor:grabbing}" +
  ".mwf-cols{position:relative;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:28px 24px;padding-top:clamp(22px,2.8vw,38px)}" +
  ".mwf-rise{opacity:0;transform:translateY(14px);transition:opacity .9s cubic-bezier(.2,.7,.1,1),transform .9s cubic-bezier(.2,.7,.1,1);transition-delay:calc(900ms + var(--i) * 90ms)}" +
  ".mwf-on .mwf-rise{opacity:1;transform:none}" +
  ".mwf-h{color:rgba(250,245,238,.52);margin-bottom:10px;font-weight:700}" +
  ".mwf-ul li+li{margin-top:4px}" +
  ".mwf-link{position:relative;display:inline-block;padding:1px 0;color:rgba(250,245,238,.88);transition:transform .45s cubic-bezier(.2,.7,.1,1),color .3s ease}" +
  ".mwf-link::after{content:'';position:absolute;left:0;right:0;bottom:0;height:1px;background:currentColor;transform:scaleX(0);transform-origin:right center;transition:transform .5s cubic-bezier(.2,.7,.1,1)}" +
  ".mwf-link:hover,.mwf-link:focus-visible{transform:translateX(4px);color:#FAF5EE}" +
  ".mwf-link:hover::after,.mwf-link:focus-visible::after{transform:scaleX(1);transform-origin:left center}" +
  ".mwf-root a:focus-visible,.mwf-root button:focus-visible{outline:2px solid #FAF5EE;outline-offset:4px;border-radius:2px}" +
  ".mwf-mail{position:relative;display:inline-grid;text-align:left}" +
  ".mwf-mail>span{grid-area:1/1;transition:opacity .35s ease,transform .45s cubic-bezier(.2,.7,.1,1)}" +
  ".mwf-mail .mwf-done{opacity:0;transform:translateY(6px)}" +
  ".mwf-mail.is-copied .mwf-addr{opacity:0;transform:translateY(-6px)}" +
  ".mwf-mail.is-copied .mwf-done{opacity:1;transform:none;color:#F4C7B8}" +
  ".mwf-mail .mwf-addr{text-transform:none;letter-spacing:.02em;font-size:11.5px}" +
  ".mwf-mailto{display:inline-block;margin-top:6px;font-size:10px;color:rgba(250,245,238,.6)}" +
  ".mwf-time{margin-top:12px;color:rgba(250,245,238,.74);font-variant-numeric:tabular-nums}" +
  ".mwf-avail{margin-top:4px;display:flex;align-items:center;gap:8px;color:rgba(250,245,238,.78)}" +
  ".mwf-dot{position:relative;flex:none;width:6px;height:6px;border-radius:50%;background:#F4C7B8}" +
  ".mwf-dot::after{content:'';position:absolute;inset:-4px;border-radius:50%;border:1px solid #F4C7B8;opacity:0;animation:mwf-ping 2.8s ease-out infinite}" +
  "@keyframes mwf-ping{0%{opacity:.75;transform:scale(.5)}100%{opacity:0;transform:scale(1.65)}}" +
  ".mwf-strip{position:relative;display:flex;flex-wrap:wrap;align-items:center;gap:14px 22px;margin-top:clamp(22px,3vw,40px);padding-top:16px;border-top:1px solid rgba(250,245,238,.16);color:rgba(250,245,238,.65)}" +
  ".mwf-quote{margin-left:auto;font-family:var(--font-calligraphy,'Playfair Display',Georgia,serif);font-style:italic;text-transform:none;letter-spacing:.02em;font-size:15px;color:rgba(250,245,238,.86)}" +
  ".mwf-top{display:inline-flex;align-items:center;gap:8px;color:#FAF5EE}" +
  ".mwf-top svg{width:12px;height:12px;transition:transform .5s cubic-bezier(.2,.7,.1,1)}" +
  ".mwf-top:hover svg,.mwf-top:focus-visible svg{transform:translateY(-3px)}" +
  "@media (max-width:860px){.mwf-cols{grid-template-columns:repeat(3,minmax(0,1fr))}.mwf-contact{grid-column:1/-1}.mwf-quote{margin-left:0;width:100%}}" +
  "@media (max-width:640px){.mwf-cols{grid-template-columns:repeat(2,minmax(0,1fr));gap:24px 16px}.mwf-stage{min-height:220px}}" +
  "@media (prefers-reduced-motion: reduce){.mwf-in,.mwf-rise{opacity:1;transform:none;transition:none}.mwf-dr{stroke-dashoffset:0;transition:none}.mwf-l{cursor:default}.mwf-dot::after{animation:none}.mwf-link,.mwf-link::after,.mwf-top svg{transition:none}}"

function useNarrow(ref: { current: HTMLElement | null }): boolean {
  const [narrow, setNarrow] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const read = () => setNarrow(el.clientWidth < 640)
    read()
    const ro = new ResizeObserver(read)
    ro.observe(el)
    return () => ro.disconnect()
  }, [ref])
  return narrow
}

export function MarkerWordmarkFooter({
  columns = DEFAULT_COLUMNS,
  email = "media.finaldrft@gmail.com",
  quote = "“Each penny is invested, not wasted”",
  timeZone = "Asia/Kolkata",
  zoneLabel = "IST",
  availability = "Open for studio bookings",
  owner = "FINAL DRFT Studio",
  year = 2026,
  height = "clamp(580px, 92svh, 880px)",
  className,
  style,
}: MarkerWordmarkFooterProps) {
  const rootRef = useRef(null as HTMLElement | null)
  const svgRef = useRef(null as SVGSVGElement | null)
  const gRefs = useRef([] as (SVGGElement | null)[])
  const springs = useRef([] as { x: { p: number; v: number }; y: { p: number; v: number }; r: { p: number; v: number } }[])
  const pointer = useRef({ x: 0, y: 0, active: false })
  const raf = useRef(0)
  const last = useRef(0)
  const kick = useRef({ x: 0, y: 0, power: 0, at: 0 })
  const drag = useRef({ i: -1, gx: 0, gy: 0 })
  const [on, setOn] = useState(false)
  const [copied, setCopied] = useState(false)
  const [time, setTime] = useState("")
  const narrow = useNarrow(rootRef)

  const lay = layoutLines(narrow ? NARROW : WIDE)

  // Build in once when the footer scrolls into view
  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    if (typeof IntersectionObserver === "undefined") {
      setOn(true)
      return
    }
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setOn(true)
          io.disconnect()
        }
      },
      { threshold: 0.15 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Live clock
  useEffect(() => {
    const read = () => {
      try {
        setTime(
          new Intl.DateTimeFormat("en-GB", {
            hour: "2-digit",
            minute: "2-digit",
            hour12: false,
            timeZone,
          }).format(new Date()),
        )
      } catch {
        setTime("")
      }
    }
    read()
    const id = window.setInterval(read, 15000)
    return () => window.clearInterval(id)
  }, [timeZone])

  // Letters: damped springs toward the pointer
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)")
    springs.current = lay.letters.map(() => ({ x: { p: 0, v: 0 }, y: { p: 0, v: 0 }, r: { p: 0, v: 0 } }))
    gRefs.current.forEach((g) => g && (g.style.transform = ""))
    const frame = (now: number) => {
      const dt = Math.min(0.033, Math.max(0.001, (now - last.current) / 1000))
      last.current = now
      let busy = false
      const kk = kick.current
      const kickAge = (now - kk.at) / 1000
      lay.letters.forEach((l, i) => {
        const s = springs.current[i]
        const g = gRefs.current[i]
        if (!s || !g) return
        let tx = 0
        let ty = 0
        let tr = 0
        let k = SPRING_K
        let c = SPRING_C
        const dr = drag.current
        if (dr.i === i) {
          tx = Math.max(-320, Math.min(320, pointer.current.x - dr.gx))
          ty = Math.max(-260, Math.min(220, pointer.current.y - dr.gy))
          tr = Math.max(-22, Math.min(22, s.x.v * 0.03))
          k = 210
          c = 2 * Math.sqrt(k) * 0.9
        } else if (pointer.current.active && dr.i < 0) {
          const dx = pointer.current.x - l.cx
          const dy = pointer.current.y - l.cy
          const f = Math.exp(-(dx * dx + dy * dy) / (2 * 230 * 230))
          tr = Math.max(-1, Math.min(1, dx / 260)) * f * 9
          tx = Math.max(-1, Math.min(1, dx / 260)) * f * 14
          ty = -f * 20
        }
        if (kk.power > 0 && kickAge < 0.05) {
          const dx = l.cx - kk.x
          const dy = l.cy - kk.y
          const f = Math.exp(-(dx * dx + dy * dy) / (2 * 200 * 200))
          s.y.v += 520 * f * kk.power
          s.r.v += (dx >= 0 ? 1 : -1) * 260 * f * kk.power
        }
        springStep(s.x, tx, k, c, dt)
        springStep(s.y, ty, k, c, dt)
        springStep(s.r, tr, k * 0.8, c * 0.9, dt)
        g.style.transform =
          "translate(" + s.x.p.toFixed(2) + "px," + s.y.p.toFixed(2) + "px) rotate(" + s.r.p.toFixed(2) + "deg)"
        if (
          Math.abs(s.x.p) + Math.abs(s.y.p) + Math.abs(s.r.p) + Math.abs(s.x.v) + Math.abs(s.y.v) + Math.abs(s.r.v) >
          0.02
        ) {
          busy = true
        }
      })
      kk.power = 0
      raf.current = busy || pointer.current.active || drag.current.i >= 0 ? requestAnimationFrame(frame) : 0
    }
    const wake = () => {
      if (reduce.matches || raf.current) return
      last.current = performance.now()
      raf.current = requestAnimationFrame(frame)
    }
    const toSvg = (cx: number, cy: number) => {
      const svg = svgRef.current
      const m = svg && svg.getScreenCTM()
      if (!svg || !m) return null
      const p = svg.createSVGPoint()
      p.x = cx
      p.y = cy
      return p.matrixTransform(m.inverse())
    }
    const root = rootRef.current
    if (!root) return
    const move = (e: PointerEvent) => {
      const p = toSvg(e.clientX, e.clientY)
      if (!p) return
      pointer.current.x = p.x
      pointer.current.y = p.y
      pointer.current.active = true
      wake()
    }
    const leave = () => {
      pointer.current.active = false
      wake()
    }
    const down = (e: PointerEvent) => {
      const p = toSvg(e.clientX, e.clientY)
      if (!p || reduce.matches || e.button > 0) return
      const t = e.target as Element | null
      const hit = t && t.closest ? (t.closest("[data-i]") as SVGGElement | null) : null
      pointer.current.x = p.x
      pointer.current.y = p.y
      pointer.current.active = true
      if (hit) {
        const i = Number(hit.getAttribute("data-i"))
        const s = springs.current[i]
        if (!s) return
        drag.current = { i, gx: p.x - s.x.p, gy: p.y - s.y.p }
        root.setAttribute("data-drag", "")
        try {
          root.setPointerCapture(e.pointerId)
        } catch {
          /* ignore */
        }
        e.preventDefault()
      } else if (t && t.closest && t.closest(".mwf-stage")) {
        kick.current = { x: p.x, y: p.y, power: 1, at: performance.now() }
      }
      wake()
    }
    const up = () => {
      if (drag.current.i < 0) return
      drag.current = { i: -1, gx: 0, gy: 0 }
      root.removeAttribute("data-drag")
      wake()
    }
    root.addEventListener("pointermove", move)
    root.addEventListener("pointerleave", leave)
    root.addEventListener("pointerdown", down)
    root.addEventListener("pointerup", up)
    root.addEventListener("pointercancel", up)
    return () => {
      root.removeEventListener("pointerup", up)
      root.removeEventListener("pointercancel", up)
      root.removeEventListener("pointermove", move)
      root.removeEventListener("pointerleave", leave)
      root.removeEventListener("pointerdown", down)
      if (raf.current) cancelAnimationFrame(raf.current)
      raf.current = 0
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [narrow])

  const copyTimer = useRef(0)
  const copy = async () => {
    let ok = false
    try {
      await navigator.clipboard.writeText(email)
      ok = true
    } catch {
      try {
        const ta = document.createElement("textarea")
        ta.value = email
        ta.setAttribute("readonly", "")
        ta.style.position = "fixed"
        ta.style.opacity = "0"
        document.body.appendChild(ta)
        ta.select()
        ok = document.execCommand("copy")
        document.body.removeChild(ta)
      } catch {
        ok = false
      }
    }
    if (ok) {
      setCopied(true)
      window.clearTimeout(copyTimer.current)
      copyTimer.current = window.setTimeout(() => setCopied(false), 2000)
    }
  }
  useEffect(() => () => window.clearTimeout(copyTimer.current), [])

  const toTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" })
  }

  const rootStyle: CSSProperties = { minHeight: height, background: BG, color: INK, ...style }
  const vb = lay.vb

  return (
    <footer
      ref={rootRef}
      className={"mwf-root" + (on ? " mwf-on" : "") + (className ? " " + className : "")}
      style={rootStyle}
      aria-label="Footer"
    >
      <style>{CSS}</style>
      <div className="mwf-stage">
        <svg
          ref={svgRef}
          className="mwf-svg"
          viewBox={vb.x + " " + vb.y + " " + vb.w + " " + vb.h}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={owner}
          fill="none"
          stroke={INK}
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {lay.letters.map((l, i) => (
            <g
              key={String(narrow) + "-" + i}
              transform={
                "translate(" +
                l.x.toFixed(1) +
                " " +
                l.y.toFixed(1) +
                ") rotate(" +
                l.r +
                " " +
                (l.w / 2).toFixed(1) +
                " -60)"
              }
            >
              <g className="mwf-in" style={{ "--i": i } as CSSProperties}>
                <g
                  className="mwf-l"
                  data-i={i}
                  ref={(el) => {
                    gRefs.current[i] = el
                  }}
                >
                  <g transform={"scale(" + SX + " 1)"}>
                    {l.strokes.map((d, j) => (
                      <path
                        key={"k" + j}
                        className="mwf-dr"
                        d={d}
                        pathLength={1}
                        stroke={BG}
                        strokeWidth={STROKE + KNOCKOUT}
                        style={{ "--j": j } as CSSProperties}
                      />
                    ))}
                    {l.strokes.map((d, j) => (
                      <path
                        key={"i" + j}
                        className="mwf-dr"
                        d={d}
                        pathLength={1}
                        style={{ "--j": j } as CSSProperties}
                      />
                    ))}
                  </g>
                </g>
              </g>
            </g>
          ))}
        </svg>
      </div>

      <div className="mwf-cols">
        {columns.map((c, ci) => (
          <nav
            key={c.title}
            className="mwf-rise"
            style={{ "--i": ci } as CSSProperties}
            aria-label={c.title}
          >
            <p className="mwf-h">{c.title}</p>
            <ul className="mwf-ul">
              {c.links.map((l) => (
                <li key={l.label}>
                  <a
                    className="mwf-link"
                    href={l.href}
                    {...(l.href.startsWith("http") ? { target: "_blank", rel: "noreferrer noopener" } : {})}
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}

        <div className="mwf-rise mwf-contact" style={{ "--i": columns.length } as CSSProperties}>
          <p className="mwf-h">Say hello</p>
          <div>
            <button
              type="button"
              className={"mwf-mail mwf-link" + (copied ? " is-copied" : "")}
              onClick={copy}
              aria-label={"Copy email address " + email}
            >
              <span className="mwf-addr">{email}</span>
              <span className="mwf-done" aria-hidden="true">
                Copied to clipboard
              </span>
            </button>
          </div>
          <div>
            <a className="mwf-link mwf-mailto" href={`mailto:${email}`}>
              Open mail client →
            </a>
          </div>
          <span
            className="sr-only"
            style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}
            role="status"
          >
            {copied ? "Email address copied" : ""}
          </span>
          {time ? (
            <p className="mwf-time">
              {time} {zoneLabel}
            </p>
          ) : null}
          {availability ? (
            <p className="mwf-avail">
              <span className="mwf-dot" aria-hidden="true" />
              {availability}
            </p>
          ) : null}
        </div>
      </div>

      <div className="mwf-strip mwf-rise" style={{ "--i": columns.length + 1 } as CSSProperties}>
        <button type="button" className="mwf-top" onClick={toTop}>
          <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
            <path d="M6 11V1.5M2 5.5l4-4 4 4" />
          </svg>
          Back to top
        </button>
        <p>
          © {year} {owner}. All rights reserved.
        </p>
        {quote ? <p className="mwf-quote">{quote}</p> : null}
      </div>
    </footer>
  )
}

export default MarkerWordmarkFooter
