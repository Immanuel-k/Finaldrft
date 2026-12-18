"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Code2,
  Layers,
  PenTool,
  Search,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { motion, useScroll, useTransform } from "framer-motion";
import BrandedIntroSequence from "@/components/BrandedIntroSequence";
import GustSignpostHero from "@/components/ui/gust-signpost-hero";
import { ScrollableHeroPortfolio } from "@/components/ui/scrollable-hero-portfolio";
import { CardDeal, type DealCard } from "@/components/ui/card-deal";
import GlassFolder, { type FolderFile } from "@/components/ui/glass-folder-cards";
import CurtainSplitHero from "@/components/ui/curtain-split-hero";
import { SquishyPricing, type CurrencyCode } from "@/components/ui/squishy-pricing";
import { ScheduleBriefing } from "@/components/ui/schedule-briefing";
import { MarkerWordmarkFooter } from "@/components/ui/marker-wordmark-footer";
import { SlideTabs } from "@/components/ui/slide-tabs";
import { Component as RollingText } from "@/components/ui/animated-menu";

const NAV_LINKS = [
  { label: "Home", href: "#" },
  { label: "FAQ", href: "#faq" },
  { label: "What We Do ?", href: "#services" },
  { label: "Projects", href: "#projects" },
  { label: "Workflow", href: "#workflow" },
  { label: "Tariffs", href: "#tariffs" },
  { label: "Contact Us", href: "#footer" },
];

const DRIVE_FOLDER_URL = "https://drive.google.com/drive/folders/195zoUOT6J302bCxD0C5RWdYtNfzhYlfH";

const PROJECT_FOLDERS: { label: string; art: "aurora" | "ember" | "dusk" | "verdant"; seed: number; files: FolderFile[] }[] = [
  {
    label: "Fast Pace Edits",
    art: "aurora",
    seed: 3,
    files: [
      {
        name: "AMP 18 Promotion",
        meta: "MP4 · Drive",
        art: "ember",
        image: "https://drive.google.com/thumbnail?id=1ECrirAgvXz65z9EIZyJjuM1yAfcN0eM1&sz=w600",
        href: "https://drive.google.com/file/d/1ECrirAgvXz65z9EIZyJjuM1yAfcN0eM1/view",
        isVideo: true,
      },
      {
        name: "Amp18 Cut",
        meta: "MP4 · Drive",
        art: "dusk",
        image: "https://drive.google.com/thumbnail?id=1xgb252yIaPiVWHCpQI2K-Wlaz1ZbSUB9&sz=w600",
        href: "https://drive.google.com/file/d/1xgb252yIaPiVWHCpQI2K-Wlaz1ZbSUB9/view",
        isVideo: true,
      },
      {
        name: "Event Promotion",
        meta: "MP4 · Drive",
        art: "aurora",
        image: "https://drive.google.com/thumbnail?id=18eF13U6Dh_tG02lZle0LL477HJ9iKga3&sz=w600",
        href: "https://drive.google.com/file/d/18eF13U6Dh_tG02lZle0LL477HJ9iKga3/view",
        isVideo: true,
      },
      {
        name: "MaxVerstappen",
        meta: "MP4 · Drive",
        art: "ember",
        image: "https://drive.google.com/thumbnail?id=1JcMPfIIakz_dkdEdPZgPZkmnLjvIth5b&sz=w600",
        href: "https://drive.google.com/file/d/1JcMPfIIakz_dkdEdPZgPZkmnLjvIth5b/view",
        isVideo: true,
      },
    ],
  },
  {
    label: "Feature Edits",
    art: "dusk",
    seed: 19,
    files: [
      {
        name: "200k.mov",
        meta: "MOV · Drive",
        art: "aurora",
        image: "https://drive.google.com/thumbnail?id=1toQch3qPmmZBptZpgGb85BbEGK8DO0z6&sz=w600",
        href: "https://drive.google.com/file/d/1toQch3qPmmZBptZpgGb85BbEGK8DO0z6/view",
        isVideo: true,
      },
      {
        name: "KuppaPetti.mov",
        meta: "MOV · Drive",
        art: "verdant",
        image: "https://drive.google.com/thumbnail?id=1IX7OVCf2p0TTqqqV-YDLCgu06cbtP8oO&sz=w600",
        href: "https://drive.google.com/file/d/1IX7OVCf2p0TTqqqV-YDLCgu06cbtP8oO/view",
        isVideo: true,
      },
      {
        name: "HFH Podcast",
        meta: "Video · Drive",
        art: "ember",
        image: "https://drive.google.com/thumbnail?id=1HdZFCYdCsgos7ggR_PWv_riXXjUq_-Wa&sz=w600",
        href: "https://drive.google.com/file/d/1HdZFCYdCsgos7ggR_PWv_riXXjUq_-Wa/view?usp=drivesdk",
        isVideo: true,
      },
    ],
  },
  {
    label: "Motion Graphics",
    art: "verdant",
    seed: 27,
    files: [
      {
        name: "CC 1st video",
        meta: "MOV · Drive",
        art: "ember",
        image: "https://drive.google.com/thumbnail?id=1PpIUd1aFj3tCWMjJSfoLUJUl_Ic1wfHh&sz=w600",
        href: "https://drive.google.com/file/d/1PpIUd1aFj3tCWMjJSfoLUJUl_Ic1wfHh/view",
        isVideo: true,
      },
      {
        name: "Full Drive Folder",
        meta: "All Videos",
        art: "dusk",
        href: DRIVE_FOLDER_URL,
        isVideo: true,
      },
    ],
  },
];

const SERVICES = [
  {
    num: "01",
    title: "SEO & Search Growth Architecture",
    description:
      "Engineering site hierarchy, semantic clusters, and technical health to capture high-intent organic demand.",
    tag: "Technical SEO · Search Intent",
    Icon: Search,
  },
  {
    num: "02",
    title: "Personal Branding & Authority",
    description:
      "Positioning founders and executives as category leaders through sharp narrative and cross-channel clarity.",
    tag: "Executive Voice · Positioning",
    Icon: Sparkles,
  },
  {
    num: "03",
    title: "Editing & Content Refinement",
    description:
      "Elevating raw drafts and motion edits into persuasive stories that hold attention effortlessly.",
    tag: "Narrative Polish · Structural Edit",
    Icon: PenTool,
  },
  {
    num: "04",
    title: "Custom Web Development",
    description:
      "Building responsive, ultra-fast websites and web apps engineered for tactile motion and production stability.",
    tag: "Next.js · TypeScript · Motion",
    Icon: Code2,
  },
  {
    num: "05",
    title: "Growth & Performance Marketing",
    description:
      "Launching targeted acquisition and retention systems built to convert attention into measurable pipeline.",
    tag: "Full-Funnel · Conversion",
    Icon: TrendingUp,
  },
  {
    num: "06",
    title: "Graphic Design & UI/UX Tokens",
    description:
      "Crafting cohesive visual identities and modular design token systems built cleanly from Figma into code.",
    tag: "Design Tokens · Brand Systems",
    Icon: Layers,
  },
];

const SERVICE_CARDS: DealCard[] = SERVICES.map((service) => {
  const Icon = service.Icon;
  return {
    label: `${service.title}: ${service.description}`,
    content: (
      <div
        className="h-full w-full bg-[var(--deal-bg,#FAF5EE)] text-[var(--deal-ink,#1E1815)] [container-type:size]"
        style={{
          border: "1px solid color-mix(in srgb, var(--deal-ink, #1E1815) 12%, transparent)",
          boxShadow: "0 20px 44px -18px rgba(24, 4, 8, 0.42)",
        }}
      >
        <div className="flex h-full flex-col justify-between p-[6.5cqw]">
          <div className="flex items-center justify-between gap-[3cqw]">
            <span className="font-mono text-[3.3cqw] font-semibold tracking-[0.16em] uppercase text-[var(--deal-mute,#8B152B)]">
              {service.num}
            </span>
            <span
              className="inline-flex h-[8.5cqw] w-[8.5cqw] items-center justify-center rounded-full"
              style={{
                border: "1px solid color-mix(in srgb, var(--deal-ink, #1E1815) 16%, transparent)",
                background: "color-mix(in srgb, var(--deal-ink, #1E1815) 5%, transparent)",
              }}
            >
              <Icon className="h-[4cqw] w-[4cqw]" strokeWidth={1.75} />
            </span>
          </div>

          <div className="my-auto flex flex-col gap-[2.4cqw]">
            <h3 className="text-[6.2cqw] font-bold leading-[1.06] tracking-[-0.03em]">
              {service.title}
            </h3>
            <p className="text-[3.7cqw] leading-[1.44] text-[var(--deal-mute,#5E4D45)]">
              {service.description}
            </p>
          </div>

          <div
            className="pt-[2.8cqw] font-mono text-[3cqw] uppercase tracking-[0.09em] text-[var(--deal-mute,#5E4D45)]"
            style={{
              borderTop: "1px solid color-mix(in srgb, var(--deal-ink, #1E1815) 12%, transparent)",
            }}
          >
            {service.tag}
          </div>
        </div>
      </div>
    ),
  };
});

export default function Home() {
  const [introDone, setIntroDone] = useState(false);
  const [tariffCurrency, setTariffCurrency] = useState<CurrencyCode>("INR");
  const [selectedTierId, setSelectedTierId] = useState<string | null>(null);

  const { scrollY } = useScroll();
  const bioOpacity = useTransform(scrollY, [0, 140], [1, 0]);
  const bioY = useTransform(scrollY, [0, 140], [0, -12]);

  useEffect(() => {
    if ("scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
    if (window.location.hash) {
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  }, []);

  const handleIntroComplete = useCallback(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior });
    setIntroDone(true);
  }, []);

  return (
    <div className="relative w-full bg-[#3B0510] text-[#FAF5EE] antialiased selection:bg-[#FAF5EE]/25 overflow-x-clip">
      {/* 1. 7s Letter-by-Letter Jumble Discovery Preloader */}
      <BrandedIntroSequence onComplete={handleIntroComplete} />

      <main
        className="relative z-10 w-full bg-[#3B0510]"
        style={{
          background:
            "radial-gradient(ellipse 85% 60% at 50% 0%, rgba(145, 22, 48, 0.42) 0%, #3B0510 42%, #2B030B 100%)",
        }}
      >
        {/* Top Floating Curved Glass Navigation Bar */}
        <header className="pointer-events-none fixed top-0 left-0 right-0 z-40 px-2 sm:px-5 pt-3 sm:pt-4">
          <div className="relative max-w-7xl mx-auto flex items-center justify-center gap-3">
            <nav aria-label="Main" className="pointer-events-auto max-w-full flex justify-center">
              <SlideTabs tabs={NAV_LINKS} />
            </nav>
            <a
              href="#briefing"
              style={{
                backgroundColor: "rgba(33, 2, 8, 0.92)",
                borderColor: "rgba(250, 245, 238, 0.28)",
              }}
              className="pointer-events-auto hidden xl:inline-flex 2xl:absolute 2xl:right-0 shrink-0 items-center justify-center rounded-full border border-[#FAF5EE]/25 bg-[#210208]/90 backdrop-blur-md px-4 py-2.5 text-[11px] font-bold uppercase tracking-[0.06em] text-[#FAF5EE] shadow-[0_14px_38px_-12px_rgba(12,1,4,0.72),inset_0_1px_0_rgba(250,245,238,0.2)] hover:!bg-[#FAF5EE] hover:text-[#2B030C] transition-colors whitespace-nowrap"
            >
              <RollingText center>Schedule Briefing</RollingText>
            </a>
          </div>
        </header>

        {/* 2. Opening Main Page Hero (GustSignpostHero) */}
        <section
          className="relative h-[100svh] min-h-[420px] w-full overflow-hidden"
          style={{
            background:
              "radial-gradient(circle 48vmax at 50% 48%, rgba(152, 24, 52, 0.38) 0%, rgba(72, 8, 22, 0.25) 48%, transparent 80%)",
          }}
        >
          <GustSignpostHero
            owner=""
            word="WE ARE"
            line="FINALDRFT"
            subline="DIGITAL AGENCY · DESIGN · MOTION"
            showChrome={false}
            transparent
            active={introDone}
            height="100%"
          />

          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 px-4 sm:px-8 pb-5 sm:pb-8 flex items-end justify-start max-w-7xl mx-auto">
            <motion.p
              style={{ opacity: bioOpacity, y: bioY }}
              className="hidden sm:block max-w-md text-xs md:text-sm lg:text-base font-medium leading-relaxed text-[#FAF5EE]/85 will-change-transform"
            >
              Crafting digital perfection from first concept to final draft — SEO growth, personal
              branding, editing, web architecture, marketing &amp; UI/UX systems.
            </motion.p>
          </div>
        </section>

        {/* 3. FAQ Section in Smooth Minimal Scroll-Driven Book */}
        <section id="faq" className="relative w-full">
          <ScrollableHeroPortfolio
            brand="FINALDRFT"
            edition="Studio Guide"
            eyebrow="Frequently Asked"
            headline="FAQ"
            headlineAccent="minimal."
            intro="Clear answers on workflow, timelines, engineering stack, and studio retainers."
          />
        </section>

        {/* 4. What We Do ? — Smooth GPU CardDeal Grid */}
        <section id="services" className="relative w-full">
          <CardDeal
            cards={SERVICE_CARDS}
            columns={3}
            aspect={0.74}
            radius={22}
            length={2.5}
            tint="#4E0716"
            tintInk="#FAF5EE"
            shade="#1D0207"
            curl={85}
            headroom={0.14}
            footroom={0.1}
          >
            {/* Deep Glowy Velvet Cherry stage with subtle Beige bloom */}
            <div
              className="absolute inset-0"
              style={{
                background:
                  "radial-gradient(ellipse 80% 70% at 50% 50%, rgba(136, 20, 44, 0.36) 0%, transparent 72%), linear-gradient(180deg, #3B0510 0%, #2C030C 100%)",
              }}
            />
            <div
              className="absolute inset-x-[-15%] bottom-0 h-[100svh]"
              style={{
                opacity: "calc(0.18 + var(--form) * 0.82)",
                translate: "0 calc((1 - var(--form)) * 12svh)",
              }}
            >
              <div className="absolute inset-0 bg-[radial-gradient(58%_60%_at_50%_92%,rgba(250,245,238,0.14)_0%,rgba(165,28,56,0.14)_45%,transparent_85%)]" />
            </div>

            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-5 pb-[4svh] text-center">
              <div
                className="flex flex-col items-center gap-3 will-change-transform"
                style={{
                  opacity: "clamp(0, 1 - (var(--p) - 0.01) * 11, 1)",
                  translate: "0 calc(clamp(0, var(--p) - 0.01, 0.1) * -48svh)",
                }}
              >
                <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#FAF5EE]/75">
                  Studio Capabilities
                </span>
                <h2 className="text-[clamp(2.5rem,6vw,4.75rem)] font-bold leading-[1.02] tracking-[-0.04em] text-[#FAF5EE]">
                  What We Do ?
                </h2>
                <p className="max-w-md text-sm sm:text-base font-medium text-[#FAF5EE]/80">
                  Multidisciplinary craft designed from first concept to final draft.
                </p>
              </div>
            </div>
          </CardDeal>
        </section>

        {/* 5. Projects — Interactive Glass Folders Holding Drive Video Templates */}
        <section
          id="projects"
          className="relative w-full px-4 sm:px-8 py-24 sm:py-32"
          style={{
            background:
              "radial-gradient(ellipse 80% 65% at 50% 45%, rgba(136, 20, 44, 0.34) 0%, transparent 72%), linear-gradient(180deg, #3B0510 0%, #2D030C 100%)",
          }}
        >
          <div className="mx-auto max-w-6xl">
            <div className="mb-14 sm:mb-16 flex flex-col items-center text-center">
              <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#FAF5EE]/75">
                Video Archive
              </span>
              <h2 className="mt-3 text-[clamp(2.4rem,5.5vw,4.5rem)] font-bold leading-[1.02] tracking-[-0.04em] text-[#FAF5EE]">
                Projects.
              </h2>
              <p className="mt-3 max-w-md text-sm sm:text-base font-medium text-[#FAF5EE]/80">
                Click any folder to fan out video edits, then select a clip to open directly in Google Drive.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12 justify-items-center items-end">
              {PROJECT_FOLDERS.map((folder, idx) => (
                <div key={folder.label} className="flex w-full justify-center scale-[0.88] sm:scale-95 md:scale-100 origin-center">
                  <GlassFolder
                    label={folder.label}
                    art={folder.art}
                    seed={folder.seed}
                    files={folder.files}
                    action="more"
                    appearDelay={idx * 100}
                    menu={[
                      {
                        label: "Open Drive Folder",
                        onSelect: () =>
                          window.open(DRIVE_FOLDER_URL, "_blank", "noopener,noreferrer"),
                      },
                    ]}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 6. Workflow — Minimalist Auto Scroll-Driven Curtain Split */}
        <section id="workflow" className="relative w-full">
          <CurtainSplitHero />
        </section>

        {/* 7. Tariffs — Squishy Pricing Cards for All Services */}
        <section id="tariffs" className="relative w-full">
          <SquishyPricing
            currency={tariffCurrency}
            onCurrencyChange={setTariffCurrency}
            selectedTierId={selectedTierId}
            onSelectTier={setSelectedTierId}
          />
        </section>

        {/* 8. Schedule Briefing — Studio Discovery & Scope Intake */}
        <ScheduleBriefing
          currency={tariffCurrency}
          onCurrencyChange={setTariffCurrency}
          selectedTierId={selectedTierId}
          onSelectTier={setSelectedTierId}
        />
      </main>

      {/* 9. Interactive Marker Wordmark Footer */}
      <div id="footer">
        <MarkerWordmarkFooter />
      </div>
    </div>
  );
}
