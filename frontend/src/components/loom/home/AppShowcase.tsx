// "See it in action": overlapping phone mockups with floating service tags, live counters
// computed from real project data, and demo videos (or store links) for real projects.
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { animate, motion, useInView, useReducedMotion } from "motion/react";
import { Globe, Play } from "lucide-react";
import { SiAppstore, SiGoogleplay } from "react-icons/si";

const linkBtn = "inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-full border border-[hsl(var(--thread))] bg-white px-3 text-sm font-medium transition-colors hover:bg-[hsl(var(--sky-soft))] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#010110]";
import api from "@/lib/api";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { BookingScreen, DashboardScreen, ScaledScreen } from "@/components/originkit/ui/hero-01/phone-screens";

type Project = {
  _id: string; slug?: string; title: string; category?: string; status?: string;
  demoUrl?: string; playStoreUrl?: string; appStoreUrl?: string; videoUrl?: string;
  image?: { url?: string };
};

const youtubeId = (url: string) => url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/)?.[1];

function CountUp({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const reduce = useReducedMotion();
  useEffect(() => {
    if (!inView || !ref.current) return;
    if (reduce) { ref.current.textContent = String(to); return; }
    const c = animate(0, to, { duration: 1.4, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => { if (ref.current) ref.current.textContent = String(Math.round(v)); } });
    return () => c.stop();
  }, [inView, to, reduce]);
  return <span ref={ref} className="tabular-nums">0</span>;
}

const Phone = ({ children, tone = "dark" }: { children: React.ReactNode; tone?: "dark" | "silver" }) => {
  const rim = tone === "dark"
    ? "bg-[linear-gradient(135deg,#5b5e63_0%,#2b2d31_35%,#1a1b1e_60%,#4a4d52_100%)]"
    : "bg-[linear-gradient(135deg,#f2f3f5_0%,#c9ccd1_35%,#a9adb3_60%,#e6e8eb_100%)]";
  const btn = tone === "dark" ? "bg-[#3a3c40]" : "bg-[#b9bdc2]";
  return (
    <div className={`relative rounded-[3rem] p-[5px] shadow-[0_60px_100px_-40px_rgba(1,1,16,0.6),inset_0_0_0_1px_rgba(255,255,255,0.18)] ${rim}`}>
      {/* side buttons */}
      <span aria-hidden="true" className={`absolute -left-[3px] top-[18%] h-[5%] w-[3px] rounded-l ${btn}`} />
      <span aria-hidden="true" className={`absolute -left-[3px] top-[27%] h-[9%] w-[3px] rounded-l ${btn}`} />
      <span aria-hidden="true" className={`absolute -left-[3px] top-[38%] h-[9%] w-[3px] rounded-l ${btn}`} />
      <span aria-hidden="true" className={`absolute -right-[3px] top-[30%] h-[14%] w-[3px] rounded-r ${btn}`} />
      <div className="rounded-[2.7rem] bg-black p-[7px]">
        <div className="relative overflow-hidden rounded-[2.25rem] bg-white">
          <span className="absolute left-1/2 top-2.5 z-10 h-[22px] w-[34%] -translate-x-1/2 rounded-full bg-black" aria-hidden="true" />
          <ScaledScreen>{children}</ScaledScreen>
          {/* glass sheen */}
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(115deg,rgba(255,255,255,0.22)_0%,rgba(255,255,255,0)_38%)]" />
        </div>
      </div>
    </div>
  );
};

const Tag = ({ children, className, delay }: { children: string; className: string; delay: number }) => {
  const reduce = useReducedMotion();
  return (
    <motion.span
      className={`absolute z-20 whitespace-nowrap rounded-xl bg-gradient-to-b from-[#1d5f70] to-[#144a58] px-3.5 py-2 text-[13px] font-semibold text-white shadow-[0_12px_28px_-10px_rgba(20,74,88,0.7)] ring-1 ring-white/20 sm:text-sm ${className}`}
      initial={reduce ? false : { opacity: 0, scale: 0.85 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      <motion.span className="block" animate={reduce ? undefined : { y: [0, -6, 0] }} transition={{ duration: 4 + delay * 2, repeat: Infinity, ease: "easeInOut" }}>
        {children}
      </motion.span>
    </motion.span>
  );
};

export default function AppShowcase({ clientCount }: { clientCount: number }) {
  const reduce = useReducedMotion();
  const [video, setVideo] = useState<Project | null>(null);
  const { data: projects = [] } = useQuery({
    queryKey: ["projects", "all"],
    queryFn: () => api.get("/portfolios").then((r) => (Array.isArray(r.data) ? r.data : r.data?.data || []) as Project[]),
  });

  const onStores = projects.filter((p) => p.playStoreUrl || p.appStoreUrl).length;
  const live = projects.filter((p) => p.demoUrl).length;
  const stats = [
    { value: projects.length, label: "Projects built" },
    { value: onStores, label: "Apps on the stores" },
    { value: live, label: "Live websites" },
    { value: clientCount, label: "Clients" },
  ].filter((s) => s.value > 0);

  const demos = [
    ...projects.filter((p) => p.videoUrl),
    ...projects.filter((p) => !p.videoUrl && (p.playStoreUrl || p.appStoreUrl)),
    ...projects.filter((p) => !p.videoUrl && !p.playStoreUrl && !p.appStoreUrl && p.demoUrl),
  ].slice(0, 3);

  const vid = video?.videoUrl ? youtubeId(video.videoUrl) : undefined;

  return (
    <section aria-labelledby="showcase-title" className="relative overflow-hidden py-16 lg:py-24">
      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-2 lg:gap-10">
        {/* Visual */}
        <div aria-hidden="true" className="relative mx-auto h-[380px] w-full max-w-[540px] [perspective:1600px] sm:h-[560px]">
          <motion.div
            className="absolute left-[6%] top-[10%] w-[44%] max-w-[230px]"
            style={{ transformStyle: "preserve-3d" }}
            initial={reduce ? false : { opacity: 0, x: -50, rotateY: 40, rotateZ: -14 }}
            whileInView={{ opacity: 1, x: 0, rotateY: 22, rotateX: 8, rotateZ: -8 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          >
            <Phone><BookingScreen /></Phone>
          </motion.div>
          <motion.div
            className="absolute right-[6%] top-[4%] w-[46%] max-w-[240px]"
            style={{ transformStyle: "preserve-3d" }}
            initial={reduce ? false : { opacity: 0, x: 50, rotateY: -40, rotateZ: 14 }}
            whileInView={{ opacity: 1, x: 0, rotateY: -20, rotateX: 6, rotateZ: 6 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.9, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          >
            <Phone tone="silver"><DashboardScreen /></Phone>
          </motion.div>
          <Tag className="left-[2%] top-[12%]" delay={0.4}>Web Development</Tag>
          <Tag className="right-[0%] top-[36%]" delay={0.55}>Mobile App Development</Tag>
          <Tag className="left-[4%] top-[66%]" delay={0.7}>Custom Software</Tag>
        </div>

        {/* Copy, counters, demos */}
        <div className="min-w-0">
          <h2 id="showcase-title" className="text-[clamp(1.75rem,2.6vw,2.5rem)] font-extrabold leading-tight">Apps and platforms, built to be used</h2>
          <p className="mt-4 max-w-[48ch] text-lg leading-relaxed text-[hsl(var(--ink-soft))]">
            We design and build mobile apps, websites and the admin software behind them, then publish them on the Play Store and App Store.
          </p>

          {stats.length > 0 && (
            <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-6 border-y border-[hsl(var(--thread))] py-6 sm:grid-cols-4">
              {stats.map((s) => (
                <div key={s.label} className="flex flex-col">
                  <dt className="text-sm text-[hsl(var(--ink-soft))]">{s.label}</dt>
                  <dd className="order-first text-3xl font-bold tracking-tight" style={{ fontFamily: '"Inter", system-ui, sans-serif' }}><CountUp to={s.value} />+</dd>
                </div>
              ))}
            </dl>
          )}

          {demos.length > 0 && (
            <ul className="mt-8 grid grid-cols-1 gap-3">
              {demos.map((p) => {
                return (
                  <li key={p._id} className="flex min-w-0 items-center gap-3 sm:gap-4 rounded-2xl border border-[hsl(var(--thread))] bg-white p-3 pr-4 transition-shadow hover:shadow-[0_14px_30px_-22px_rgba(1,1,16,0.35)]">
                    {p.image?.url ? <img src={p.image.url} alt="" loading="lazy" className="h-14 w-14 shrink-0 rounded-xl object-cover" /> : <span className="h-14 w-14 shrink-0 rounded-xl bg-[hsl(var(--sky))]" />}
                    <div className="min-w-0 flex-1">
                      <Link to={`/projects/${p.slug || p._id}`} className="block truncate font-semibold hover:underline">{p.title}</Link>
                      {p.category && <p className="truncate text-sm text-[hsl(var(--ink-soft))]">{p.category}</p>}
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      {p.videoUrl && (
                        <button type="button" onClick={() => setVideo(p)} aria-label={`Watch ${p.title} demo`} className={linkBtn + " border-[#111] bg-[#111] text-white hover:bg-[#111] hover:opacity-90"}>
                          <Play className="h-4 w-4 fill-current" aria-hidden="true" /><span className="hidden lg:inline">Demo</span>
                        </button>
                      )}
                      {p.playStoreUrl && (
                        <a href={p.playStoreUrl} target="_blank" rel="noopener noreferrer" aria-label={`${p.title} on Google Play`} className={linkBtn}>
                          <SiGoogleplay className="h-4 w-4" aria-hidden="true" /><span className="hidden lg:inline">Google Play</span>
                        </a>
                      )}
                      {p.appStoreUrl && (
                        <a href={p.appStoreUrl} target="_blank" rel="noopener noreferrer" aria-label={`${p.title} on the App Store`} className={linkBtn}>
                          <SiAppstore className="h-4 w-4" aria-hidden="true" /><span className="hidden lg:inline">App Store</span>
                        </a>
                      )}
                      {p.demoUrl && (
                        <a href={p.demoUrl} target="_blank" rel="noopener noreferrer" aria-label={`Visit the ${p.title} website`} className={linkBtn}>
                          <Globe className="h-4 w-4" aria-hidden="true" /><span className="hidden lg:inline">Website</span>
                        </a>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      <Dialog open={!!video} onOpenChange={(o) => !o && setVideo(null)}>
        <DialogContent className="max-w-4xl overflow-hidden p-0">
          <DialogTitle className="sr-only">{video?.title} demo</DialogTitle>
          {video?.videoUrl && (vid ? (
            <iframe className="aspect-video w-full" src={`https://www.youtube-nocookie.com/embed/${vid}?autoplay=1&rel=0`} title={`${video.title} demo`} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen />
          ) : (
            <video className="aspect-video w-full bg-black" src={video.videoUrl} controls autoPlay playsInline />
          ))}
        </DialogContent>
      </Dialog>
    </section>
  );
}
