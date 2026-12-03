// Originkit hero-01, faithful to the reference design and palette (white page, mesh-gradient
// panel, ink #010110, slate #45545e, teal note #144a58, cream frame #f4f0e8, charcoal pill CTA),
// rebuilt in Tailwind v3 with Speshway's real content.
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import "@fontsource/tillana/500.css";
import SpotlightReveal from "@/components/originkit/ui/hero-01/spotlight-reveal";
import TrustedBy, { type TrustedLogo } from "@/components/originkit/ui/hero-01/trusted-by";

const easeOutCubic = [0.215, 0.61, 0.355, 1] as const;
const asset = (f: string) => `/originkit/hero-01/${f}`;


export type HeroProject = { title: string; category?: string; image?: string; href: string };
export interface Hero01Props {
  logos?: TrustedLogo[];
  /** Images shown inside the two side phone mockups (large screens only). */
  phones?: { src: string; alt: string; href?: string }[];
  project?: HeroProject;
}

const Annotation = () => (
  <div aria-hidden="true" className="pointer-events-none absolute -left-[170px] -top-[26px] hidden h-[140px] w-[253px] select-none md:block">
    <div className="absolute left-[73px] top-[23px] flex h-[36px] w-[80px] items-center justify-center">
      <div className="-scale-y-100 rotate-[83.54deg]">
        <img alt="" src={asset("annotation-arrow.svg")} width={27} height={78} className="h-[54px] w-[18px] max-w-none lg:h-[78px] lg:w-[27px]" />
      </div>
    </div>
    <p
      className="absolute -left-10 bottom-12 flex w-[212px] rotate-[-10.6deg] flex-col text-center text-[13px] leading-[1.25] text-[#144a58] lg:-left-20 lg:bottom-10 lg:text-[18px]"
      style={{ fontFamily: "Tillana, cursive" }}
    >
      <span>Your first</span>
      <span>consultation is free</span>
    </p>
  </div>
);

const SlideIn = ({ active, children, className, y = 20, duration = 0.3, onComplete }: {
  active: boolean; children: ReactNode; className?: string; y?: number; duration?: number; onComplete?: () => void;
}) => {
  const reduce = useReducedMotion();
  const done = useRef(false);
  return (
    <motion.div
      className={className}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y }}
      animate={active ? { opacity: 1, y: 0 } : reduce ? { opacity: 0 } : { opacity: 0, y }}
      transition={{ type: "tween", duration: reduce ? 0.2 : duration, ease: easeOutCubic }}
      onAnimationComplete={() => {
        if (!active || done.current) return;
        done.current = true;
        onComplete?.();
      }}
    >
      {children}
    </motion.div>
  );
};

const PREVIEW_MASK = "[mask-image:linear-gradient(to_bottom,black_0%,black_68%,rgba(0,0,0,0.45)_84%,transparent_100%)]";

/** Cream browser frame showing the latest real project. */
const BrowserPreview = ({ active, project }: { active: boolean; project?: HeroProject }) => {
  const reduce = useReducedMotion();
  if (!project?.image) return null;
  return (
    <motion.div
      className="relative mx-auto mt-6 w-full max-w-[56rem] lg:mt-8"
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 48 }}
      animate={active ? { opacity: 1, y: 0 } : reduce ? { opacity: 0 } : { opacity: 0, y: 48 }}
      transition={{ type: "tween", duration: reduce ? 0.2 : 0.45, ease: easeOutCubic }}
    >
      <Link
        to={project.href}
        aria-label={`See the ${project.title} case study`}
        className="group block translate-y-6 rounded-[14px] bg-[#f4f0e8] p-[8.5px] shadow-[0_0_6px_1px_rgba(0,0,0,0.05),0_0_200px_rgba(0,0,0,0.08),0_15px_20px_-17px_rgba(0,0,0,0.13)] md:translate-y-14 md:rounded-[18px]"
      >
        <div className="relative overflow-hidden rounded-[5.5px] md:rounded-[9.5px]">
          <img src={project.image} alt="" className={`block h-[300px] w-full object-cover object-top md:h-auto md:aspect-[2500/1280] ${PREVIEW_MASK}`} />
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#f4f0e8] via-[#f4f0e8]/85 to-transparent" />
          <span className="absolute bottom-5 left-1/2 inline-flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-white bg-white px-4 py-2 text-[14px] font-medium text-[#161616] shadow-[0_2.7px_2.9px_-1.3px_rgba(0,0,0,0.25),0_0.9px_3.6px_0.9px_rgba(0,0,0,0.12)] transition-transform duration-200 group-hover:-translate-y-0.5">
            <img alt="" aria-hidden="true" src={asset("play.svg")} width={18} height={18} className="h-[18px] w-[18px]" />
            Recent work: {project.title}
          </span>
        </div>
      </Link>
    </motion.div>
  );
};

/** Floating phone mockup at the hero's edge (pre-tilted product renders, large screens only). */
const PhoneMock = ({ side }: { side: "left" | "right" }) => {
  const reduce = useReducedMotion();
  const left = side === "left";
  return (
    <motion.div
      className={`absolute top-1/2 z-0 hidden w-[clamp(150px,15vw,290px)] lg:block ${left ? "left-[1%] xl:left-[3%]" : "right-[1%] xl:right-[3%]"}`}
      initial={reduce ? false : { opacity: 0, y: "-40%", x: left ? -50 : 50 }}
      animate={{ opacity: 1, y: "-50%", x: 0 }}
      transition={{ duration: 1, delay: 0.5, ease: easeOutCubic }}
    >
      <motion.img
        src={left ? "/hero/phone-left.webp" : "/hero/phone-right.webp"}
        alt=""
        width={640}
        height={left ? 832 : 932}
        decoding="async"
        className="h-auto w-full select-none drop-shadow-[0_40px_50px_rgba(1,1,16,0.28)]"
        draggable={false}
        animate={reduce ? undefined : { y: [0, left ? -12 : 12, 0] }}
        transition={{ duration: left ? 6 : 7, repeat: Infinity, ease: "easeInOut" }}
      />
    </motion.div>
  );
};

const Hero01Content = ({ logos = [], project, phones = [] }: Hero01Props) => {
  const reduce = useReducedMotion();
  const [showHero, setShowHero] = useState(false);
  const [showDescription, setShowDescription] = useState(false);
  const [showCtas, setShowCtas] = useState(false);
  const [showTrusted, setShowTrusted] = useState(false);

  useEffect(() => {
    if (reduce) {
      setShowHero(true); setShowDescription(true); setShowCtas(true); setShowTrusted(true);
      return;
    }
    const t = setTimeout(() => setShowHero(true), 150);
    return () => clearTimeout(t);
  }, [reduce]);

  return (
    <div className="overflow-x-hidden bg-white px-3 pt-3 text-[#010110]">
      <section
        aria-labelledby="hero-heading"
        className="relative mx-auto flex h-[calc(100svh-1.5rem)] min-h-[520px] w-full flex-col justify-center overflow-hidden rounded-[10px] bg-[url(/originkit/hero-01/mesh-gradient.png)] bg-cover bg-center pb-[3svh] pt-[max(4.5rem,10svh)]"
      >
        <div aria-hidden="true"><PhoneMock side="left" /><PhoneMock side="right" /></div>
        <div className="relative z-10 flex w-full flex-col items-center px-3 pt-3 md:px-4 md:pt-4">
          <div className="flex w-full max-w-[44rem] flex-col items-center gap-[clamp(1rem,3.2svh,2.5rem)] text-center">
            <div className="flex w-full flex-col items-center gap-3 md:gap-3.5">
              <SpotlightReveal
                id="hero-heading"
                text="Websites, apps and software, built in Hyderabad"
                blur={6}
                active={showHero}
                onComplete={() => !reduce && setShowDescription(true)}
                className="text-[clamp(1.75rem,min(4.6vw,7.5svh),3.75rem)] font-extrabold leading-[1.1] tracking-[-0.02em] text-[#010110] [text-shadow:0_5px_5px_rgba(0,0,0,0.05),0_1px_1px_rgba(0,0,0,0.16),0_1px_1px_rgba(255,255,255,0.6)]"
              />
              <SlideIn active={showDescription} y={16} onComplete={() => { if (!reduce) { setShowCtas(true); setShowTrusted(true); } }} className="max-w-[30rem]">
                <p className="px-1 text-[clamp(14px,2svh,16px)] font-medium leading-normal tracking-[-0.02em] text-[#45545e] md:px-0">
                  Speshway Solutions is a registered software company at T-Hub. We design and build web platforms, mobile apps and business software.
                </p>
              </SlideIn>
            </div>

            <SlideIn active={showCtas} className="relative flex w-full flex-col items-stretch gap-3 md:w-auto md:flex-row md:items-center md:justify-center md:gap-5">
              <Annotation />
              <Link
                to="/contact"
                className="relative inline-flex min-h-[46px] w-full shrink-0 items-center justify-center rounded-full border-[3px] border-[#3E3E3E] bg-gradient-to-b from-[#292929] to-[#111] px-5 py-3.5 text-[16px] font-medium leading-[1.1] tracking-[-0.01em] text-white transition-[opacity,transform] duration-200 hover:opacity-90 active:scale-[0.96] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#010110] md:w-auto"
              >
                Start a project
              </Link>
              <Link
                to="/career"
                className="relative inline-flex min-h-[46px] w-full shrink-0 items-center justify-center rounded-full border-[3px] border-white bg-gradient-to-b from-[#f4f4f4] to-[#fefefe] px-5 py-3.5 text-[16px] font-medium leading-[1.1] tracking-[-0.01em] text-[#161616] shadow-[0_2.7px_2.9px_-1.3px_rgba(0,0,0,0.25),0_0.9px_3.6px_0.9px_rgba(0,0,0,0.12)] transition-transform duration-200 hover:-translate-y-0.5 active:scale-[0.96] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#010110] md:w-auto"
              >
                Looking for a job?
              </Link>
            </SlideIn>
          </div>

          <BrowserPreview active={showHero} project={project} />
          
        </div>
      </section>

      {logos.length > 0 && (
        <div className="relative z-10 flex flex-col items-center px-4 pb-12 pt-[54px] md:px-6 md:pb-16 md:pt-[70px]">
          <TrustedBy logos={logos} active={showTrusted} />
        </div>
      )}
    </div>
  );
};

export default Hero01Content;
