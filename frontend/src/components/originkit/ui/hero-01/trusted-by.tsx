// Adapted from Originkit hero-01 for Speshway (Tailwind v3, loom palette).
import { motion, useReducedMotion } from "motion/react";

export type TrustedLogo = { src: string; alt: string };

const easeOutCubic = [0.215, 0.61, 0.355, 1] as const;
const MARQUEE_REPEAT = 3;

const MarqueeHalf = ({ logos, duplicate = false }: { logos: readonly TrustedLogo[]; duplicate?: boolean }) => (
  <ul className="flex shrink-0 items-center gap-x-10 pr-10 md:gap-x-14 md:pr-14" aria-hidden={duplicate || undefined}>
    {Array.from({ length: MARQUEE_REPEAT }, (_, r) =>
      logos.map((logo) => (
        <li key={`${duplicate ? "b" : "a"}-${r}-${logo.src}`} className="flex h-9 shrink-0 items-center" aria-hidden={duplicate || r > 0 || undefined}>
          <img alt={duplicate || r > 0 ? "" : logo.alt} src={logo.src} loading="lazy" className="h-full w-auto max-w-[140px] object-contain opacity-80" />
        </li>
      )),
    )}
  </ul>
);

const TrustedBy = ({ logos, active = false }: { logos: readonly TrustedLogo[]; active?: boolean }) => {
  const reduce = useReducedMotion();
  if (logos.length === 0) return null;
  return (
    <motion.div
      className="flex w-full max-w-6xl flex-col items-center gap-6"
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
      animate={active ? { opacity: 1, y: 0 } : reduce ? { opacity: 0 } : { opacity: 0, y: 24 }}
      transition={{ type: "tween", duration: reduce ? 0.2 : 0.35, ease: easeOutCubic }}
    >
      <div className="flex w-full max-w-xl items-center gap-4">
        <span aria-hidden="true" className="h-px flex-1 bg-gradient-to-r from-[#4b4b4b]/0 to-[#4b4b4b]" />
        <h2 className="shrink-0 text-[16px] font-medium tracking-[-0.0125em] text-black/70">Teams we build for</h2>
        <span aria-hidden="true" className="h-px flex-1 bg-gradient-to-r from-[#4b4b4b] to-[#4b4b4b]/0" />
      </div>
      <div
        role="region"
        aria-label="Client logos"
        className="relative w-full overflow-hidden motion-reduce:hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]"
      >
        <div className="animate-trusted-marquee flex w-max items-center">
          <MarqueeHalf logos={logos} />
          <MarqueeHalf logos={logos} duplicate />
        </div>
      </div>
      <ul className="hidden w-full flex-wrap items-center justify-center gap-x-10 gap-y-4 motion-reduce:flex">
        {logos.map((l) => (
          <li key={l.src} className="flex h-9 items-center"><img alt={l.alt} src={l.src} className="h-full w-auto max-w-[140px] object-contain opacity-80" /></li>
        ))}
      </ul>
    </motion.div>
  );
};

export default TrustedBy;
