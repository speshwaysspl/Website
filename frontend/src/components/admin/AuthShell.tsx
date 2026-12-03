import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft, Briefcase, ClipboardList, Mail, Users } from "lucide-react";
import { useLoomBody } from "@/components/loom/useLoomBody";

const ease = [0.16, 1, 0.3, 1] as const;

// What the admin manages, shown as calm floating cards (labels only, no invented numbers).
const tiles = [
  { Icon: Briefcase, title: "Projects", text: "Case studies & galleries", pos: "left-[8%] top-[9%]", d: 0 },
  { Icon: Mail, title: "Enquiries", text: "Leads from every form", pos: "right-[7%] top-[21%]", d: 0.15 },
  { Icon: ClipboardList, title: "Jobs", text: "Open roles on Careers", pos: "left-[14%] top-[34%]", d: 0.3 },
  { Icon: Users, title: "Team", text: "People & profiles", pos: "right-[10%] top-[47%]", d: 0.45 },
];

function Tile({ Icon, title, text, pos, d, i }: (typeof tiles)[number] & { i: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={`absolute ${pos} w-[min(15rem,42%)]`}
      initial={reduce ? false : { opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.8, delay: 0.2 + d, ease }}
    >
      <motion.div
        className="flex items-center gap-3 rounded-2xl border border-white/70 bg-white/75 p-3.5 shadow-[0_18px_40px_-24px_rgba(1,1,16,0.35)] backdrop-blur-sm"
        animate={reduce ? undefined : { y: [0, i % 2 ? -8 : 8, 0] }}
        transition={{ duration: 6 + i, repeat: Infinity, ease: "easeInOut", delay: 1 + d }}
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[hsl(var(--sky-soft))] text-[hsl(var(--indigo))]">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="min-w-0">
          <span className="block text-[15px] font-semibold text-[#010110]">{title}</span>
          <span className="block truncate text-[13px] text-[#45545e]">{text}</span>
        </span>
      </motion.div>
    </motion.div>
  );
}

/** Split auth layout for admin sign-in screens. */
export default function AuthShell({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  useLoomBody();
  const reduce = useReducedMotion();
  return (
    <div className="loom grid min-h-screen bg-white lg:grid-cols-[1.05fr_1fr]">
      {/* Left: brand panel */}
      <aside className="relative hidden p-3 lg:block" aria-hidden="true">
        <div className="relative h-full overflow-hidden rounded-[14px] bg-[url(/originkit/hero-01/mesh-gradient.png)] bg-cover bg-center">
          <div className="absolute inset-0">
            {tiles.map((t, i) => <Tile key={t.title} {...t} i={i} />)}
          </div>
          <motion.div
            className="absolute inset-x-0 bottom-0 p-10"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.9, ease }}
          >
            <p className="max-w-md text-[clamp(1.5rem,2.2vw,2rem)] font-extrabold leading-tight text-[#010110]">
              Everything on speshway.com, managed in one place.
            </p>
            <p className="mt-3 max-w-sm text-[15px] text-[#45545e]">Speshway Solutions Private Limited · Admin console</p>
          </motion.div>
        </div>
      </aside>

      {/* Right: form */}
      <main className="flex flex-col px-5 py-6 sm:px-10">
        <div className="flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3" aria-label="Speshway Solutions home">
            <img src="/logo.png" alt="" width="36" height="36" className="h-9 w-9 object-contain" />
            <span className="font-display text-[15px] font-bold uppercase">Speshway Solutions</span>
          </Link>
          <Link to="/" className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-3 text-sm font-medium text-[hsl(var(--ink-soft))] transition-colors hover:bg-[hsl(var(--sky-soft))] hover:text-[hsl(var(--ink))]">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back<span className="hidden sm:inline">&nbsp;to speshway.com</span>
          </Link>
        </div>
        <motion.div
          className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12"
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease }}
        >
          <h1 className="text-[clamp(1.75rem,2.6vw,2.25rem)] font-extrabold">{title}</h1>
          <p className="mt-2 text-[hsl(var(--ink-soft))]">{intro}</p>
          <div className="mt-8">{children}</div>
        </motion.div>
        <p className="text-center text-xs text-[hsl(var(--ink-soft))]">Authorised staff only. Activity may be logged.</p>
      </main>
    </div>
  );
}
