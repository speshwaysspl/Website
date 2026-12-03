// "From idea to launch": 5 steps, the connecting line fills as you scroll.
import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { MessagesSquare, PenTool, Code2, BadgeCheck, Rocket } from "lucide-react";

const STEPS = [
  { icon: MessagesSquare, title: "Free consultation", text: "We talk through your idea, users and goals.", get: "Scope and quote" },
  { icon: PenTool, title: "Design", text: "Screens and flows designed before any code is written.", get: "Clickable prototype" },
  { icon: Code2, title: "Build", text: "Apps, website and admin panel built in short cycles.", get: "Regular demo builds" },
  { icon: BadgeCheck, title: "Test", text: "Checked on real devices and browsers before release.", get: "Tested, stable release" },
  { icon: Rocket, title: "Launch & support", text: "Published on the stores and the web, then maintained.", get: "Live app + support" },
];

export default function ProcessTimeline() {
  const ref = useRef<HTMLOListElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 60%"] });
  const fill = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section aria-labelledby="process-title" className="py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="mx-auto max-w-2xl text-center">
          <h2 id="process-title" className="text-[clamp(1.75rem,2.6vw,2.5rem)] font-extrabold leading-tight">From idea to launch</h2>
          <p className="mt-3 text-lg text-[hsl(var(--ink-soft))]">What happens after you contact us, and what you get at every step.</p>
        </div>

        <ol ref={ref} className="relative mt-14 grid gap-10 lg:grid-cols-5 lg:gap-6">
          {/* Track: vertical on mobile, horizontal on desktop */}
          <span aria-hidden="true" className="absolute bottom-6 left-6 top-6 w-px bg-[hsl(var(--thread))] lg:bottom-auto lg:left-[10%] lg:right-[10%] lg:top-6 lg:h-px lg:w-auto" />
          <motion.span aria-hidden="true" style={reduce ? undefined : { scaleY: fill }} className="absolute bottom-6 left-6 top-6 w-px origin-top bg-[hsl(var(--indigo))] lg:hidden" />
          <motion.span aria-hidden="true" style={reduce ? undefined : { scaleX: fill }} className="absolute left-[10%] right-[10%] top-6 hidden h-px origin-left bg-[hsl(var(--indigo))] lg:block" />

          {STEPS.map(({ icon: Icon, title, text, get }, k) => (
            <motion.li
              key={title}
              className="relative grid grid-cols-[3rem_1fr] gap-4 lg:grid-cols-1 lg:content-start lg:justify-items-center lg:text-center"
              initial={reduce ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.5, delay: k * 0.08, ease: [0.16, 1, 0.3, 1] }}
            >
              <span className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full border border-[hsl(var(--thread))] bg-white text-[hsl(var(--indigo))] shadow-sm">
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="lg:mt-5">
                <h3 className="text-lg font-bold">{title}</h3>
                <p className="mt-1.5 text-[15px] leading-relaxed text-[hsl(var(--ink-soft))]">{text}</p>
                <p className="mt-3 inline-flex rounded-full bg-[hsl(var(--sky-soft))] px-3 py-1 text-[13px] font-medium text-[hsl(var(--indigo))]">You get: {get}</p>
              </div>
            </motion.li>
          ))}
        </ol>
      </div>
    </section>
  );
}
