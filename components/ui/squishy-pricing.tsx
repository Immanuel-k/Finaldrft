"use client";

import type { ComponentType } from "react";
import { motion } from "framer-motion";

export type TariffPlan = {
  id: string;
  label: string;
  price: string;
  cadence: string;
  description: string;
  cta: string;
  href?: string;
  background?: string;
  variant?: 1 | 2 | 3;
};

const DEFAULT_PLANS: TariffPlan[] = [
  {
    id: "seo",
    label: "SEO & Search Growth",
    price: "$1,200",
    cadence: "/ Month",
    description:
      "Technical architecture, high-intent keyword clusters, and schema optimization for compounding organic traffic.",
    cta: "Start SEO Sprint",
    href: "mailto:media.finaldrft@gmail.com?subject=Tariff%20Inquiry%20-%20SEO%20%26%20Search%20Growth",
    background: "bg-[#FAF5EE]",
    variant: 1,
  },
  {
    id: "branding",
    label: "Personal Branding",
    price: "$1,500",
    cadence: "/ Month",
    description:
      "Founder positioning, executive editorial voice, and authority distribution built across key leadership channels.",
    cta: "Build Authority",
    href: "mailto:media.finaldrft@gmail.com?subject=Tariff%20Inquiry%20-%20Personal%20Branding",
    background: "bg-[#EFE7DC]",
    variant: 2,
  },
  {
    id: "editing",
    label: "Editing & Refinement",
    price: "$950",
    cadence: "/ Month",
    description:
      "High-precision narrative editing, launch copy polish, and visual storytelling that holds audience attention.",
    cta: "Refine Content",
    href: "mailto:media.finaldrft@gmail.com?subject=Tariff%20Inquiry%20-%20Editing%20%26%20Refinement",
    background: "bg-[#F5EDE2]",
    variant: 3,
  },
  {
    id: "web",
    label: "Web Development",
    price: "$2,800",
    cadence: "/ Build",
    description:
      "Custom responsive websites and Next.js applications engineered for tactile motion, speed, and zero template bloat.",
    cta: "Launch Custom Build",
    href: "mailto:media.finaldrft@gmail.com?subject=Tariff%20Inquiry%20-%20Web%20Development",
    background: "bg-[#EFE7DC]",
    variant: 2,
  },
  {
    id: "growth",
    label: "Growth Marketing",
    price: "$1,800",
    cadence: "/ Month",
    description:
      "Full-funnel acquisition, retention loops, and landing conversion optimization engineered for qualified pipeline.",
    cta: "Scale Pipeline",
    href: "mailto:media.finaldrft@gmail.com?subject=Tariff%20Inquiry%20-%20Growth%20Marketing",
    background: "bg-[#FAF5EE]",
    variant: 3,
  },
  {
    id: "design",
    label: "Graphic & UI/UX Tokens",
    price: "$2,200",
    cadence: "/ System",
    description:
      "Cohesive visual brand identities and modular Figma design token systems mapped cleanly into production code.",
    cta: "Craft System",
    href: "mailto:media.finaldrft@gmail.com?subject=Tariff%20Inquiry%20-%20Graphic%20%26%20UI%2FUX%20Tokens",
    background: "bg-[#F5EDE2]",
    variant: 1,
  },
];

const BG_COMPONENTS: Record<1 | 2 | 3, ComponentType> = {
  1: BGComponent1,
  2: BGComponent2,
  3: BGComponent3,
};

export function SquishyPricing({ plans = DEFAULT_PLANS }: { plans?: TariffPlan[] }) {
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
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 justify-items-center">
          {plans.map((plan) => (
            <PricingCard key={plan.id} plan={plan} />
          ))}
        </div>
      </div>
    </section>
  );
}

export const Component = SquishyPricing;
export default SquishyPricing;

function PricingCard({ plan }: { plan: TariffPlan }) {
  const BGComponent = BG_COMPONENTS[plan.variant ?? 1];
  return (
    <motion.div
      whileHover="hover"
      transition={{ duration: 0.65, ease: "backInOut" }}
      variants={{ hover: { scale: 1.035 } }}
      className={`relative min-h-[350px] sm:h-[395px] w-full max-w-[360px] overflow-hidden rounded-2xl p-6 sm:p-7 ${
        plan.background ?? "bg-[#FAF5EE]"
      } border border-[#FAF5EE]/30 shadow-[0_24px_54px_-20px_rgba(30,6,12,0.48)] transition-shadow will-change-transform`}
    >
      <div className="relative z-10 text-[#1E1815]">
        <span className="mb-4 inline-block w-fit rounded-full bg-[#8B152B]/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8B152B] border border-[#8B152B]/20">
          {plan.label}
        </span>

        <motion.div
          initial={{ scale: 0.92 }}
          variants={{ hover: { scale: 1 } }}
          transition={{ duration: 0.65, ease: "backInOut" }}
          className="my-2 origin-top-left font-mono"
        >
          <span className="block text-4xl sm:text-5xl font-black tracking-[-0.04em] leading-none text-[#1E1815]">
            {plan.price}
          </span>
          <span className="mt-1 block text-sm font-bold uppercase tracking-[0.14em] text-[#8B152B]">
            {plan.cadence}
          </span>
        </motion.div>

        <p className="mt-4 text-sm sm:text-[15px] leading-relaxed font-medium text-[#5E4D45]">
          {plan.description}
        </p>
      </div>

      <a
        href={plan.href ?? "mailto:media.finaldrft@gmail.com"}
        className="mt-6 sm:mt-0 sm:absolute sm:bottom-5 sm:left-6 sm:right-6 relative z-20 inline-flex w-full sm:w-auto items-center justify-center rounded-xl border-2 border-[#8B152B] bg-[#8B152B] py-2.5 text-center font-mono text-xs font-bold uppercase tracking-[0.14em] text-[#FAF5EE] transition-all duration-200 hover:bg-[#1E1815] hover:border-[#1E1815] focus:outline-none focus:ring-2 focus:ring-[#8B152B]/50"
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
