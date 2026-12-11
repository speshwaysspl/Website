// Smaller Home sections fed by real data: testimonials, FAQ, latest blog posts, careers teaser.
import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Plus, Quote } from "lucide-react";
import api from "@/lib/api";
import { faqs } from "@/lib/faq-data";
import { getOptimizedImageUrl } from "@/lib/utils";

const H2 = "text-[clamp(1.75rem,2.6vw,2.5rem)] font-extrabold leading-tight";
const rise = (reduce: boolean | null, k = 0) => ({
  initial: reduce ? false : ({ opacity: 0, y: 16 } as const),
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-60px" },
  transition: { duration: 0.5, delay: k * 0.08, ease: [0.16, 1, 0.3, 1] as const },
});

/* ── Client testimonials: hidden until real ones are added in the admin ── */
type Testimonial = { _id: string; name: string; role: string; content: string; image?: string };
export function Testimonials() {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const { data = [] } = useQuery({
    queryKey: ["testimonials"],
    queryFn: () => api.get("/testimonials").then((r) => (Array.isArray(r.data) ? r.data : []) as Testimonial[]),
  });
  if (data.length === 0) return null;
  const t = data[i % data.length];
  const go = (d: number) => setI((v) => (v + d + data.length) % data.length);

  return (
    <section aria-labelledby="reviews-title" className="py-16 lg:py-24">
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
        <h2 id="reviews-title" className={H2}>What our clients say</h2>
        <div className="relative mt-10 rounded-3xl border border-[hsl(var(--thread))] bg-gradient-to-b from-[hsl(var(--sky-soft))] to-white px-6 py-10 sm:px-14 sm:py-14">
          <Quote className="mx-auto h-9 w-9 text-[hsl(var(--indigo))]" aria-hidden="true" />
          <AnimatePresence mode="wait" initial={false}>
            <motion.figure key={t._id} initial={reduce ? { opacity: 0 } : { opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} aria-live="polite">
              <blockquote className="mx-auto mt-6 max-w-[60ch] text-xl leading-relaxed sm:text-2xl">“{t.content}”</blockquote>
              <figcaption className="mt-8 flex items-center justify-center gap-3">
                {t.image ? <img src={t.image} alt="" className="h-12 w-12 rounded-full object-cover" /> : <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[hsl(var(--sky))] font-bold text-[hsl(var(--indigo))]">{t.name[0]}</span>}
                <span className="text-left"><span className="block font-bold">{t.name}</span><span className="block text-sm text-[hsl(var(--ink-soft))]">{t.role}</span></span>
              </figcaption>
            </motion.figure>
          </AnimatePresence>
          {data.length > 1 && (
            <div className="mt-8 flex justify-center gap-3">
              <button type="button" onClick={() => go(-1)} aria-label="Previous testimonial" className="flex h-11 w-11 items-center justify-center rounded-full border border-[hsl(var(--thread))] bg-white hover:bg-[hsl(var(--sky-soft))]"><ChevronLeft className="h-5 w-5" /></button>
              <button type="button" onClick={() => go(1)} aria-label="Next testimonial" className="flex h-11 w-11 items-center justify-center rounded-full border border-[hsl(var(--thread))] bg-white hover:bg-[hsl(var(--sky-soft))]"><ChevronRight className="h-5 w-5" /></button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/* ── FAQ: top client questions from the shared FAQ data ──
   Stacked cards on a dark frame; the open answer appears as a reply from Speshway. */
export function HomeFAQ() {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState<number | null>(0);
  const items = faqs.filter((f) => f.category !== "trust").slice(0, 6);
  return (
    <section aria-labelledby="home-faq-title" className="py-16 lg:py-24">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <h2 id="home-faq-title" className="text-[clamp(2.5rem,5vw,4.5rem)] font-extrabold leading-[1.02] tracking-[-0.035em]">Questions clients ask.</h2>
          <p className="mt-6 max-w-[38ch] text-lg leading-relaxed text-[hsl(var(--ink-soft))]">Straight answers before you get in touch. Still have a question? Talk to our team.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/contact" className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-[#111] px-6 font-medium text-white transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111]">Ask us a question <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            <Link to="/faq" className="inline-flex min-h-[46px] items-center gap-2 rounded-full border border-[hsl(var(--thread))] px-6 font-medium transition-colors hover:border-[#111]">See all questions</Link>
          </div>
        </div>

        <ul className="space-y-5">
          {items.map((f, k) => {
            const isOpen = open === k;
            return (
              <motion.li key={f.question} {...rise(reduce, k % 3)} className="rounded-[34px] border border-[#e4e4e0] bg-[#efefec] p-[7px]">
                {/* Dark frame */}
                <div className="overflow-hidden rounded-[28px] bg-[#161616] bg-[radial-gradient(rgba(255,255,255,0.05)_1px,transparent_1px)] [background-size:4px_4px]">
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div id={`faq-a-${k}`} role="region" initial={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }} className="overflow-hidden">
                        <div className="mx-4 mt-4 -mb-3 rounded-t-[20px] border-2 border-b-0 border-[hsl(var(--sky))] bg-white px-6 pb-9 pt-5 sm:mx-5 sm:mt-5">
                          <p className="flex items-center gap-2.5 text-[15px] font-bold">
                            <img src="/logo.png" alt="" className="h-9 w-9 rounded-full border border-[hsl(var(--thread))] bg-white object-contain p-1" />
                            Speshway team
                          </p>
                          <p className="mt-3 max-w-[65ch] text-base leading-relaxed text-[hsl(var(--ink-soft))]">{f.answer}</p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Light card with folder tab */}
                  <div className="relative mt-[30px] rounded-b-[28px] rounded-tr-[24px] bg-[#f5f5f3]">
                    <div aria-hidden="true" className="pointer-events-none absolute -top-[22px] left-0 flex h-[22px] w-[52%] max-w-[300px] text-[#f5f5f3]">
                      <span className="h-full flex-1 rounded-tl-[24px] bg-current" />
                      <svg viewBox="0 0 64 22" preserveAspectRatio="none" className="-ml-px h-full w-16 shrink-0 fill-current"><path d="M0 0C24 0 30 22 64 22H0Z" /></svg>
                    </div>
                    <h3>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`faq-a-${k}`}
                        onClick={() => setOpen(isOpen ? null : k)}
                        className="group relative flex min-h-[88px] w-full items-center gap-5 rounded-b-[28px] px-5 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[hsl(var(--indigo))] sm:gap-8 sm:px-7"
                      >
                        <span className="tabular min-w-[2.6em] shrink-0 text-2xl font-extrabold leading-none tracking-normal sm:text-[1.9rem]" aria-hidden="true">{String(k + 1).padStart(2, "0")}</span>
                        <span className="min-w-0 flex-1 text-lg font-semibold leading-snug sm:text-xl">{f.question}</span>
                        <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full transition-colors duration-300 sm:h-14 sm:w-14 ${isOpen ? "bg-[hsl(var(--sky))] text-[hsl(var(--indigo))]" : "bg-[#111] text-white group-hover:bg-[#333]"}`}>
                          <Plus className={`h-5 w-5 transition-transform duration-300 ${isOpen ? "rotate-45" : ""}`} aria-hidden="true" />
                        </span>
                      </button>
                    </h3>
                  </div>
                </div>
              </motion.li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ── Latest blog posts ── */
type Post = { _id: string; slug?: string; title: string; description?: string; category?: string; date?: string; image?: { url?: string } };
export function LatestPosts() {
  const reduce = useReducedMotion();
  const { data = [], isLoading, isError } = useQuery({
    queryKey: ["gallery", "latest3"],
    queryFn: () => api.get("/gallery?limit=3").then((r) => (Array.isArray(r.data) ? r.data : r.data?.data || []).slice(0, 3) as Post[]),
  });
  if (isError || (!isLoading && data.length === 0)) return null;
  return (
    <section aria-labelledby="posts-title" className="py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 id="posts-title" className={H2}>Latest from our blog</h2>
          <Link to="/blog" className="inline-flex min-h-[44px] items-center gap-2 font-semibold text-[hsl(var(--indigo))] hover:underline">All articles <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
        </div>
        <motion.div {...rise(reduce)} className="-mx-4 mt-10 flex snap-x snap-mandatory scroll-pl-4 gap-4 overflow-x-auto px-4 pb-6 pt-1 sm:scroll-pl-6 [scrollbar-width:none] sm:-mx-6 sm:px-6 md:mx-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden">
          {isLoading
            ? [0, 1, 2].map((k) => <div key={k} className="h-80 w-[82vw] max-w-[340px] shrink-0 md:w-auto md:max-w-none animate-pulse rounded-2xl bg-[hsl(var(--sky-soft))]" />)
            : data.map((p) => {
                const date = p.date && new Date(p.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
                return (
                  <article key={p._id} className="flex w-[82vw] max-w-[340px] shrink-0 snap-start md:w-auto md:max-w-none">
                    <Link to={`/blog/${p.slug || p._id}`} className="group flex w-full flex-col rounded-[24px] border border-[hsl(var(--thread))] bg-white p-2 shadow-[0_18px_40px_-30px_rgba(0,0,0,0.35)] transition-shadow duration-300 hover:shadow-[0_24px_50px_-28px_rgba(0,0,0,0.4)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[hsl(var(--indigo))]">
                      <div className="relative aspect-[16/10] overflow-hidden rounded-[18px] bg-[hsl(var(--sky-soft))]">
                        {p.image?.url && <img src={getOptimizedImageUrl(p.image.url)} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]" />}
                        {p.category && <span className="absolute left-3 top-3 max-w-[80%] truncate rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[hsl(var(--ink))]">{p.category}</span>}
                      </div>
                      <div className="flex flex-1 flex-col px-3 pb-3 pt-4">
                        {date && <p className="tabular text-sm text-[hsl(var(--ink-soft))]">{date}</p>}
                        <h3 className="mt-1.5 line-clamp-2 min-h-[2lh] text-lg font-bold leading-snug">{p.title}</h3>
                        <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-[15px] font-semibold text-[hsl(var(--indigo))]">
                          Read article <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                        </span>
                      </div>
                    </Link>
                  </article>
                );
              })}
        </motion.div>
      </div>
    </section>
  );
}

/* ── Careers teaser: live open-role count ── */
export function CareersTeaser() {
  const reduce = useReducedMotion();
  const { data: jobs = [], isSuccess } = useQuery({
    queryKey: ["jobs", "open"],
    queryFn: () => api.get("/jobs?status=open").then((r) => (Array.isArray(r.data) ? r.data : r.data?.data || []) as { _id: string }[]),
  });
  const n = jobs.length;
  return (
    <section aria-label="Careers" className="px-4 pb-16 sm:px-6 lg:pb-24">
      <motion.div {...rise(reduce)} className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 rounded-3xl bg-[#0d1b22] p-8 text-white sm:p-10 md:flex-row md:items-center">
        <div>
          <p className="flex items-center gap-2 text-sm font-medium text-[#8fc2db]">
            {isSuccess && n > 0 && <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:animate-none" /><span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" /></span>}
            {isSuccess ? (n > 0 ? `We're hiring · ${n} open ${n === 1 ? "role" : "roles"}` : "Careers at Speshway") : "Careers at Speshway"}
          </p>
          <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">Build products with our Hyderabad team</h2>
          <p className="mt-2 max-w-[52ch] text-white/70">
            {isSuccess && n === 0 ? "No open roles right now. Send your resume and we'll reach out when one fits." : "Work on real apps and platforms at T-Hub. We never charge candidates any fee."}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to={n > 0 ? "/career" : "/send-resume"} className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-white px-6 font-medium text-[#111] transition-opacity hover:opacity-90">
            {n > 0 ? "View open roles" : "Send your resume"} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link to="/fraud-notice" className="inline-flex min-h-[46px] items-center rounded-full border border-white/25 px-6 font-medium transition-colors hover:bg-white/10">Verify a job offer</Link>
        </div>
      </motion.div>
    </section>
  );
}
