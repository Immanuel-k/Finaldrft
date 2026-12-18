"use client";

import { useCallback, useEffect, useState } from "react";
import WavingPortfolioLanding from "@/components/ui/waving-portfolio-landing";

export default function BrandedIntroSequence({ onComplete }: { onComplete?: () => void }) {
  const [isVisible, setIsVisible] = useState(true);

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
      className="fixed inset-0 z-[9999] bg-transparent overflow-hidden select-none"
    >
      <WavingPortfolioLanding
        word="FINALDRFT"
        findDurationMs={5000}
        totalDurationMs={7000}
        paper="#3F0611"
        accent="#FAF5EE"
        onComplete={handleComplete}
      />
    </div>
  );
}
