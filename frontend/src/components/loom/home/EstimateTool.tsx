// Free project estimate: 3 quick choices → rough timeline → send to the team (real /contact/submit).
import { useMemo, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, Check, Globe, Layers, Loader2, Monitor, Plus, RotateCcw, Smartphone, X } from "lucide-react";
import api from "@/lib/api";

const TYPES = [
  { id: "website", label: "Website", icon: Globe, days: 3 },
  { id: "app", label: "Mobile app", icon: Smartphone, days: 7 },
  { id: "both", label: "App + website", icon: Layers, days: 10 },
  { id: "software", label: "Custom software", icon: Monitor, days: 10 },
] as const;
const FEATURES = ["User login", "Online payments", "Admin panel", "Booking & scheduling", "Maps & live tracking", "Chat", "Push notifications", "Multiple languages"];
const DESIGNS = [
  { id: "ready", label: "Clean, ready-made design", hint: "Faster to launch", add: 0 },
  { id: "custom", label: "Fully custom design", hint: "Unique to your brand", add: 2 },
];

const chip = (on: boolean) =>
  `flex min-h-[48px] items-center gap-2.5 rounded-xl border px-4 text-left text-[15px] font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#010110] ${
    on ? "border-[#111] bg-[#111] text-white" : "border-[hsl(var(--thread))] bg-white hover:border-[hsl(var(--ink-soft))]"
  }`;
const field = "h-12 w-full rounded-xl border border-[hsl(var(--thread))] bg-white px-4 text-[15px] focus:border-[hsl(var(--indigo))] focus:outline-none";

export default function EstimateTool() {
  const reduce = useReducedMotion();
  const [step, setStep] = useState(0);
  const [type, setType] = useState<(typeof TYPES)[number]["id"] | null>(null);
  const [features, setFeatures] = useState<string[]>([]);
  const [custom, setCustom] = useState<string[]>([]);
  const [customInput, setCustomInput] = useState("");
  const [design, setDesign] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", email: "", phone: "", note: "" });
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  // Rough guide in days: base for the project type, +1 day per feature, +2 for custom design.
  const estimate = useMemo(() => {
    const t = TYPES.find((x) => x.id === type);
    if (!t) return null;
    const add = DESIGNS.find((d) => d.id === design)?.add ?? 0;
    const extra = features.length + custom.length;
    const lo = t.days;
    const hi = t.days + extra + add;
    const size = hi <= 7 ? "Small" : hi <= 14 ? "Medium" : "Large";
    const timeline = lo === hi ? `${lo} days` : `${lo}–${hi} days`;
    return { lo, hi, size, label: t.label, timeline };
  }, [type, features, custom, design]);

  const addCustom = () => {
    const v = customInput.trim().slice(0, 60);
    if (v && !custom.includes(v) && custom.length < 10) setCustom((c) => [...c, v]);
    setCustomInput("");
  };

  const canNext = (step === 0 && type) || step === 1 || (step === 2 && design);
  const toggle = (f: string) => setFeatures((s) => (s.includes(f) ? s.filter((x) => x !== f) : [...s, f]));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!estimate) return;
    setState("sending");
    try {
      const designLabel = DESIGNS.find((d) => d.id === design)?.label || "";
      await api.post("/contact/submit", {
        name: form.name,
        email: form.email,
        phone: form.phone,
        type: "estimate",
        subject: `Project estimate: ${estimate.label}`,
        message: [
          form.note.trim() || "No extra notes.",
          "",
          `Project: ${estimate.label}`,
          `Features: ${features.join(", ") || "None selected"}`,
          `Custom features: ${custom.join(", ") || "None"}`,
          `Design: ${designLabel}`,
          `Rough timeline shown: ${estimate.timeline} (${estimate.size})`,
        ].join("\n"),
        estimate: { projectType: estimate.label, features, customFeatures: custom, design: designLabel, timeline: estimate.timeline, size: estimate.size },
      });
      setState("sent");
    } catch {
      setState("error");
    }
  };

  const steps = ["What are you building?", "Which features do you need?", "How should it look?", "Your estimate"];

  return (
    <section aria-labelledby="estimate-title" className="py-16 lg:py-24">
      <div className="mx-auto max-w-5xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 id="estimate-title" className="text-[clamp(1.75rem,2.6vw,2.5rem)] font-extrabold leading-tight">Get a free project estimate</h2>
          <p className="mt-3 text-lg text-[hsl(var(--ink-soft))]">Answer three quick questions to see a rough timeline in days. It takes under a minute.</p>
        </div>

        <div className="mt-10 overflow-hidden rounded-3xl border border-[hsl(var(--thread))] bg-gradient-to-b from-[hsl(var(--sky-soft))] to-white shadow-[0_30px_60px_-40px_rgba(1,1,16,0.35)]">
          {/* Progress */}
          <div className="flex gap-1.5 px-6 pt-6 sm:px-10 sm:pt-8" aria-hidden="true">
            {steps.map((s, k) => <span key={s} className={`h-1 flex-1 rounded-full transition-colors duration-500 ${k <= step ? "bg-[#111]" : "bg-[hsl(var(--thread))]"}`} />)}
          </div>

          <div className="p-6 sm:p-10">
            <p className="text-sm font-medium text-[hsl(var(--ink-soft))]">Step {step + 1} of 4</p>
            <h3 className="mt-1 text-xl font-bold sm:text-2xl" aria-live="polite">{steps[step]}</h3>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={step}
                initial={reduce ? { opacity: 0 } : { opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, x: -24 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="mt-6"
              >
                {step === 0 && (
                  <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                    {TYPES.map(({ id, label, icon: Icon }) => (
                      <button key={id} type="button" aria-pressed={type === id} onClick={() => setType(id)} className={`${chip(type === id)} min-h-[96px] flex-col items-center justify-center text-center sm:items-start sm:text-left`}>
                        <Icon className="h-5 w-5" aria-hidden="true" />{label}
                      </button>
                    ))}
                  </div>
                )}
                {step === 1 && (
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {FEATURES.map((f) => (
                      <button key={f} type="button" aria-pressed={features.includes(f)} onClick={() => toggle(f)} className={chip(features.includes(f))}>
                        <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${features.includes(f) ? "border-white bg-white text-[#111]" : "border-[hsl(var(--thread))]"}`}>
                          {features.includes(f) && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                        </span>
                        {f}
                      </button>
                    ))}
                    {custom.map((c) => (
                      <button key={c} type="button" aria-pressed="true" aria-label={`Remove ${c}`} onClick={() => setCustom((x) => x.filter((y) => y !== c))} className={chip(true)}>
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-white bg-white text-[#111]"><Check className="h-3.5 w-3.5" aria-hidden="true" /></span>
                        <span className="min-w-0 flex-1 truncate">{c}</span><X className="h-4 w-4 shrink-0 opacity-70" aria-hidden="true" />
                      </button>
                    ))}
                    <form onSubmit={(e) => { e.preventDefault(); addCustom(); }} className="col-span-full flex gap-2 sm:col-span-2">
                      <label htmlFor="est-custom" className="sr-only">Add your own feature</label>
                      <input id="est-custom" value={customInput} onChange={(e) => setCustomInput(e.target.value)} maxLength={60} placeholder="Add your own feature…" className={`${field} min-w-0 flex-1`} />
                      <button type="submit" disabled={!customInput.trim()} className="inline-flex h-12 shrink-0 items-center gap-1.5 rounded-xl border border-[#111] px-4 font-medium transition-colors hover:bg-[#111] hover:text-white disabled:cursor-not-allowed disabled:opacity-40">
                        <Plus className="h-4 w-4" aria-hidden="true" /> Add
                      </button>
                    </form>
                  </div>
                )}
                {step === 2 && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {DESIGNS.map((d) => (
                      <button key={d.id} type="button" aria-pressed={design === d.id} onClick={() => setDesign(d.id)} className={`${chip(design === d.id)} min-h-[88px] flex-col items-start justify-center`}>
                        {d.label}<span className={`text-sm font-normal ${design === d.id ? "text-white/75" : "text-[hsl(var(--ink-soft))]"}`}>{d.hint}</span>
                      </button>
                    ))}
                  </div>
                )}
                {step === 3 && estimate && (
                  <div className="grid gap-8 lg:grid-cols-2">
                    <div className="rounded-2xl bg-[#0d1b22] p-6 text-white">
                      <p className="text-sm text-white/65">{estimate.label} · {estimate.size} project</p>
                      <p className="mt-2 text-3xl font-extrabold sm:text-4xl" style={{ fontFamily: '"Syne Variable", sans-serif' }}>{estimate.timeline}</p>
                      <p className="mt-1 text-sm text-white/65">Rough timeline</p>
                      {features.length + custom.length > 0 && (
                        <ul className="mt-5 flex flex-wrap gap-2">{[...features, ...custom].map((f) => <li key={f} className="rounded-full bg-white/10 px-3 py-1 text-[13px]">{f}</li>)}</ul>
                      )}
                      <p className="mt-6 text-[13px] leading-relaxed text-white/60">This is a rough guide only. You get an exact timeline and quote after a free consultation.</p>
                    </div>
                    {state === "sent" ? (
                      <div role="status" className="flex flex-col justify-center gap-2">
                        <Check className="h-8 w-8 text-[hsl(var(--indigo))]" aria-hidden="true" />
                        <p className="text-xl font-bold">Thanks, {form.name.split(" ")[0]}. We've got your estimate.</p>
                        <p className="text-[hsl(var(--ink-soft))]">Our team will contact you to book your free consultation.</p>
                      </div>
                    ) : (
                      <form onSubmit={submit} className="grid content-start gap-3">
                        <p className="font-semibold">Send this to our team for an exact quote</p>
                        <label className="sr-only" htmlFor="est-name">Your name</label>
                        <input id="est-name" required autoComplete="name" placeholder="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={field} />
                        <label className="sr-only" htmlFor="est-email">Email</label>
                        <input id="est-email" required type="email" autoComplete="email" placeholder="Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className={field} />
                        <label className="sr-only" htmlFor="est-phone">Phone</label>
                        <input id="est-phone" required type="tel" autoComplete="tel" placeholder="Phone / WhatsApp" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className={field} />
                        <label className="sr-only" htmlFor="est-note">Anything else about your project</label>
                        <textarea id="est-note" rows={3} maxLength={1000} placeholder="Anything else about your project? (optional)" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} className={`${field} h-auto resize-none py-3`} />
                        {state === "error" && <p role="alert" className="text-sm font-medium text-[hsl(var(--destructive))]">We couldn't send that. Try again, or call +91 91000 06020.</p>}
                        <button type="submit" disabled={state === "sending"} className="mt-1 inline-flex h-12 items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#292929] to-[#111] font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-wait disabled:opacity-70">
                          {state === "sending" ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending…</> : "Get my exact quote"}
                        </button>
                      </form>
                    )}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            {step < 3 && (
              <div className="mt-8 flex items-center justify-between">
                <button type="button" onClick={() => setStep((s) => s - 1)} disabled={step === 0} className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-4 font-medium text-[hsl(var(--ink-soft))] transition-colors hover:text-[hsl(var(--ink))] disabled:invisible">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
                </button>
                <button type="button" onClick={() => setStep((s) => s + 1)} disabled={!canNext} className="inline-flex h-12 items-center gap-2 rounded-full bg-gradient-to-b from-[#292929] to-[#111] px-6 font-medium text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40">
                  {step === 2 ? "See estimate" : step === 1 && features.length === 0 ? "Skip" : "Next"} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            )}
            {step === 3 && state !== "sent" && (
              <div className="mt-8 flex flex-wrap items-center justify-between gap-3">
                <button type="button" onClick={() => setStep(2)} className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[hsl(var(--thread))] bg-white px-5 font-medium transition-colors hover:bg-[hsl(var(--sky-soft))]">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
                </button>
                <button type="button" onClick={() => { setStep(0); setType(null); setFeatures([]); setCustom([]); setDesign(null); }} className="inline-flex min-h-[44px] items-center gap-2 px-2 text-sm font-medium text-[hsl(var(--ink-soft))] hover:text-[hsl(var(--ink))]">
                  <RotateCcw className="h-4 w-4" aria-hidden="true" /> Start over
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
