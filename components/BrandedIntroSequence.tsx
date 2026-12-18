"use client";

import { useCallback, useEffect, useState } from "react";
import WavingPortfolioLanding from "@/components/ui/waving-portfolio-landing";
import GlyphPortal from "@/components/ui/glyph-portal";

/**
 * Combined 7-second preloader:
 * - 0.0s -> 4.3s: Clean sequential letter-by-letter jumble-find of FINALDRFT (no HUD bar)
 * - 4.3s -> 4.6s: Smooth handoff into GlyphPortal FINALDRFT wordmark
 * - 4.6s -> 6.6s: Automatic GlyphPortal camera dive with 4deg roll through measured ink interior
 * - 6.6s -> 7.0s: Crisp opacity dissolve onto Main Hero
 */
export default function BrandedIntroSequence({ onComplete }: { onComplete?: () => void }) {
  const [isVisible, setIsVisible] = useState(true);
  const [phase, setPhase] = useState<"jumble" | "portal" | "dissolve">("jumble");

  const handleComplete = useCallback(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    setIsVisible(false);
    onComplete?.();
  }, [onComplete]);

  useEffect(() => {
    if (!isVisible) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleComplete();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isVisible, handleComplete]);

  if (!isVisible) return null;

  return (
    <div
      aria-label="FINALDRFT Intro Preloader"
      className="fixed inset-0 z-[9999] overflow-hidden select-none transition-opacity duration-500 ease-out"
      style={{
        opacity: phase === "dissolve" ? 0 : 1,
        pointerEvents: phase === "dissolve" ? "none" : "auto",
      }}
    >
      {/* GlyphPortal layer mounted beneath so fonts/geometry measure cleanly from ms 0 */}
      <div className="absolute inset-0">
        <GlyphPortal
          word="FINALDRFT"
          focusChar="D"
          interactive={false}
          hideChrome
          scrollLength={2.4}
          fontFamily='"Arial Black", "Arial", sans-serif'
          fontWeight={900}
          autoPlay={phase === "portal" || phase === "dissolve"}
          autoDelayMs={180}
          autoDurationMs={2100}
          onAutoComplete={() => {
            setPhase("dissolve");
            window.setTimeout(handleComplete, 420);
          }}
          style={{
            height: "100svh",
            ["--gp-paper" as string]: "#3B0510",
            ["--gp-ink" as string]: "#FAF5EE",
            ["--gp-field" as string]: "#FAF5EE",
            ["--gp-foreground" as string]: "#FAF5EE",
          }}
        />
      </div>

      {/* Sequential Jumble-Find Layer (0s -> 4.3s), cleanly hands off to GlyphPortal */}
      {phase === "jumble" && (
        <div className="absolute inset-0 z-10">
          <WavingPortfolioLanding
            word="FINALDRFT"
            findDurationMs={4100}
            totalDurationMs={4450}
            paper="#3B0510"
            accent="#FAF5EE"
            onComplete={() => setPhase("portal")}
          />
        </div>
      )}
    </div>
  );
}
