"use client";

import { useState, type ComponentType } from "react";
import { motion } from "framer-motion";

export type CurrencyCode = "IND" | "USD";

export type TariffFeature = {
  title: string;
  detail: string;
};

export type TariffPlan = {
  id: string;
  label: string;
  indPrice: string;
  usdPrice: string;
  cadence: string;
  description: string;
  features: TariffFeature[];
  cta: string;
  href?: string;
  background?: string;
  variant?: 1 | 2 | 3;
};

export const DEFAULT_TARIFF_PLANS: TariffPlan[] = [
  {
    id: "basic",
    label: "Basic",
    indPrice: "₹15k–35k",
    usdPrice: "$162–$379",
    cadence: "15K–35K Tier · Foundation",
    description:
      "Essential studio craft and sharp brand refinement designed for fast, clean launches.",
    features: [
      {
        title: "Editing & Content Refinement",
        detail:
          "Crisp copy polish, launch narrative cleanup, and high-retention visual reel cuts.",
      },
      {
        title: "Brand & Graphic Essentials",
        detail:
          "Cohesive typography, warm studio palette alignment, and clean social collateral.",
      },
      {
        title: "Starter Web Presence",
        detail:
          "Responsive single-flow landing build with clean metadata and fast CDN delivery.",
      },
    ],
    cta: "Start Basic",
    href: "#briefing",
    background: "bg-[#FAF5EE]",
    variant: 1,
  },
  {
    id: "intermediate",
    label: "Intermediate",
    indPrice: "₹50k–100k",
    usdPrice: "$541–$1,083",
    cadence: "50K–100K Tier · Growth",
    description:
      "Mid-range custom web build, technical search growth, and structured authority systems.",
    features: [
      {
        title: "Custom Web Development",
        detail:
          "Multi-section Next.js & motion website built without generic templates for top speed.",
      },
      {
        title: "SEO & Search Architecture",
        detail:
          "Technical site health, semantic schema structure, and high-intent search topic clusters.",
      },
      {
        title: "Personal Branding & Presence",
        detail:
          "Founder narrative positioning with cohesive LinkedIn & Instagram editorial templates.",
      },
    ],
    cta: "Choose Intermediate",
    href: "#briefing",
    background: "bg-[#EFE7DC]",
    variant: 2,
  },
  {
    id: "premium",
    label: "Premium",
    indPrice: "₹100k–250k",
    usdPrice: "$1,083–$2,707",
    cadence: "100K–250K Tier · Flagship",
    description:
      "All-inclusive creative & engineering partnership built end-to-end for compounding scale.",
    features: [
      {
        title: "Graphic Design & UI/UX Tokens",
        detail:
          "Modular Figma design token architecture mapped cleanly into reusable production UI.",
      },
      {
        title: "Bespoke Interactive Engineering",
        detail:
          "Full custom web application, scroll choreography, and 100% clean source handoff.",
      },
      {
        title: "Executive Branding & Video Suite",
        detail:
          "End-to-end editorial refinement, flagship promo reels, and authority distribution.",
      },
      {
        title: "Growth & Performance Marketing",
        detail:
          "Full-funnel acquisition, landing conversion optimization, and sustained search growth.",
      },
    ],
    cta: "Select Premium",
    href: "#briefing",
    background: "bg-[#F5EDE2]",
    variant: 3,
  },
];

const BG_COMPONENTS: Record<1 | 2 | 3, ComponentType> = {
  1: BGComponent1,
  2: BGComponent2,
  3: BGComponent3,
};

export interface SquishyPricingProps {
  plans?: TariffPlan[];
  currency?: CurrencyCode;
  onCurrencyChange?: (currency: CurrencyCode) => void;
  selectedTierId?: string | null;
  onSelectTier?: (tierId: string) => void;
}

export function SquishyPricing({
  plans = DEFAULT_TARIFF_PLANS,
  currency: controlledCurrency,
  onCurrencyChange,
  selectedTierId,
  onSelectTier,
}: SquishyPricingProps) {
  const [internalCurrency, setInternalCurrency] = useState<CurrencyCode>("IND");
  const currency = controlledCurrency ?? internalCurrency;
  const setCurrency = (code: CurrencyCode) => {
    setInternalCurrency(code);
    onCurrencyChange?.(code);
  };

  return (
    <section
      className="relative w-full bg-[#3B0510] px-4 sm:px-8 py-24 sm:py-32"
      style={{
        background:
          "radial-gradient(ellipse 78% 60% at 50% 25%, rgba(138, 22, 46, 0.36) 0%, transparent 70%), linear-gradient(180deg, #3B0510 0%, #2B030B 100%)",
      }}
    >
      <div className="mx-auto max-w-6xl">
        <div className="mb-12 sm:mb-16 flex flex-col items-center text-center">
          <span className="font-mono text-xs uppercase tracking-[0.22em] text-[#FAF5EE]/75">
            Transparent Investment
          </span>
          <h2 className="mt-3 text-[clamp(2.4rem,5.5vw,4.5rem)] font-bold leading-[1.02] tracking-[-0.04em] text-[#FAF5EE]">
            Service Tariffs.
          </h2>
          <p className="mt-3 max-w-md text-sm sm:text-base font-medium text-[#FAF5EE]/80">
            Clear scopes designed around one studio standard: every penny invested, never wasted.
          </p>

          {/* IND / USD Currency Selector */}
          <div
            role="group"
            aria-label="Select currency"
            className="mt-6 inline-flex items-center rounded-full border border-[#FAF5EE]/25 bg-[#210208]/85 p-1 shadow-[0_10px_28px_-10px_rgba(12,1,4,0.65)]"
          >
            {(["IND", "USD"] as const).map((code) => {
              const active = currency === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => setCurrency(code)}
                  className={`rounded-full px-5 py-1.5 font-mono text-xs font-bold uppercase tracking-[0.14em] transition-all ${
                    active
                      ? "bg-[#FAF5EE] text-[#2B030C] shadow-sm"
                      : "text-[#FAF5EE]/85 hover:text-[#FAF5EE]"
                  }`}
                >
                  {code}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 justify-items-center">
          {plans.map((plan) => (
            <PricingCard
              key={plan.id}
              plan={plan}
              currency={currency}
              isSelected={selectedTierId === plan.id}
              onSelect={() => onSelectTier?.(plan.id)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

export const Component = SquishyPricing;
export default SquishyPricing;

function PricingCard({
  plan,
  currency,
  isSelected,
  onSelect,
}: {
  plan: TariffPlan;
  currency: CurrencyCode;
  isSelected?: boolean;
  onSelect?: () => void;
}) {
  const BGComponent = BG_COMPONENTS[plan.variant ?? 1];
  const displayPrice = currency === "IND" ? plan.indPrice : plan.usdPrice;

  return (
    <motion.div
      whileHover="hover"
      transition={{ duration: 0.65, ease: "backInOut" }}
      variants={{ hover: { scale: 1.035 } }}
      className={`relative flex flex-col justify-between min-h-[540px] w-full max-w-[380px] overflow-hidden rounded-2xl p-6 sm:p-7 ${
        plan.background ?? "bg-[#FAF5EE]"
      } ${
        isSelected
          ? "border-2 border-[#FAF5EE] ring-2 ring-[#8B152B]/60"
          : "border border-[#FAF5EE]/30"
      } shadow-[0_24px_54px_-20px_rgba(30,6,12,0.48)] transition-shadow will-change-transform`}
    >
      <div className="relative z-10 text-[#1E1815]">
        <span className="mb-4 inline-block w-fit rounded-full bg-[#8B152B]/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8B152B] border border-[#8B152B]/20">
          {plan.label}
        </span>

        <motion.div
          initial={{ scale: 0.94 }}
          variants={{ hover: { scale: 1 } }}
          transition={{ duration: 0.65, ease: "backInOut" }}
          className="my-2 origin-top-left font-mono"
        >
          <span className="block whitespace-nowrap text-3xl sm:text-[2.1rem] font-black tracking-[-0.04em] leading-none text-[#1E1815]">
            {displayPrice}
          </span>
          <span className="mt-2 block text-xs font-bold uppercase tracking-[0.14em] text-[#8B152B]">
            {currency} · {plan.cadence}
          </span>
        </motion.div>

        <p className="mt-3 text-[13.5px] leading-relaxed font-medium text-[#5E4D45]">
          {plan.description}
        </p>

        {/* Hierarchical "What's Included" Feature Breakdown */}
        <div className="mt-5 pt-4 border-t border-[#1E1815]/10">
          <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#8B152B]/85">
            What&apos;s Included
          </span>
          <ul className="mt-3 space-y-3">
            {plan.features.map((feat) => (
              <li key={feat.title} className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#8B152B]"
                />
                <div>
                  <p className="text-[13px] font-bold leading-snug text-[#1E1815]">
                    {feat.title}
                  </p>
                  <p className="mt-0.5 text-[11.5px] leading-[1.45] text-[#5E4D45]">
                    {feat.detail}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <a
        href={plan.href ?? "#briefing"}
        onClick={onSelect}
        className="mt-7 relative z-20 inline-flex w-full items-center justify-center rounded-xl border-2 border-[#8B152B] bg-[#8B152B] py-2.5 text-center font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#FAF5EE] transition-all duration-200 hover:bg-[#1E1815] hover:border-[#1E1815] focus:outline-none focus:ring-2 focus:ring-[#8B152B]/50"
      >
        {plan.cta} →
      </a>

      <BGComponent />
    </motion.div>
  );
}

function BGComponent1() {
  return (
    <motion.svg
      width="360"
      height="400"
      viewBox="0 0 360 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      variants={{ hover: { scale: 1.35 } }}
      transition={{ duration: 0.7, ease: "backInOut" }}
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
      aria-hidden="true"
    >
      <motion.circle
        variants={{ hover: { scaleY: 0.55, y: -22 } }}
        transition={{ duration: 0.7, ease: "backInOut", delay: 0.12 }}
        cx="180"
        cy="122"
        r="105"
        fill="rgba(139, 21, 43, 0.08)"
      />
      <motion.ellipse
        variants={{ hover: { scaleY: 2.0, y: -22 } }}
        transition={{ duration: 0.7, ease: "backInOut", delay: 0.12 }}
        cx="180"
        cy="278"
        rx="105"
        ry="46"
        fill="rgba(139, 21, 43, 0.08)"
      />
    </motion.svg>
  );
}

function BGComponent2() {
  return (
    <motion.svg
      width="360"
      height="400"
      viewBox="0 0 360 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      variants={{ hover: { scale: 1.05 } }}
      transition={{ duration: 0.7, ease: "backInOut" }}
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
      aria-hidden="true"
    >
      <motion.rect
        x="18"
        width="156"
        height="156"
        rx="18"
        fill="rgba(139, 21, 43, 0.08)"
        variants={{ hover: { y: 222, rotate: "90deg", scaleX: 1.75 } }}
        style={{ y: 18 }}
        transition={{ delay: 0.12, duration: 0.7, ease: "backInOut" }}
      />
      <motion.rect
        x="184"
        width="156"
        height="156"
        rx="18"
        fill="rgba(139, 21, 43, 0.08)"
        variants={{ hover: { y: 18, rotate: "90deg", scaleX: 1.75 } }}
        style={{ y: 222 }}
        transition={{ delay: 0.12, duration: 0.7, ease: "backInOut" }}
      />
    </motion.svg>
  );
}

function BGComponent3() {
  return (
    <motion.svg
      width="360"
      height="400"
      viewBox="0 0 360 400"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      variants={{ hover: { scale: 1.22 } }}
      transition={{ duration: 0.7, ease: "backInOut" }}
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
      aria-hidden="true"
    >
      <motion.path
        variants={{ hover: { y: -44 } }}
        transition={{ delay: 0.18, duration: 0.7, ease: "backInOut" }}
        d="M168.893 167.531C174.751 161.673 184.249 161.673 190.107 167.531L287.393 264.818C293.251 270.676 293.251 280.173 287.393 286.031L238.75 334.674C206.027 367.397 152.973 367.397 120.25 334.674L71.6068 286.031C65.7489 280.173 65.7489 270.676 71.6068 264.818L168.893 167.531Z"
        fill="rgba(139, 21, 43, 0.08)"
      />
      <motion.path
        variants={{ hover: { y: -44 } }}
        transition={{ delay: 0.12, duration: 0.7, ease: "backInOut" }}
        d="M168.893 109.069C174.751 103.211 184.249 103.211 190.107 109.069L287.393 206.356C293.251 212.213 293.251 221.711 287.393 227.569L238.75 276.212C206.027 308.935 152.973 308.935 120.25 276.212L71.6068 227.569C65.7489 221.711 65.7489 212.213 71.6068 206.356L168.893 109.069Z"
        fill="rgba(139, 21, 43, 0.08)"
      />
      <motion.path
        variants={{ hover: { y: -44 } }}
        transition={{ delay: 0.06, duration: 0.7, ease: "backInOut" }}
        d="M168.893 50.6066C174.751 44.7487 184.249 44.7487 190.107 50.6066L287.393 147.893C293.251 153.751 293.251 163.249 287.393 169.106L238.75 217.75C206.027 250.473 152.973 250.473 120.25 217.75L71.6068 169.106C65.7489 163.249 65.7489 153.249 71.6068 147.893L168.893 50.6066Z"
        fill="rgba(139, 21, 43, 0.08)"
      />
    </motion.svg>
  );
}
