"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, Calendar, CheckCircle2, ChevronDown, Lock, Mail, MessageCircle } from "lucide-react";
import { DEFAULT_TARIFF_PLANS, type CurrencyCode } from "@/components/ui/squishy-pricing";

const WHATSAPP_NUMBER = "918438656943";
const STUDIO_EMAIL = "media.finaldrft@gmail.com";

const BRIEFING_SERVICES = [
  "Web Development",
  "SEO & Search Growth",
  "Personal Branding",
  "Editing & Refinement",
  "Growth Marketing",
  "Graphic & UI/UX Tokens",
  "Full Studio Package",
];

export interface ScheduleBriefingProps {
  currency?: CurrencyCode;
  onCurrencyChange?: (currency: CurrencyCode) => void;
  selectedTierId?: string | null;
  onSelectTier?: (tierId: string) => void;
}

export function ScheduleBriefing({
  currency: controlledCurrency,
  onCurrencyChange,
  selectedTierId: controlledTierId,
  onSelectTier,
}: ScheduleBriefingProps = {}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [internalCurrency, setInternalCurrency] = useState<CurrencyCode>("INR");
  const [internalTierId, setInternalTierId] = useState<string | null>(null);
  const [selectedService, setSelectedService] = useState<string>(BRIEFING_SERVICES[0]);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "sent">("idle");
  const [emailDelivered, setEmailDelivered] = useState(false);
  const [whatsappDelivered, setWhatsappDelivered] = useState(false);
  const [error, setError] = useState("");

  const currency = controlledCurrency ?? internalCurrency;
  const activeTierId = controlledTierId !== undefined ? controlledTierId : internalTierId;
  const activePlan = DEFAULT_TARIFF_PLANS.find((p) => p.id === activeTierId) ?? null;

  const handleCurrency = (code: CurrencyCode) => {
    setInternalCurrency(code);
    onCurrencyChange?.(code);
  };

  const handleSelectTier = (id: string) => {
    setInternalTierId(id);
    onSelectTier?.(id);
    if (error.includes("pricing tier")) setError("");
  };

  const activePrice = activePlan
    ? currency === "INR"
      ? activePlan.inrPrice
      : activePlan.usdPrice
    : "";

  const activeBudgetSummary = activePlan
    ? `${activePlan.label} — ${activePrice} (${currency} Fixed)`
    : "";

  const buildBriefText = () =>
    [
      "FINALDRFT Studio Briefing Request",
      `Name: ${name.trim()}`,
      `Email: ${email.trim()}`,
      `Company / Handle: ${company.trim() || "N/A"}`,
      `Service Needed: ${selectedService}`,
      `Pricing Tier (Fixed): ${activeBudgetSummary}`,
      "",
      "Project Scope & Timeline (Optional):",
      message.trim() || "Not provided",
    ].join("\n");

  const buildWhatsappHref = () =>
    `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(buildBriefText())}`;

  const buildMailtoHref = () => {
    const subject = encodeURIComponent(
      `FINALDRFT Studio Briefing — ${name.trim() || "New Inquiry"} (${activePlan?.label ?? "Tariff"} · ${activePrice})`
    );
    const body = encodeURIComponent(buildBriefText());
    return `mailto:${STUDIO_EMAIL}?subject=${subject}&body=${body}`;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (!activePlan) {
      setError("Please select a fixed pricing tier (Basic, Intermediate, or Premium).");
      return;
    }
    if (name.trim().length < 2) {
      setError("Please enter your name (at least 2 characters).");
      return;
    }
    if (!email.includes("@") || !email.includes(".")) {
      setError("Please provide a valid email address.");
      return;
    }

    // Open WhatsApp immediately inside user submit gesture so browsers don't block it
    const waHref = buildWhatsappHref();
    window.open(waHref, "_blank", "noopener,noreferrer");

    setStatus("submitting");
    setEmailDelivered(false);
    setWhatsappDelivered(false);

    const payload = {
      name: name.trim(),
      email: email.trim(),
      company: company.trim(),
      services: [selectedService],
      budget: activeBudgetSummary,
      message: message.trim() || "Optional project scope omitted — briefing scheduled.",
    };

    let mailOk = false;
    let waApiOk = false;

    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 3500);
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify(payload),
      });
      window.clearTimeout(timeoutId);

      if (res.ok) {
        const data = await res.json();
        mailOk = Boolean(data?.emailSent);
        waApiOk = Boolean(data?.whatsappSent);
      }
    } catch {
      /* fallback below */
    }

    // Fallback zero-server Gmail relay via FormSubmit if SMTP_PASS is not configured on Vercel
    if (!mailOk) {
      try {
        const fsRes = await fetch(`https://formsubmit.co/ajax/${STUDIO_EMAIL}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: JSON.stringify({
            _subject: `FINALDRFT Studio Briefing — ${payload.name} (${activePlan.label})`,
            _replyto: payload.email,
            _template: "table",
            Name: payload.name,
            Email: payload.email,
            Company: payload.company || "N/A",
            Service: selectedService,
            "Pricing Tier": activeBudgetSummary,
            "Scope & Timeline": payload.message,
          }),
        });
        mailOk = fsRes.ok;
      } catch {
        mailOk = false;
      }
    }

    setEmailDelivered(mailOk);
    setWhatsappDelivered(waApiOk);
    setStatus("sent");
  };

  return (
    <section
      id="briefing"
      className="relative w-full px-4 sm:px-8 py-20 sm:py-28"
      style={{
        background:
          "radial-gradient(ellipse 80% 60% at 50% 45%, rgba(136, 20, 44, 0.34) 0%, transparent 72%), linear-gradient(180deg, #2B030B 0%, #220208 100%)",
      }}
    >
      <div className="mx-auto max-w-6xl">
        <div
          className="relative overflow-hidden rounded-[2rem] border border-[#FAF5EE]/30 bg-[#FAF5EE] text-[#1E1815] shadow-[0_32px_70px_-24px_rgba(14,2,5,0.68)]"
          style={{
            background:
              "radial-gradient(circle 42rem at 92% 8%, rgba(139, 21, 43, 0.08) 0%, transparent 70%), linear-gradient(160deg, #FAF5EE 0%, #EFE7DC 100%)",
          }}
        >
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Left Editorial Brief Column */}
            <div className="lg:col-span-5 flex flex-col justify-between p-7 sm:p-10 lg:p-12 border-b lg:border-b-0 lg:border-r border-[#1E1815]/10">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-[#8B152B]/20 bg-[#8B152B]/10 px-3.5 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8B152B]">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>Studio Briefing</span>
                </div>

                <h2 className="mt-5 text-[clamp(2.2rem,4.5vw,3.5rem)] font-bold leading-[1.02] tracking-[-0.04em] !text-[#1E1815]">
                  Schedule Briefing.
                </h2>

                <p className="mt-4 text-sm sm:text-base leading-relaxed text-[#4A3B34]">
                  Every engagement begins with an uncluttered scoping session—aligning positioning, visual taste, engineering architecture, and growth milestones before a single line ships.
                </p>

                <p className="mt-5 font-calligraphy text-xl sm:text-2xl text-[#8B152B]">
                  “Each penny is invested, not wasted”
                </p>
              </div>

              <div className="mt-8 space-y-2.5 pt-6 border-t border-[#1E1815]/10">
                <a
                  href={`https://wa.me/${WHATSAPP_NUMBER}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between rounded-2xl border border-[#1E1815]/10 bg-[#FAF5EE]/80 px-4 py-3 text-xs sm:text-sm font-semibold text-[#1E1815] transition-colors hover:border-[#8B152B]/40 hover:bg-[#FAF5EE]"
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <MessageCircle className="h-4 w-4 shrink-0 text-[#8B152B]" />
                    <span className="truncate">WhatsApp · +91 84386 56943</span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[#8B152B]" />
                </a>

                <a
                  href={`mailto:${STUDIO_EMAIL}`}
                  className="flex items-center justify-between rounded-2xl border border-[#1E1815]/10 bg-[#FAF5EE]/80 px-4 py-3 text-xs sm:text-sm font-semibold text-[#1E1815] transition-colors hover:border-[#8B152B]/40 hover:bg-[#FAF5EE]"
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Mail className="h-4 w-4 shrink-0 text-[#8B152B]" />
                    <span className="truncate">{STUDIO_EMAIL}</span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[#8B152B]" />
                </a>
              </div>
            </div>

            {/* Right Interactive Briefing Form */}
            <div className="lg:col-span-7 p-7 sm:p-10 lg:p-12">
              {status === "sent" ? (
                <div className="flex h-full min-h-[340px] flex-col items-start justify-center rounded-2xl border border-[#8B152B]/20 bg-[#FAF5EE]/90 p-7 sm:p-9">
                  <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[#3B0510] text-[#FAF5EE]">
                    <CheckCircle2 className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 text-2xl sm:text-3xl font-bold tracking-[-0.03em] !text-[#1E1815]">
                    Briefing Prepared.
                  </h3>
                  <p className="mt-3 max-w-md text-sm sm:text-base leading-relaxed text-[#4A3B34]">
                    Thank you, <span className="font-semibold text-[#1E1815]">{name}</span>. Your briefing for{" "}
                    <span className="font-semibold text-[#8B152B]">{selectedService}</span> ({activeBudgetSummary}) is ready for{" "}
                    <span className="font-semibold text-[#1E1815]">+91 84386 56943</span> and{" "}
                    <span className="font-semibold text-[#1E1815]">{STUDIO_EMAIL}</span>
                    {emailDelivered ? " (email sent directly)." : "."}
                    {whatsappDelivered ? " WhatsApp alert sent." : ""}
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <a
                      href={buildWhatsappHref()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded-full bg-[#3B0510] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-[#FAF5EE] transition-colors hover:bg-[#5A0919]"
                    >
                      <MessageCircle className="h-4 w-4" />
                      <span>Send via WhatsApp</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                    <a
                      href={buildMailtoHref()}
                      className="inline-flex items-center gap-2 rounded-full border border-[#8B152B]/30 bg-[#8B152B]/10 px-5 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-[#8B152B] transition-colors hover:bg-[#8B152B] hover:text-[#FAF5EE]"
                    >
                      <Mail className="h-4 w-4" />
                      <span>Send via Gmail</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setStatus("idle");
                        setMessage("");
                      }}
                      className="inline-flex items-center rounded-full border border-[#1E1815]/20 px-5 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-[#1E1815] transition-colors hover:bg-[#1E1815]/5"
                    >
                      Edit Brief
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Service Needed Dropdown */}
                  <div>
                    <label
                      htmlFor="brief-service"
                      className="block font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C4940]"
                    >
                      Service Needed
                    </label>
                    <div className="relative mt-2">
                      <select
                        id="brief-service"
                        value={selectedService}
                        onChange={(e) => setSelectedService(e.target.value)}
                        className="w-full appearance-none rounded-xl border border-[#1E1815]/15 bg-[#FAF5EE] px-4 py-2.5 pr-10 text-sm font-medium text-[#1E1815] focus:border-[#8B152B] focus:outline-none focus:ring-2 focus:ring-[#8B152B]/15 cursor-pointer"
                      >
                        {BRIEFING_SERVICES.map((item) => (
                          <option key={item} value={item}>
                            {item}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5C4940]" />
                    </div>
                  </div>

                  {/* Compulsory Fixed Pricing Tier Selector */}
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <label className="block font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C4940]">
                        Pricing <span className="text-[#8B152B]">*</span>
                      </label>
                      <div
                        role="group"
                        aria-label="Briefing pricing currency"
                        className="inline-flex items-center rounded-full border border-[#1E1815]/15 bg-[#FAF5EE] p-0.5"
                      >
                        {(["INR", "USD"] as const).map((code) => {
                          const active = currency === code;
                          return (
                            <button
                              key={code}
                              type="button"
                              onClick={() => handleCurrency(code)}
                              className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.1em] transition-colors ${
                                active
                                  ? "bg-[#3B0510] text-[#FAF5EE]"
                                  : "text-[#5C4940] hover:text-[#1E1815]"
                              }`}
                            >
                              {code}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="mt-2.5 grid grid-cols-3 gap-2">
                      {DEFAULT_TARIFF_PLANS.map((plan) => {
                        const active = activeTierId === plan.id;
                        return (
                          <button
                            key={plan.id}
                            type="button"
                            onClick={() => handleSelectTier(plan.id)}
                            aria-pressed={active}
                            className={`rounded-xl px-3 py-2.5 text-xs font-bold tracking-[0.02em] transition-all text-center ${
                              active
                                ? "bg-[#8B152B] text-[#FAF5EE] shadow-sm"
                                : "border border-[#1E1815]/15 bg-[#FAF5EE]/75 text-[#4A3B34] hover:border-[#8B152B]/40 hover:text-[#1E1815]"
                            }`}
                          >
                            {plan.label}
                          </button>
                        );
                      })}
                    </div>

                    {/* Fixed Locked Price Display */}
                    <div
                      className={`mt-2.5 flex items-center justify-between gap-3 rounded-xl px-4 py-3 ${
                        activePlan
                          ? "border border-[#8B152B]/30 bg-[#FAF5EE]"
                          : "border border-dashed border-[#1E1815]/20 bg-[#FAF5EE]/60"
                      }`}
                    >
                      {activePlan ? (
                        <>
                          <div className="flex items-center gap-2">
                            <Lock className="h-3.5 w-3.5 shrink-0 text-[#8B152B]" />
                            <div>
                              <span className="block font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#8B152B]">
                                Fixed Tier · {activePlan.label}
                              </span>
                              <span className="block text-[11px] font-medium text-[#5C4940]">
                                {activePlan.cadence}
                              </span>
                            </div>
                          </div>
                          <div className="text-right font-mono">
                            <span className="block text-base sm:text-lg font-black tracking-tight text-[#1E1815]">
                              {activePrice}
                            </span>
                            <span className="block text-[10px] font-semibold uppercase tracking-[0.08em] text-[#7A655A]">
                              {currency === "INR"
                                ? `${activePlan.usdPrice} USD`
                                : `${activePlan.inrPrice} INR`}
                            </span>
                          </div>
                        </>
                      ) : (
                        <span className="text-xs font-medium text-[#6D5A50]">
                          Click Basic, Intermediate, or Premium above to display fixed pricing (required).
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Contact Inputs */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="brief-name" className="block font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C4940]">
                        Your Name *
                      </label>
                      <input
                        id="brief-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Aarav Mehta"
                        className="mt-1.5 w-full rounded-xl border border-[#1E1815]/15 bg-[#FAF5EE] px-4 py-2.5 text-sm text-[#1E1815] placeholder:text-[#8E7B71] focus:border-[#8B152B] focus:outline-none focus:ring-2 focus:ring-[#8B152B]/15"
                      />
                    </div>
                    <div>
                      <label htmlFor="brief-email" className="block font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C4940]">
                        Email Address *
                      </label>
                      <input
                        id="brief-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@company.com"
                        className="mt-1.5 w-full rounded-xl border border-[#1E1815]/15 bg-[#FAF5EE] px-4 py-2.5 text-sm text-[#1E1815] placeholder:text-[#8E7B71] focus:border-[#8B152B] focus:outline-none focus:ring-2 focus:ring-[#8B152B]/15"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="brief-company" className="block font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C4940]">
                      Brand / Company / Handle
                    </label>
                    <input
                      id="brief-company"
                      type="text"
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Studio or personal brand"
                      className="mt-1.5 w-full rounded-xl border border-[#1E1815]/15 bg-[#FAF5EE] px-4 py-2.5 text-sm text-[#1E1815] placeholder:text-[#8E7B71] focus:border-[#8B152B] focus:outline-none focus:ring-2 focus:ring-[#8B152B]/15"
                    />
                  </div>

                  <div>
                    <label htmlFor="brief-scope" className="block font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C4940]">
                      Project Scope & Timeline (Optional)
                    </label>
                    <textarea
                      id="brief-scope"
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us what you're launching, target timeline, and desired deliverables..."
                      className="mt-1.5 w-full resize-none rounded-xl border border-[#1E1815]/15 bg-[#FAF5EE] px-4 py-2.5 text-sm text-[#1E1815] placeholder:text-[#8E7B71] focus:border-[#8B152B] focus:outline-none focus:ring-2 focus:ring-[#8B152B]/15"
                    />
                  </div>

                  {error ? (
                    <p className="text-xs font-semibold text-[#8B152B]">{error}</p>
                  ) : null}

                  <button
                    type="submit"
                    disabled={status === "submitting"}
                    className="group inline-flex w-full items-center justify-center gap-2.5 rounded-full bg-[#3B0510] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.16em] text-[#FAF5EE] shadow-[0_14px_28px_-10px_rgba(59,5,16,0.5)] transition-all hover:bg-[#5A0919] disabled:opacity-60"
                  >
                    <span>
                      {status === "submitting" ? "Preparing Briefing..." : "Confirm Briefing Request"}
                    </span>
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ScheduleBriefing;
