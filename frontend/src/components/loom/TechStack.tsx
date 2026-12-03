// "The tools we build with": grouped by discipline. On scroll-in, the cards rise one
// after another and each card's tools cascade in, logos popping on a spring. A slow
// two-row logo marquee runs underneath. Reduced motion: everything static.
import { motion, useReducedMotion } from "motion/react";
import { getTechIcon } from "@/lib/tech-icons";

const groups = [
  { title: "Frontend", tools: ["React.js", "Next.js", "TypeScript", "Tailwind CSS"] },
  { title: "Backend", tools: ["Node.js", "Express.js", "GraphQL", "Redis"] },
  { title: "Mobile", tools: ["Flutter", "React Native", "Swift", "Kotlin"] },
  { title: "Data & cloud", tools: ["MongoDB", "PostgreSQL", "Docker", "Kubernetes", "Firebase"] },
];
const all = groups.flatMap((g) => g.tools);
const ease = [0.16, 1, 0.3, 1] as const;

function Marquee({ reverse = false }: { reverse?: boolean }) {
  const row = [...all, ...all];
  return (
    <div className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
      <ul className={`stack-marquee flex w-max gap-3 ${reverse ? "stack-marquee--rev" : ""}`} aria-hidden="true">
        {row.map((t, i) => {
          const Icon = getTechIcon(t);
          return (
            <li key={i} className="flex items-center gap-2 rounded-full border border-[hsl(var(--thread))] bg-white px-4 py-2 text-sm font-medium">
              <Icon className="h-4 w-4 text-[hsl(var(--indigo))]" />
              {t}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function TechStack() {
  const reduce = useReducedMotion();

  return (
    <section aria-labelledby="stack-title" className="overflow-hidden py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <motion.div
          className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between"
          initial={reduce ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-15% 0px" }}
          transition={{ duration: 0.6, ease }}
        >
          <h2 id="stack-title" className="text-[clamp(1.75rem,2.6vw,2.5rem)] font-extrabold leading-[1.04]">The tools we build with</h2>
          <p className="max-w-md text-lg text-[hsl(var(--ink-soft))]">Proven, widely supported technology, chosen per project.</p>
        </motion.div>

      </div>

      {(
        <div className="mt-10 grid gap-3">
          <Marquee />
          <Marquee reverse />
        </div>
      )}
    </section>
  );
}
