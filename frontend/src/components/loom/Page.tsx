import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { motion, useReducedMotion } from "motion/react";
import { useLoomBody } from "@/components/loom/useLoomBody";

/** Page shell: loom world + navbar + footer. */
export function LoomPage({ children }: { children: ReactNode }) {
  useLoomBody();
  return (
    <div className="loom min-h-screen">
      <Navbar />
      <main className="pt-[88px]">{children}</main>
      <Footer />
    </div>
  );
}

/** Page header: the Home hero's mesh-gradient card (white page, dark text). */
export function PageHero({
  title,
  intro,
  children,
  crumbs,
}: {
  title: ReactNode;
  intro?: ReactNode;
  tone?: "indigo" | "madder";
  children?: ReactNode;
  crumbs?: { to: string; label: string }[];
}) {
  return <GradientHeader title={title} intro={intro} crumbs={crumbs}>{children}</GradientHeader>;
}

/** Shared gradient card header, also used by detail pages with custom content. */
export function GradientHeader({
  title,
  intro,
  children,
  crumbs,
  eyebrowless,
}: {
  title?: ReactNode;
  intro?: ReactNode;
  children?: ReactNode;
  crumbs?: { to: string; label: string }[];
  eyebrowless?: boolean;
}) {
  return (
    <div className="px-3">
      <section className="relative overflow-hidden rounded-[10px] bg-[url(/originkit/hero-01/mesh-gradient.png)] bg-cover bg-center text-[#010110]">
        <div className="mx-auto max-w-7xl px-4 pb-14 pt-12 sm:px-6 lg:pb-20 lg:pt-16">
          {crumbs && (
            <nav aria-label="Breadcrumb" className="mb-6 text-[15px]">
              <ol className="flex flex-wrap items-center gap-2 text-[#45545e]">
                {crumbs.map((c) => (
                  <li key={c.to} className="flex items-center gap-2">
                    <Link to={c.to} className="underline decoration-[#010110]/25 underline-offset-4 hover:text-[#010110]">{c.label}</Link>
                    <span aria-hidden="true">/</span>
                  </li>
                ))}
              </ol>
            </nav>
          )}
          {title && <h1 className="max-w-4xl text-[clamp(2rem,3.6vw,3.25rem)] font-extrabold leading-[1.04] [text-shadow:0_1px_1px_rgba(255,255,255,0.6)]">{title}</h1>}
          {intro && <p className="mt-5 max-w-[40rem] text-lg leading-relaxed text-[#45545e]">{intro}</p>}
          {children && <div className="mt-8">{children}</div>}
        </div>
      </section>
    </div>
  );
}

/** Fade-up on scroll into view (static under reduced motion). */
export function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-10% 0px" }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** Card used for value/benefit/rule items across pages. */
export function InfoCard({ icon: Icon, title, children, step }: { icon?: React.ComponentType<{ className?: string }>; title: ReactNode; children?: ReactNode; step?: number }) {
  return (
    <div className="group h-full rounded-2xl border border-[hsl(var(--thread))] bg-white p-5 transition-[box-shadow,transform] duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-28px_rgba(1,1,16,0.35)] sm:p-6">
      {(Icon || step) && (
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[hsl(var(--sky-soft))] text-[hsl(var(--indigo))] transition-colors group-hover:bg-[hsl(var(--sky))]">
          {Icon ? <Icon className="h-5 w-5" aria-hidden="true" /> : <span className="tabular text-sm font-bold">{step}</span>}
        </span>
      )}
      <h3 className="mt-4 text-lg font-bold">{title}</h3>
      {children && <p className="mt-1.5 text-[15px] leading-relaxed text-[hsl(var(--ink-soft))]">{children}</p>}
    </div>
  );
}

/** Staggered grid of cards. */
export function CardGrid({ children, cols = 3 }: { children: ReactNode[]; cols?: 2 | 3 | 4 }) {
  const c = cols === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : cols === 2 ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3";
  return (
    <ul className={`grid gap-4 ${c}`}>
      {children.map((ch, i) => <li key={i}><Reveal className="h-full" delay={(i % (cols || 3)) * 0.07}>{ch}</Reveal></li>)}
    </ul>
  );
}

export function Section({
  title,
  intro,
  children,
  alt,
  id,
  action,
}: {
  title?: ReactNode;
  intro?: ReactNode;
  children: ReactNode;
  alt?: boolean;
  id?: string;
  action?: ReactNode;
}) {
  return (
    <section id={id} className={`py-16 lg:py-24 ${alt ? "border-y border-[hsl(var(--thread))]" : ""}`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {(title || action) && (
          <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-6 lg:mb-12">
            <div>
              {title && <h2 className="max-w-3xl text-[clamp(1.75rem,2.6vw,2.5rem)] font-extrabold leading-[1.04]">{title}</h2>}
              {intro && <p className="mt-3 max-w-[40rem] text-lg text-[hsl(var(--ink-soft))]">{intro}</p>}
            </div>
            {action}
          </Reveal>
        )}
        {children}
      </div>
    </section>
  );
}

const base = "inline-flex h-12 items-center justify-center gap-2 rounded-full px-6 text-base font-medium transition-[opacity,background-color,color,transform] active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60";
export const btn = {
  primary: `${base} border-[3px] border-[#3E3E3E] bg-gradient-to-b from-[#292929] to-[#111] text-white hover:opacity-90`,
  outline: `${base} border-[3px] border-white bg-gradient-to-b from-[#f4f4f4] to-[#fefefe] text-[#161616] shadow-[0_2.7px_2.9px_-1.3px_rgba(0,0,0,0.25),0_0.9px_3.6px_0.9px_rgba(0,0,0,0.12)] hover:-translate-y-0.5`,
  onDark: `${base} border-[3px] border-white bg-gradient-to-b from-[#f4f4f4] to-[#fefefe] text-[#161616] shadow-[0_2.7px_2.9px_-1.3px_rgba(0,0,0,0.25),0_0.9px_3.6px_0.9px_rgba(0,0,0,0.12)] hover:-translate-y-0.5`,
};

export const field =
  "h-11 w-full rounded-lg border border-[hsl(var(--thread))] bg-[hsl(var(--card))] px-3 text-[15px] text-[hsl(var(--ink))] placeholder:text-[hsl(var(--ink-soft))] focus:border-[hsl(var(--indigo))] focus:outline-none aria-[invalid=true]:border-[hsl(var(--madder))]";

export function TextLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className="inline-flex items-center gap-1.5 text-[15px] font-semibold underline decoration-[hsl(var(--thread))] decoration-2 underline-offset-4 hover:decoration-[hsl(var(--madder))]">
      {children} <ArrowRight className="h-4 w-4" aria-hidden="true" />
    </Link>
  );
}

/** Closing band used at the end of most pages. */
export function CloseBand({ title = "Tell us what you're building." }: { title?: string }) {
  return (
    <section className="border-t border-[hsl(var(--thread))]">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 py-16 sm:px-6 lg:flex-row lg:items-center lg:py-20">
        <h2 className="max-w-3xl text-[clamp(1.75rem,2.6vw,2.5rem)] font-extrabold leading-[1.04]">{title}</h2>
        <div className="flex flex-wrap gap-3">
          <Link to="/contact" className={btn.primary}>Start a project <ArrowRight className="h-4 w-4" /></Link>
          <a href="tel:+919100006020" className={btn.outline}>Call us</a>
        </div>
      </div>
    </section>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse bg-[hsl(var(--thread)/0.6)] ${className}`} />;
}

export function StateMessage({ children }: { children: ReactNode }) {
  return <p className="border border-dashed border-[hsl(var(--thread))] p-8 text-center text-[hsl(var(--ink-soft))]">{children}</p>;
}
