"use client";

import { useCallback, useEffect, useState } from "react";
import GlyphPortal from "@/components/ui/glyph-portal";

/**
 * Unified single-wordmark 7-second preloader:
 * - 0.0s -> 4.3s: FINALDRFT jumbles & locks letter-by-letter inside the exact GlyphPortal type
 * - 4.3s -> 6.6s: Immediately dives through the locked letter "D" via GlyphPortal's 3D camera roll
 * - 6.6s -> 7.0s: Smooth fade onto the Main Page Hero (zero second wording flash)
 */
export default function BrandedIntroSequence({ onComplete }: { onComplete?: () => void }) {
  const [isVisible, setIsVisible] = useState(true);
  const [dissolving, setDissolving] = useState(false);

  const handleComplete = useCallback(() => {
    document.body.style.overflow = "";
    document.documentElement.style.overflow = "";
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    setIsVisible(false);
    onComplete?.();
  }, [onComplete]);

  useEffect(() => {
    if (!isVisible) {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
      return;
    }
    const prevOverflow =
      document.body.style.overflow === "hidden" ? "" : document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        handleComplete();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    // Failsafe in case anything prevents onAutoComplete from firing
    const failsafe = window.setTimeout(() => {
      setDissolving(true);
      window.setTimeout(handleComplete, 420);
    }, 8200);

    return () => {
      window.clearTimeout(failsafe);
      document.body.style.overflow = prevOverflow;
      document.documentElement.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isVisible, handleComplete]);

  if (!isVisible) return null;

  return (
    <div
      aria-label="FINALDRFT Intro Preloader"
      className="fixed inset-0 z-[9999] overflow-hidden select-none transition-opacity duration-500 ease-out"
      style={{
        background: "#3B0510",
        opacity: dissolving ? 0 : 1,
        pointerEvents: dissolving ? "none" : "auto",
      }}
    >
      <GlyphPortal
        word="FINALDRFT"
        focusChar="D"
        interactive={false}
        hideChrome
        fontFamily='"Arial Black", "Arial", sans-serif'
        fontWeight={900}
        autoPlay
        jumbleDurationMs={4300}
        autoDelayMs={250}
        autoDurationMs={2050}
        onAutoComplete={() => {
          setDissolving(true);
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
  );
}
