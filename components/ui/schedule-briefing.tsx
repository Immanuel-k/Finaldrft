"use client";

import { useState, type FormEvent } from "react";
import { ArrowUpRight, Calendar, CheckCircle2, Clock, Mail, Sparkles } from "lucide-react";

const BRIEFING_DISCIPLINES = [
  "SEO & Search Growth",
  "Personal Branding",
  "Editing & Refinement",
  "Web Development",
  "Growth Marketing",
  "Graphic & UI/UX Tokens",
];

const TIME_SLOTS = [
  "Morning · 10:00 IST",
  "Afternoon · 15:00 IST",
  "Evening · 19:00 IST",
  "Async Scope First",
];

export function ScheduleBriefing() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [slot, setSlot] = useState(TIME_SLOTS[0]);
  const [selectedServices, setSelectedServices] = useState<string[]>(["Web Development"]);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "submitting" | "sent">("idle");
  const [error, setError] = useState("");

  const toggleService = (item: string) => {
    setSelectedServices((prev) =>
      prev.includes(item)
        ? prev.length > 1
          ? prev.filter((s) => s !== item)
          : prev
        : [...prev, item]
    );
  };

  const buildMailtoHref = () => {
    const subject = encodeURIComponent(
      `FINALDRFT Studio Briefing — ${name.trim() || "New Inquiry"} (${slot})`
    );
    const body = encodeURIComponent(
      [
        `Name: ${name.trim()}`,
        `Email: ${email.trim()}`,
        `Company / Handle: ${company.trim() || "N/A"}`,
        `Preferred Slot: ${slot}`,
        `Disciplines: ${selectedServices.join(", ")}`,
        "",
        "Project Scope:",
        message.trim(),
      ].join("\n")
    );
    return `mailto:media.finaldrft@gmail.com?subject=${subject}&body=${body}`;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (name.trim().length < 2) {
      setError("Please enter your name (at least 2 characters).");
      return;
    }
    if (!email.includes("@") || !email.includes(".")) {
      setError("Please provide a valid email address.");
      return;
    }
    if (message.trim().length < 10) {
      setError("Share a few lines about your timeline or goals (at least 10 characters).");
      return;
    }

    setStatus("submitting");

    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 3000);
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          company: company.trim(),
          services: selectedServices,
          budget: slot,
          message: message.trim(),
        }),
      });
      window.clearTimeout(timeoutId);

      if (!res.ok) {
        window.location.href = buildMailtoHref();
      }
    } catch {
      window.location.href = buildMailtoHref();
    }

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

              <div className="mt-8 space-y-3 pt-6 border-t border-[#1E1815]/10">
                <a
                  href="mailto:media.finaldrft@gmail.com"
                  className="flex items-center justify-between rounded-2xl border border-[#1E1815]/10 bg-[#FAF5EE]/80 px-4 py-3 text-xs sm:text-sm font-semibold text-[#1E1815] transition-colors hover:border-[#8B152B]/40 hover:bg-[#FAF5EE]"
                >
                  <span className="flex items-center gap-2.5 truncate">
                    <Mail className="h-4 w-4 shrink-0 text-[#8B152B]" />
                    <span className="truncate">media.finaldrft@gmail.com</span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-[#8B152B]" />
                </a>

                <div className="flex flex-wrap items-center justify-between gap-2 px-1 font-mono text-[11px] uppercase tracking-[0.12em] text-[#5C4940]">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#8B152B]" />
                    Reply under 24h · IST
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Sparkles className="h-3.5 w-3.5 text-[#8B152B]" />
                    25 Min Session
                  </span>
                </div>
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
                    Thank you, <span className="font-semibold text-[#1E1815]">{name}</span>. Your briefing scope for{" "}
                    <span className="font-semibold text-[#8B152B]">{selectedServices.join(", ")}</span> ({slot}) has been logged.
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <a
                      href={buildMailtoHref()}
                      className="inline-flex items-center gap-2 rounded-full bg-[#3B0510] px-5 py-2.5 text-xs font-bold uppercase tracking-[0.12em] text-[#FAF5EE] transition-colors hover:bg-[#5A0919]"
                    >
                      <span>Open in Mail App</span>
                      <ArrowUpRight className="h-4 w-4" />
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
                  {/* Disciplines Multi-Select */}
                  <div>
                    <label className="block font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C4940]">
                      Disciplines of Interest
                    </label>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {BRIEFING_DISCIPLINES.map((item) => {
                        const active = selectedServices.includes(item);
                        return (
                          <button
                            key={item}
                            type="button"
                            onClick={() => toggleService(item)}
                            className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                              active
                                ? "bg-[#3B0510] text-[#FAF5EE] shadow-sm"
                                : "border border-[#1E1815]/15 bg-[#FAF5EE]/75 text-[#4A3B34] hover:border-[#8B152B]/40 hover:text-[#1E1815]"
                            }`}
                          >
                            {item}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Preferred Slot */}
                  <div>
                    <label className="block font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#5C4940]">
                      Preferred Window
                    </label>
                    <div className="mt-2.5 grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {TIME_SLOTS.map((option) => {
                        const active = slot === option;
                        return (
                          <button
                            key={option}
                            type="button"
                            onClick={() => setSlot(option)}
                            className={`rounded-xl px-3 py-2 text-[11px] font-semibold transition-all text-center ${
                              active
                                ? "bg-[#8B152B] text-[#FAF5EE] shadow-sm"
                                : "border border-[#1E1815]/15 bg-[#FAF5EE]/75 text-[#4A3B34] hover:border-[#8B152B]/40"
                            }`}
                          >
                            {option}
                          </button>
                        );
                      })}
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
                      Project Scope & Timeline *
                    </label>
                    <textarea
                      id="brief-scope"
                      rows={3}
                      required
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
