// "From idea to launch": dark section with a winding line that draws as you scroll.
// Desktop: steps sit on the curve, alternating sides. Mobile: a straight line with stacked steps.
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion, useScroll, useSpring } from "motion/react";
import { ArrowRight } from "lucide-react";

// Curve in a 1440 x 1560 box, entering from the left edge; each step sits on one of its turns.
// Includes a small loop between steps 2 and 3. The tip follows a point 62% down the screen.
const PATH =
  "M-20 40 C500 40 1100 120 1100 330 C1100 470 420 450 420 610 C420 710 540 770 640 750 C740 730 740 640 670 640 C600 640 600 740 680 790 C760 840 1040 780 1040 880 C1040 1020 420 980 420 1120 C420 1260 1060 1180 1060 1330 C1060 1450 560 1370 560 1462 C560 1520 720 1500 720 1560";
const VB_H = 1560;
const TIP_AT = 0.62; // fraction of viewport height where the line's tip sits

const STEPS = [
  { title: "Idea", text: "We understand your goals and users.", x: 1100, y: 330, side: "right" },
  { title: "UX", text: "We map the journey and flows.", x: 420, y: 610, side: "left" },
  { title: "UI", text: "We design every screen.", x: 1040, y: 880, side: "right" },
  { title: "Development", text: "We build the product in short cycles.", x: 420, y: 1120, side: "left" },
  { title: "SEO & Security", text: "Found on Google, fast and safe.", x: 1060, y: 1330, side: "right" },
  { title: "Launch", text: "Live, and we stay with you.", x: 560, y: 1462, side: "left" },
] as const;

const EASE = [0.16, 1, 0.3, 1] as const;

// Illustrated step icons (original artwork): light shapes, dark outline, accent details.
const INK = "#1C1C1C", PAPER = "#F9F9F9", ACC = "hsl(var(--sky))";
const st = { stroke: INK, strokeWidth: 2, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const ART: React.ReactNode[] = [
  // Idea: light bulb with rays
  <>
    <path d="M60 4v10M26 18l7 7M94 18l-7 7M12 50h10M98 50h10" stroke={ACC} strokeWidth={4} strokeLinecap="round" />
    <path d="M60 24c-15 0-26 11-26 26 0 9 4 15 9 20 3 3 5 7 5 11v4h24v-4c0-4 2-8 5-11 5-5 9-11 9-20 0-15-11-26-26-26Z" fill={PAPER} {...st} />
    <path d="M52 66l8-10 8 10" fill="none" {...st} />
    <rect x="47" y="86" width="26" height="8" rx="2" fill={ACC} {...st} /><rect x="51" y="94" width="18" height="8" rx="3" fill={ACC} {...st} />
  </>,
  // UX: flow from a start node to a screen to a done node, with a cursor
  <>
    <path d="M34 34h20M78 48c10 6 14 16 12 26" fill="none" stroke={ACC} strokeWidth={3} strokeLinecap="round" />
    <circle cx="22" cy="34" r="12" fill={ACC} {...st} />
    <rect x="56" y="22" width="32" height="26" rx="6" fill={PAPER} {...st} /><path d="M63 31h18M63 38h11" {...st} />
    <circle cx="90" cy="88" r="12" fill={PAPER} {...st} /><path d="M85 88l4 4 6-7" fill="none" {...st} strokeWidth={2.4} />
    <path d="M30 70l20 8-8 3-3 8-9-19Z" fill={ACC} {...st} />
  </>,
  // UI: tilted frame with handles
  <>
    <g transform="rotate(-8 60 52)">
      <rect x="18" y="32" width="84" height="42" fill={PAPER} {...st} />
      <text x="60" y="62" textAnchor="middle" fontSize="22" fontWeight="700" fill="#0d1b22" fontFamily="inherit">UI</text>
      {[[13, 27], [97, 27], [13, 69], [97, 69]].map(([x, y]) => <rect key={`${x}${y}`} x={x} y={y} width="10" height="10" fill={ACC} {...st} />)}
    </g>
    <path d="M74 86l3 3M86 83l-1 4M68 94h4" stroke={ACC} strokeWidth={2.5} strokeLinecap="round" />
    <path d="M78 90l16 6-6 3-3 6-7-15Z" fill={ACC} {...st} />
  </>,
  // Development: hanging code sign
  <>
    <path d="M60 0v20" stroke={PAPER} strokeWidth={3} />
    <path d="M60 20v8c0 6-4 9-9 9" fill="none" stroke={ACC} strokeWidth={3.5} strokeLinecap="round" />
    <path d="M60 36L32 56M60 36l28 20" stroke={PAPER} strokeWidth={2} />
    <rect x="22" y="56" width="76" height="46" rx="6" fill="#0d1b22" stroke={PAPER} strokeWidth={2.5} />
    <path d="M48 70l-11 9 11 9M72 70l11 9-11 9M65 66l-10 26" fill="none" stroke={ACC} strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
  </>,
  // SEO & Security: shield with tick and magnifier
  <>
    <path d="M52 14l34 12v26c0 24-15 40-34 48-19-8-34-24-34-48V26l34-12Z" fill={PAPER} {...st} />
    <path d="M36 54l11 11 21-24" fill="none" stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="84" cy="80" r="14" fill={ACC} fillOpacity={0.35} {...st} /><path d="M94 90l12 12" stroke={INK} strokeWidth={5} strokeLinecap="round" />
  </>,
  // Launch: rocket with exhaust
  <>
    <path d="M60 8c16 12 22 32 18 58H42c-4-26 2-46 18-58Z" fill={PAPER} {...st} />
    <circle cx="60" cy="38" r="8" fill={ACC} {...st} />
    <path d="M42 54L28 72l14 2M78 54l14 18-14 2" fill={ACC} {...st} />
    <path d="M48 66h24l-4 10H52l-4-10Z" fill={INK} />
    <path d="M54 78c0 10 6 18 6 24 0-6 6-14 6-24" fill={ACC} {...st} />
    <circle cx="44" cy="104" r="5" fill={PAPER} opacity={0.6} /><circle cx="76" cy="106" r="4" fill={PAPER} opacity={0.6} />
  </>,
];

function StepIcon({ k, reduce, on }: { k: number; reduce: boolean | null; on?: boolean }) {
  const shown = { opacity: 1, scale: 1, rotate: 0 }, hidden = { opacity: 0, scale: 0.6, rotate: -8 };
  return (
    <motion.span
      initial={reduce ? false : hidden}
      {...(on === undefined ? { whileInView: shown, viewport: { once: true, margin: "-35% 0px" } } : { animate: on ? shown : hidden })}
      transition={{ duration: 0.5, ease: [0.34, 1.56, 0.64, 1] }}
      className="relative block h-16 w-16 lg:h-[clamp(64px,7.6cqw,110px)] lg:w-[clamp(64px,7.6cqw,110px)]"
    >
      <span aria-hidden="true" className="absolute inset-[15%] rounded-full bg-[hsl(var(--sky))] opacity-15 blur-xl" />
      <svg viewBox="0 0 120 120" aria-hidden="true" className="relative h-full w-full overflow-visible">{ART[k]}</svg>
    </motion.span>
  );
}

function StepText({ k, title, text, reduce, align, on }: { k: number; title: string; text: string; reduce: boolean | null; align?: "left" | "right"; on?: boolean }) {
  return (
    <motion.div
      initial={reduce ? false : { opacity: 0, y: 14 }}
      {...(on === undefined
        ? { whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-35% 0px" } }
        : { animate: on ? { opacity: 1, y: 0 } : { opacity: 0, y: 14 } })}
      transition={{ duration: 0.5, delay: 0.15, ease: EASE }}
      className={align === "right" ? "text-right" : ""}
    >
      <p className="tabular text-[13px] font-semibold text-[hsl(var(--sky))]">Step {k + 1}</p>
      <h3 className="mt-1.5 text-[clamp(1.375rem,1.9cqw,1.875rem)] font-bold leading-tight text-white">{title}</h3>
      <p className="mt-1.5 text-base leading-relaxed text-white/70">{text}</p>
    </motion.div>
  );
}

export default function ProcessTimeline() {
  const ref = useRef<HTMLDivElement>(null);
  const mobileRef = useRef<HTMLOListElement>(null);
  const lineRef = useRef<SVGPathElement>(null);
  const tipRef = useRef<SVGGElement>(null);
  const reduce = useReducedMotion();
  const [lit, setLit] = useState(reduce ? STEPS.length : 0);

  // Mobile: straight line fills as the list scrolls past.
  const { scrollYProgress } = useScroll({ target: mobileRef, offset: ["start 62%", "end 62%"] });
  const draw = useSpring(scrollYProgress, { stiffness: 120, damping: 30, restDelta: 0.001 });

  // Desktop: the tip of the winding line tracks the point 62% down the viewport.
  useEffect(() => {
    const box = ref.current, line = lineRef.current, tip = tipRef.current;
    if (!box || !line || !tip) return;
    const total = line.getTotalLength();
    if (reduce) { line.style.strokeDasharray = "none"; tip.style.opacity = "0"; setLit(STEPS.length); return; }

    // Sample the path; k = highest y reached so far, so loops draw as the user scrolls past them.
    const N = 900;
    const pts: { l: number; x: number; y: number; k: number }[] = [];
    let maxY = -Infinity;
    for (let i = 0; i <= N; i++) {
      const l = (total * i) / N, p = line.getPointAtLength(l);
      maxY = Math.max(maxY, p.y);
      pts.push({ l, x: p.x, y: p.y, k: maxY });
    }
    const stepLen = STEPS.map((s) => pts.reduce((best, p) => ((p.x - s.x) ** 2 + (p.y - s.y) ** 2 < (best.x - s.x) ** 2 + (best.y - s.y) ** 2 ? p : best)).l);

    line.style.strokeDasharray = `${total} ${total}`;
    let shown = 0, target = 0, raf = 0, last = -1;

    const measure = () => {
      const r = box.getBoundingClientRect();
      const y = ((window.innerHeight * TIP_AT - r.top) / r.height) * VB_H;
      if (y <= pts[0].k) { target = 0; return; }
      let lo = 0, hi = N;
      while (lo < hi) { const m = (lo + hi + 1) >> 1; if (pts[m].k <= y) lo = m; else hi = m - 1; }
      target = pts[lo].l;
    };
    const frame = () => {
      shown += (target - shown) * 0.16;
      if (Math.abs(target - shown) < 0.5) shown = target;
      line.style.strokeDashoffset = `${total - shown}`;
      const p = line.getPointAtLength(shown);
      tip.setAttribute("transform", `translate(${p.x} ${p.y})`);
      tip.style.opacity = shown > 1 && shown < total - 1 ? "1" : "0";
      const n = stepLen.filter((l) => shown >= l - 4).length;
      if (n !== last) { last = n; setLit(n); }
      raf = shown === target ? 0 : requestAnimationFrame(frame);
    };
    const onScroll = () => { measure(); if (!raf) raf = requestAnimationFrame(frame); };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, [reduce]);

  const heading = (
    <>
      <h2 id="process-title" className="max-w-[16ch] text-[clamp(2.25rem,3.9cqw,3.75rem)] font-extrabold leading-[1.02] tracking-[-0.035em] text-white">
        From idea to launch, step by step.
      </h2>
      <p className="mt-5 max-w-[42ch] text-lg leading-relaxed text-white/70">One team from the first call to launch day. Clear steps, no surprises.</p>
      <Link to="/contact" className="mt-6 inline-flex min-h-[44px] items-center gap-2 font-semibold text-[hsl(var(--sky))] hover:underline">
        Start with a free call <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </>
  );

  return (
    <section
      aria-labelledby="process-title"
      className="relative mx-3 overflow-hidden rounded-[10px] bg-[#0d1b22] [background-image:linear-gradient(rgba(255,255,255,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.05)_1px,transparent_1px)] [background-size:80px_80px] [container-type:inline-size]"
    >
      {/* Mobile / tablet: straight line, stacked steps */}
      <div className="overflow-hidden px-5 py-16 sm:px-8 lg:hidden">
        {heading}
        <ol ref={mobileRef} className="relative mt-16 space-y-12">
          <span aria-hidden="true" className="absolute -left-5 -top-10 h-10 w-[calc(1.25rem+2rem+3px)] rounded-tr-[36px] border-r-[6px] border-t-[6px] border-[hsl(var(--sky))] sm:-left-8 sm:w-[calc(2rem+2rem+3px)]" />
          <span aria-hidden="true" className="absolute bottom-0 left-8 top-0 w-1.5 -translate-x-1/2 rounded-full bg-white/10" />
          <motion.span aria-hidden="true" style={reduce ? undefined : { scaleY: draw }} className="absolute bottom-0 left-8 top-0 w-1.5 origin-top -translate-x-1/2 rounded-full bg-[hsl(var(--sky))]" />
          {STEPS.map((s, k) => (
            <li key={s.title} className="relative grid grid-cols-[4rem_1fr] items-center gap-5">
              <StepIcon k={k} reduce={reduce} />
              <StepText k={k} title={s.title} text={s.text} reduce={reduce} />
            </li>
          ))}
        </ol>
      </div>

      {/* Desktop: winding line drawn on scroll */}
      <div ref={ref} className="relative hidden aspect-[1440/1560] lg:block">
        <div className="absolute left-[max(40px,calc(50%-600px))] top-[7%] z-[3] w-[44%]">{heading}</div>
        <svg viewBox="0 0 1440 1560" aria-hidden="true" className="absolute inset-0 z-[1] h-full w-full overflow-visible">
          <path d={PATH} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
          <path ref={lineRef} d={PATH} fill="none" stroke="hsl(var(--sky))" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
          {/* Glowing tip that rides the end of the line */}
          <g ref={tipRef} style={{ opacity: 0, transition: "opacity .3s" }}>
            <circle r={26} fill="hsl(var(--sky))" opacity={0.18} className="origin-center animate-ping [animation-duration:2.4s] [transform-box:fill-box]" />
            <circle r={13} fill="hsl(var(--sky))" />
            <circle r={5} fill="#fff" />
          </g>
        </svg>
        <ol className="absolute inset-0 z-[2]">
          {STEPS.map((s, k) => (
            <li key={s.title} className="absolute h-0 w-0" style={{ left: `${(s.x / 1440) * 100}%`, top: `${(s.y / VB_H) * 100}%` }}>
              <span className="absolute left-0 top-0 -translate-x-1/2 -translate-y-1/2"><StepIcon k={k} reduce={reduce} on={k < lit} /></span>
              <div className={`absolute top-0 w-[19cqw] min-w-[190px] -translate-y-1/2 ${s.side === "right" ? "left-[5.4cqw]" : "right-[5.4cqw]"}`}>
                <StepText k={k} title={s.title} text={s.text} reduce={reduce} align={s.side === "left" ? "right" : "left"} on={k < lit} />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
