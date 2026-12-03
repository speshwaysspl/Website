// Recent work as an orbit carousel (after 21st.dev "dish-orbit-carousel" by kedhareswer):
// the section pins while you scroll; each project image swings out along an orbit as the
// next swings in, the two-weight title wipes in, an info card follows, and a colour band
// behind the orbit morphs between the site palette. GSAP ScrollTrigger (synced with Lenis).
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { getOptimizedImageUrl } from "@/lib/utils";
import { btn, Skeleton } from "@/components/loom/Page";

gsap.registerPlugin(ScrollTrigger);

type Project = { _id: string; slug?: string; title: string; category?: string; technologies?: string[]; image?: { url?: string } };

/** "VEXA – Premium Men’s Streetwear" → name "VEXA", sub "Premium Men’s Streetwear". */
function splitTitle(raw: string) {
  const t = raw.replace(/\s*Project Description\s*$/i, "").trim();
  const m = t.match(/^(.+?)\s*[–—-]\s*(.+)$/);
  return m ? { name: m[1].trim(), sub: m[2].trim() } : { name: t, sub: "" };
}

// Band colours cycle through the site palette (sky, peach, teal-light, amber-light).
const BANDS = ["#CBE7F6", "#FBE6CC", "#CFE5E2", "#F6DDA6", "#DCE9F7", "#F3D9C4"];
const STEP = 62; // degrees between neighbouring items on the orbit

export default function RecentWork({ projects, loading, error }: { projects?: Project[]; loading: boolean; error: boolean }) {
  const items = (projects || []).filter((p) => p.image?.url).slice(0, 3);
  const sectionRef = useRef<HTMLElement>(null);
  const orbitRefs = useRef<(HTMLDivElement | null)[]>([]);
  const bandRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [reduce, setReduce] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce), (max-width: 1023px)");
    setReduce(mq.matches);
    const on = () => setReduce(mq.matches);
    mq.addEventListener("change", on);
    return () => mq.removeEventListener("change", on);
  }, []);

  useLayoutEffect(() => {
    if (reduce || items.length < 2 || !sectionRef.current) return;
    const n = items.length;
    const place = (p: number) => {
      orbitRefs.current.forEach((el, i) => {
        if (!el) return;
        const d = i - p;
        const angle = d * STEP;
        const vis = Math.max(0, 1 - Math.abs(d) * 0.9);
        gsap.set(el, { rotate: angle, opacity: vis, zIndex: 100 - Math.round(Math.abs(d) * 10) });
        const img = el.firstElementChild as HTMLElement | null;
        if (img) gsap.set(img, { rotate: -angle, scale: 1 - Math.min(1, Math.abs(d)) * 0.25 });
      });
      const idx = Math.max(0, Math.min(n - 1, Math.round(p)));
      setActive((a) => (a === idx ? a : idx));
      if (bandRef.current) {
        const lo = Math.floor(p);
        const t = p - lo;
        const c = gsap.utils.interpolate(BANDS[lo % BANDS.length], BANDS[(lo + 1) % BANDS.length], t);
        bandRef.current.style.backgroundColor = c;
      }
    };
    place(0);
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: "top top",
        end: () => "+=" + window.innerHeight * (n - 1) * 0.85,
        pin: true,
        scrub: 0.6,
        snap: { snapTo: 1 / (n - 1), duration: { min: 0.2, max: 0.5 }, ease: "power2.out" },
        onUpdate: (self) => place(self.progress * (n - 1)),
      });
    }, sectionRef);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduce, items.map((p) => p._id).join("|")]);

  const header = (
    <div className="flex flex-wrap items-end justify-between gap-6">
      <h2 id="work-title" className="text-[clamp(1.75rem,2.6vw,2.5rem)] font-extrabold leading-[1.04]">Recent work</h2>
      <Link to="/projects" className={btn.outline}>All projects <ArrowRight className="h-4 w-4" /></Link>
    </div>
  );

  if (loading || error || items.length === 0) {
    return (
      <section aria-labelledby="work-title" className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          {header}
          {loading && <Skeleton className="mt-12 h-[420px] rounded-3xl" />}
          {error && !loading && <p className="mt-12 text-[hsl(var(--ink-soft))]">Projects couldn't load right now. <Link to="/projects" className="font-semibold text-[hsl(var(--ink))] underline">Open the projects page</Link>.</p>}
          {!loading && !error && items.length === 0 && <p className="mt-12 text-[hsl(var(--ink-soft))]">New case studies are on the way.</p>}
        </div>
      </section>
    );
  }

  // Reduced motion or phones/tablets (pinned layout does not fit): a static grid.
  if (reduce) {
    return (
      <section aria-labelledby="work-title" className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          {header}
          <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((p) => {
              const { name, sub } = splitTitle(p.title);
              return (
                <li key={p._id}>
                  <Link to={`/projects/${p.slug || p._id}`} className="block">
                    <img src={getOptimizedImageUrl(p.image?.url)} alt="" loading="lazy" className="mx-auto aspect-square w-full max-w-[320px] rounded-full border-[6px] border-white object-cover shadow-[0_24px_50px_-25px_rgba(0,0,0,0.45)]" />
                    <h3 className="mt-5 text-xl font-extrabold">{name}</h3>
                    {sub && <p className="mt-1 text-[15px] text-[hsl(var(--ink-soft))]">{sub}</p>}
                    <p className="mt-2 text-sm text-[hsl(var(--ink-soft))]">{[p.category, (p.technologies || []).slice(0, 3).join(", ")].filter(Boolean).join(" · ")}</p>
                    <span className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 font-semibold">View case study <ArrowUpRight className="h-4 w-4" /></span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>
    );
  }

  const cur = items[active];
  const { name, sub } = splitTitle(cur.title);

  return (
    <section ref={sectionRef} aria-labelledby="work-title" className="relative h-[100svh] overflow-hidden bg-white">
      <div className="mx-auto flex h-full max-w-7xl flex-col px-4 pt-24 sm:px-6 lg:pt-28">
        {header}

        <div className="relative mt-6 grid flex-1 items-center gap-6 pb-8 lg:grid-cols-12 lg:gap-10">
          {/* Text: wiping two-weight title + info card */}
          <div className="relative z-10 order-2 lg:order-1 lg:col-span-5">
            <p className="tabular text-sm font-medium text-[hsl(var(--ink-soft))]">
              {String(active + 1).padStart(2, "0")} / {String(items.length).padStart(2, "0")}
            </p>
            <h3 key={cur._id} className="orbit-wipe mt-2 text-[clamp(1.75rem,2.8vw,2.5rem)] leading-[0.98] tracking-[-0.03em]">
              <span className="block font-extrabold">{name}</span>
              {sub && <span className="mt-2 block text-[clamp(1rem,1.3vw,1.2rem)] font-light leading-snug tracking-[-0.01em] text-[hsl(var(--ink-soft))]">{sub}</span>}
            </h3>
            <div key={cur._id + "-card"} className="orbit-card mt-6 max-w-md rounded-2xl border border-[hsl(var(--thread))] bg-white/90 p-5 shadow-[0_18px_40px_-28px_rgba(0,0,0,0.35)]">
              <dl className="grid grid-cols-2 gap-4 text-sm">
                <div><dt className="text-[hsl(var(--ink-soft))]">Category</dt><dd className="mt-1 font-medium">{cur.category || "—"}</dd></div>
                <div><dt className="text-[hsl(var(--ink-soft))]">Built with</dt><dd className="mt-1 font-medium">{(cur.technologies || []).slice(0, 3).join(", ") || "—"}</dd></div>
              </dl>
              <Link to={`/projects/${cur.slug || cur._id}`} className={`${btn.primary} mt-5 h-11 text-[15px]`}>
                View case study <ArrowUpRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Orbit: items rotate about a pivot below-right; the band morphs behind */}
          <div className="relative order-1 h-[38svh] lg:order-2 lg:col-span-7 lg:h-full">
            <div ref={bandRef} aria-hidden="true" className="absolute inset-x-[-20%] top-1/2 h-[46%] -translate-y-1/2 -rotate-6 rounded-[40px] transition-none" style={{ backgroundColor: BANDS[0] }} />
            <div className="absolute left-1/2 top-1/2" style={{ width: 0, height: 0 }}>
              {items.map((p, i) => (
                <div
                  key={p._id}
                  ref={(el) => (orbitRefs.current[i] = el)}
                  className="absolute left-0 top-0 will-change-transform"
                  style={{ transformOrigin: "0 min(110vh, 1100px)", transform: `rotate(${i * STEP}deg)`, opacity: i === 0 ? 1 : 0 }}
                  aria-hidden={i !== active}
                >
                  <div className="aspect-square w-[min(30svh,62vw,420px)] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-full border-[6px] border-white shadow-[0_30px_60px_-25px_rgba(0,0,0,0.5)] lg:w-[min(40svh,32vw,440px)]">
                    <img src={getOptimizedImageUrl(p.image?.url)} alt={i === active ? splitTitle(p.title).name : ""} className="h-full w-full object-cover" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        <p className="pb-6 text-center text-xs text-[hsl(var(--ink-soft))]">Scroll to browse projects</p>
      </div>
    </section>
  );
}
