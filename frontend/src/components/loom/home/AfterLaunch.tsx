// "After launch": scroll-revealed statement + two cards (Speshway Care, Marketing Strategy).
// Care card: status rows scroll endlessly through two panels around a branded band.
// Strategy card: rotating light border, a funnel of visitors turning into "New lead" toasts.
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform, type MotionValue } from "motion/react";
import { Check, Clock, User } from "lucide-react";

const EASE = [0.16, 1, 0.3, 1] as const;
const STATEMENT = "Launching is just the beginning. We stay with you after launch, keep your product fast, safe and up to date, and help you grow it with a strategy built for your business.";
const ACCENT = ["after", "launch,"];

function Word({ word, i, n, progress, accent }: { word: string; i: number; n: number; progress: MotionValue<number>; accent: boolean }) {
  const opacity = useTransform(progress, [i / n, (i + 1) / n], [0.18, 1]);
  return (
    <motion.span style={{ opacity }} className={accent ? "text-[hsl(var(--indigo))]" : undefined}>
      {word}{" "}
    </motion.span>
  );
}

function Statement() {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 85%", "end 50%"] });
  const words = STATEMENT.split(" ");
  return (
    <p ref={ref} className="mx-auto max-w-[30ch] text-center text-[clamp(1.5rem,2.6vw,2.25rem)] font-semibold leading-[1.22] tracking-[-0.02em] text-[#111]">
      {reduce ? (
        <>Launching is just the beginning. We stay with you <span className="text-[hsl(var(--indigo))]">after launch,</span> keep your product fast, safe and up to date, and help you grow it with a strategy built for your business.</>
      ) : (
        words.map((w, i) => <Word key={i} word={w} i={i} n={words.length} progress={scrollYProgress} accent={ACCENT.includes(w) && (w === "launch," || words[i + 1] === "launch,")} />)
      )}
    </p>
  );
}

const PENDING = ["Hosting · Setting up", "Updates · Pending", "Security scan · Running", "Backup · Scheduled", "Support request · New"];
const DONE = ["Updates · Installed", "Security · Protected", "Backup · Completed", "Hosting · Online", "Support · Resolved"];

function Track({ rows, done }: { rows: string[]; done?: boolean }) {
  const list = [...rows, ...rows];
  return (
    <ul className="care-track m-0 flex list-none flex-col items-center gap-3 p-0 motion-reduce:animate-none">
      {list.map((r, i) => (
        <li key={i} className={`flex h-11 w-[min(320px,82%)] shrink-0 items-center gap-2.5 rounded-xl bg-white px-3 text-sm font-medium shadow-[0_6px_18px_-10px_rgba(28,28,28,0.35),0_0_0_1px_rgba(28,28,28,0.04)] ${done ? "text-[#111]" : "text-[#8a8a8a] opacity-60"}`}>
          {done ? (
            <span className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-[hsl(var(--indigo))] text-white"><Check className="h-3.5 w-3.5" strokeWidth={3} /></span>
          ) : (
            <span className="flex h-[22px] w-[22px] items-center justify-center rounded-full bg-[#b7b7b7] text-white"><Clock className="h-3.5 w-3.5" strokeWidth={2.5} /></span>
          )}
          {r}
        </li>
      ))}
    </ul>
  );
}

function CareVisual() {
  return (
    <div aria-hidden="true" className="relative h-[260px] overflow-hidden bg-[radial-gradient(30%_60%_at_30%_50%,rgba(13,27,34,0.45),transparent_70%),linear-gradient(to_top_right,#cbe7f6,#7cc3e3_18%,#1f6f86_40%,#144a58_55%,#3d93b0_75%,#cbe7f6)] sm:h-[300px]">
      {/* Top panel: pending work */}
      <div className="absolute inset-x-0 top-0 z-[1] h-[calc(50%-30px)] overflow-hidden rounded-b-[40px] bg-white shadow-[0_6px_16px_rgba(13,27,34,0.18)]">
        <div className="care-stage absolute inset-x-0 top-0 h-[260px] sm:h-[300px]"><Track rows={PENDING} /></div>
      </div>
      <p className="absolute inset-x-0 top-1/2 z-[2] flex -translate-y-1/2 items-center justify-center gap-2.5 text-lg font-bold tracking-[0.22em] text-white">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white"><img src="/logo.png" alt="" className="h-5 w-5 object-contain" /></span>
        SPESHWAY
      </p>
      {/* Bottom panel: finished work */}
      <div className="absolute inset-x-0 bottom-0 z-[1] h-[calc(50%-30px)] overflow-hidden rounded-t-[40px] bg-white shadow-[0_-6px_16px_rgba(13,27,34,0.18)]">
        <div className="care-stage absolute inset-x-0 bottom-0 h-[260px] sm:h-[300px]"><Track rows={DONE} done /></div>
      </div>
    </div>
  );
}

const PEOPLE = [
  { x: 70, y: 46, c: "#fde68a", d: "0s" }, { x: 128, y: 26, c: "#cbe7f6", d: ".6s" }, { x: 178, y: 52, c: "#bbf7d0", d: "1.2s" },
  { x: 232, y: 30, c: "#fbcfe8", d: ".3s" }, { x: 282, y: 48, c: "#ddd6fe", d: ".9s" }, { x: 160, y: 86, c: "#fed7aa", d: "1.5s" },
];

function LeadsVisual() {
  return (
    <div aria-hidden="true" className="relative h-[260px] sm:h-[300px]">
      <svg viewBox="0 0 350 300" className="absolute inset-0 h-full w-full">
        <defs>
          <linearGradient id="al-funnel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#eef2f4" /><stop offset="1" stopColor="#f7f9fa" /></linearGradient>
        </defs>
        <path d="M20 0 C40 110 150 120 160 190 L190 190 C200 120 310 110 330 0 Z" fill="url(#al-funnel)" />
        {PEOPLE.map((p, i) => (
          <g key={i} className="leads-float motion-reduce:animate-none" style={{ ["--d" as string]: p.d }}>
            <circle cx={p.x} cy={p.y} r={14} fill={p.c} stroke="#fff" strokeWidth={3} />
            <circle cx={p.x} cy={p.y - 3} r={4.5} fill="#144a58" opacity={0.75} />
            <path d={`M${p.x - 7} ${p.y + 9}a7 6 0 0 1 14 0`} fill="#144a58" opacity={0.75} />
          </g>
        ))}
      </svg>
      {/* Brand ball at the funnel's mouth */}
      <span className="absolute left-1/2 top-[54%] flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-[0_10px_24px_-8px_rgba(20,74,88,0.55),inset_0_0_0_3px_hsl(var(--sky))]">
        <img src="/logo.png" alt="" className="h-8 w-8 object-contain" />
      </span>
      {/* Lead toasts that drop and fade */}
      <div className="absolute left-1/2 top-[68%] h-20 w-[150px] -translate-x-1/2">
        {[0, 1.4, 2.8].map((d) => (
          <span key={d} className="leads-toast absolute inset-x-0 top-0 mx-auto flex h-8 w-fit items-center gap-1.5 rounded-full border border-[hsl(var(--thread))] bg-white px-3 text-xs font-semibold shadow-sm motion-reduce:animate-none" style={{ ["--d" as string]: `${d}s` }}>
            <User className="h-3.5 w-3.5 text-[hsl(var(--indigo))]" /> New lead
          </span>
        ))}
      </div>
    </div>
  );
}

export default function AfterLaunch() {
  const reduce = useReducedMotion();
  const card = (i: number) => ({
    initial: reduce ? false : ({ opacity: 0, y: 40 } as const),
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: "-80px" },
    transition: { duration: 0.7, delay: i * 0.08, ease: EASE },
  });
  const chips = ["Hosting", "Maintenance", "Updates", "Security", "Support"];

  return (
    <section aria-label="After launch" className="pb-20 pt-16 md:pb-[120px] md:pt-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="pb-16 pt-6 md:pb-24"><Statement /></div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          {/* Speshway Care */}
          <motion.article {...card(0)} className="relative flex flex-col overflow-hidden rounded-[32px] border border-[#e4e6e3] bg-white shadow-[0_30px_60px_-24px_rgba(28,28,28,0.22),0_4px_14px_rgba(28,28,28,0.05)]">
            <CareVisual />
            <div className="flex flex-1 flex-col gap-4 px-7 pb-7 pt-6 sm:px-10 sm:pb-10">
              <p className="text-xs font-semibold tracking-[0.2em] text-[hsl(var(--indigo))]">SPESHWAY CARE</p>
              <h3 className="max-w-[16ch] text-[clamp(1.75rem,2.6vw,2.25rem)] font-bold leading-[1.08] tracking-[-0.02em]">We don't disappear after launch.</h3>
              <p className="max-w-[44ch] text-[15px] leading-relaxed text-[hsl(var(--ink-soft))]">Hosting, updates and support handled by the same team that built your product.</p>
              <ul className="mt-1 flex flex-wrap gap-2">
                {chips.map((c) => <li key={c} className="rounded-full border border-[hsl(var(--thread))] px-3 py-1 text-xs font-medium">{c}</li>)}
              </ul>
            </div>
          </motion.article>

          {/* Marketing Strategy, with a rotating light border */}
          <motion.article {...card(1)} className="relative isolate overflow-hidden rounded-[32px] p-[3px] shadow-[0_30px_60px_-24px_rgba(28,28,28,0.22),0_4px_14px_rgba(28,28,28,0.05)]">
            <span aria-hidden="true" className="absolute left-1/2 top-1/2 -z-10 aspect-square w-[160%] -translate-x-1/2 -translate-y-1/2 animate-[spin_4s_linear_infinite] bg-[conic-gradient(from_0deg,#e4e6e3_0deg,#e4e6e3_170deg,#7cc3e3_230deg,#144a58_270deg,#7cc3e3_310deg,#e4e6e3_360deg)] motion-reduce:animate-none" />
            <div className="flex h-full flex-col rounded-[29px] bg-white">
              <LeadsVisual />
              <div className="flex flex-1 flex-col gap-3 px-7 pb-7 pt-2 sm:px-8 sm:pb-8">
                <span className="w-fit rounded-full border border-[hsl(var(--thread))] px-2.5 py-1 text-xs font-medium">Optional · Custom</span>
                <h3 className="text-2xl font-bold tracking-[-0.01em]">Marketing Strategy</h3>
                <p className="max-w-[40ch] text-[15px] leading-relaxed text-[hsl(var(--ink-soft))]">A strategy built for your product, goals and budget. No templates.</p>
                <p className="mt-auto pt-6 text-sm text-[hsl(var(--ink-soft))]">Ask about it during your free consultation.</p>
              </div>
            </div>
          </motion.article>
        </div>
      </div>
    </section>
  );
}
