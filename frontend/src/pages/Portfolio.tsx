import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useQuery } from "@tanstack/react-query";
import { motion, useReducedMotion } from "motion/react";
import { ArrowRight, ArrowUpRight, Globe, MapPin, MonitorPlay, Search, Smartphone, BadgeCheck } from "lucide-react";
import { SiAppstore, SiGoogleplay } from "react-icons/si";
import api from "@/lib/api";
import { getOptimizedImageUrl } from "@/lib/utils";
import { SEO_KEYWORDS } from "@/lib/seo-utils";
import InternalLinks from "@/components/InternalLinks";
import { LoomPage, GradientHeader, btn, StateMessage } from "@/components/loom/Page";

/** "VEXA – Premium Men's Streetwear" → name + subtitle. */
function splitTitle(raw: string) {
  const t = (raw || "").replace(/\s*Project Description\s*$/i, "").trim();
  const m = t.match(/^(.+?)\s*[–—-]\s*(.+)$/);
  return m ? { name: m[1].trim(), sub: m[2].trim() } : { name: t, sub: "" };
}

// Clean industry groups derived from each project's title + category.
const INDUSTRIES: { id: string; label: string; match: RegExp }[] = [
  { id: "hospitality", label: "Hospitality & travel", match: /hotel|stay|tour|travel|bus|bike|rental|ride|event/i },
  { id: "commerce", label: "E-commerce & retail", match: /e-?commerce|ecom|saree|streetwear|marketplace|clothing|collection|vendor/i },
  { id: "health", label: "Healthcare & wellness", match: /health|hospital|hms|hospozen|fitness|gym|salon/i },
  { id: "food", label: "Food & restaurants", match: /food|restaurant/i },
  { id: "business", label: "Business software", match: /hr|hrms|fleet|lms|learn|edtech|erp|crm/i },
];
const industryLabel = (p: any) => INDUSTRIES.find((g) => g.match.test(`${p.title} ${p.category}`))?.label ?? "Software";
const industryOf = (p: any) => INDUSTRIES.find((g) => g.match.test(`${p.title} ${p.category}`))?.id ?? "other";

const Portfolio = () => {
  const reduce = useReducedMotion();
  const { data: projectsData, isLoading } = useQuery({
    queryKey: ["portfolios"],
    queryFn: () => api.get("/portfolios").then((res) => res.data),
  });

  const fallbackProjects = [
    {
      _id: 'default-1',
      title: "Enterprise E-commerce Platform",
      description: "A highly scalable custom e-commerce engine developed to handle over 100k daily active sessions. Built with modern micro-frontend setups and integrated with AWS cloud infrastructure for rapid, reliable delivery.",
      category: "Web Development",
      technologies: ["React.js", "Node.js", "MongoDB", "AWS DevOps"],
      status: "completed",
      features: ["Custom Inventory Engine", "Multi-gate Checkout Integration", "Sub-second Static Page Generation", "Dynamic User Analytics"],
      image: { url: "https://images.unsplash.com/photo-1618761714954-0b8cd0026356?auto=format&fit=crop&q=80&w=800" }
    },
    {
      _id: 'default-2',
      title: "FinTech Banking Application",
      description: "A secure, biometric-protected mobile finance and asset tracking application built for global markets. Encoded using industry-standard banking encryption protocols and Flutter interfaces.",
      category: "Mobile App Development",
      technologies: ["Flutter", "Firebase", "Stripe API", "Node.js"],
      status: "completed",
      features: ["Biometric Login Vault", "Real-Time Ledger System", "Instant Push Transaction pipelines", "Cross-Platform Optimization"],
      image: { url: "https://images.unsplash.com/photo-1555774698-0b77e0d5fac6?auto=format&fit=crop&q=80&w=800" }
    },
    {
      _id: 'default-3',
      title: "AI-Powered BI Analytics Suite",
      description: "An advanced business intelligence dashboard incorporating machine learning scripts to analyze multi-million row SQL database states and return clean predictive trend forecasts.",
      category: "AI & Data Science",
      technologies: ["Python", "TensorFlow", "React.js", "PostgreSQL"],
      status: "completed",
      features: ["Automated Forecasting Scripts", "High-Volume SQL Queries", "Interactive Chart dashboards", "Dynamic Alert Notifications"],
      image: { url: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=800" }
    },
    {
      _id: 'default-4',
      title: "Cloud Devops Automation Suite",
      description: "An automated multi-region deployment automation and cluster management setup built to simplify scalable staging workflows and prevent server downtime during rolling releases.",
      category: "Cloud & DevOps",
      technologies: ["AWS", "Docker", "Kubernetes", "CI/CD Pipeline"],
      status: "completed",
      features: ["Rolling Release setups", "Auto-Scaling cluster bounds", "VPC Security Boundaries", "Kubernetes Log Aggregation"],
      image: { url: "https://images.unsplash.com/photo-1618401471353-b98aedd07871?auto=format&fit=crop&q=80&w=800" }
    }
  ];

  // Shown while loading or if the API fails, so /projects is never a near-empty page (Soft 404).
  const live: any[] = Array.isArray(projectsData) && projectsData.length > 0 ? projectsData : [];
  const projects: any[] = live.length > 0 ? live : isLoading ? [] : fallbackProjects;
  const isReal = live.length > 0;

  const [tab, setTab] = useState("all");
  const [q, setQ] = useState("");

  const tabs = useMemo(() => {
    const counts: Record<string, number> = {};
    projects.forEach((p) => { const k = industryOf(p); counts[k] = (counts[k] || 0) + 1; });
    return [
      { id: "all", label: "All work", n: projects.length },
      ...INDUSTRIES.filter((g) => counts[g.id]).map((g) => ({ id: g.id, label: g.label, n: counts[g.id] })),
      ...(counts.other ? [{ id: "other", label: "Other", n: counts.other }] : []),
    ];
  }, [projects]);

  const shown = projects.filter((p) => {
    const s = q.trim().toLowerCase();
    return (tab === "all" || industryOf(p) === tab) && (!s || `${p.title} ${p.category} ${(p.technologies || []).join(" ")}`.toLowerCase().includes(s));
  });

  const withDemo = live.filter((p) => p.demoUrl).length;
  const withStore = live.filter((p) => p.playStoreUrl || p.appStoreUrl).length;

  return (
    <LoomPage>
                  <Helmet>
        <title>Projects | {SEO_KEYWORDS.seoTitles[0]} | Speshway Solutions Portfolio</title>
        <meta name="description" content={`Explore our portfolio featuring ${SEO_KEYWORDS.seoTitles[0]}, app development, and software solutions by Speshway Solutions, the best IT company in Hyderabad.`} />
        <meta name="keywords" content={[
          ...SEO_KEYWORDS.seoTitles,
          ...SEO_KEYWORDS.primary,
          ...SEO_KEYWORDS.seoKeywords,
          ...SEO_KEYWORDS.highRanking,
          "Speshway projects",
          "case studies",
          "software solutions",
          "client success",
          "web development portfolio",
          "app development projects",
          "SEO_KEYWORDS"
        ].join(", ")} />
        <link rel="canonical" href="https://speshway.com/projects" />
        <meta property="og:title" content="Projects | Speshway Solutions | Web & App Development Portfolio" />
        <meta property="og:description" content="See how we deliver reliable, scalable, and secure solutions in Hyderabad." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://speshway.com/projects" />
        <meta property="og:image" content="https://speshway.com/logo.png" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          "itemListElement": [
            { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://speshway.com/" },
            { "@type": "ListItem", "position": 2, "name": "Projects", "item": "https://speshway.com/projects" }
          ]
        })}</script>
      </Helmet>

      <GradientHeader
        title="Products we've designed, built and shipped."
        intro="Real platforms running for real businesses: booking systems, stores, healthcare and business software. Open any case study, or try the live product yourself."
      >
        <div className="flex flex-wrap gap-3">
          <Link to="/contact" className={btn.primary}>Start a project <ArrowRight className="h-4 w-4" /></Link>
          <a href="#work" className={btn.outline}>Browse the work</a>
        </div>
        <dl className="mt-10 grid max-w-3xl gap-3 sm:grid-cols-3">
          {[
            { Icon: BadgeCheck, value: isReal ? `${live.length} projects` : "Case studies", label: "Published on this page" },
            { Icon: MonitorPlay, value: isReal ? `${withDemo} live demos` : "Live demos", label: "Try the working product" },
            { Icon: MapPin, value: "T-Hub, Hyderabad", label: "Registered company office" },
          ].map(({ Icon, value, label }) => (
            <div key={label} className="flex items-center gap-3 rounded-2xl bg-white/75 p-4">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[hsl(var(--sky-soft))] text-[hsl(var(--indigo))]"><Icon className="h-5 w-5" aria-hidden="true" /></span>
              <div className="min-w-0"><dt className="sr-only">{label}</dt><dd className="text-[15px] font-semibold">{value}</dd><dd className="text-xs text-[#45545e]">{label}</dd></div>
            </div>
          ))}
        </dl>
      </GradientHeader>

      <section id="work" className="scroll-mt-28 py-14 lg:py-20" aria-label="Projects">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          {/* Filters + search */}
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div role="tablist" aria-label="Filter by industry" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  role="tab"
                  aria-selected={tab === t.id}
                  onClick={() => setTab(t.id)}
                  className={`inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors ${
                    tab === t.id ? "border-transparent bg-[#111] text-white" : "border-[hsl(var(--thread))] bg-white hover:border-[hsl(var(--ink)/0.3)]"
                  }`}
                >
                  {t.label}
                  <span className={`tabular rounded-full px-1.5 text-xs ${tab === t.id ? "bg-white/20" : "bg-[hsl(var(--sky-soft))] text-[hsl(var(--indigo))]"}`}>{t.n}</span>
                </button>
              ))}
            </div>
            <label className="relative lg:w-72">
              <span className="sr-only">Search projects</span>
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[hsl(var(--ink-soft))]" aria-hidden="true" />
              <input value={q} onChange={(e) => setQ(e.target.value)} type="search" placeholder="Search by name or tech" className="h-10 w-full rounded-full border border-[hsl(var(--thread))] bg-white pl-10 pr-4 text-sm focus:border-[hsl(var(--indigo))] focus:outline-none" />
            </label>
          </div>

          {isLoading && projects.length === 0 ? (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
              {[0, 1, 2, 3, 4, 5].map((i) => <div key={i} className="aspect-[4/5] animate-pulse rounded-2xl bg-[hsl(var(--sky-soft))]" />)}
            </div>
          ) : shown.length === 0 ? (
            <div className="mt-10"><StateMessage>No projects match that search. <button onClick={() => { setQ(""); setTab("all"); }} className="font-semibold text-[hsl(var(--ink))] underline">Show all work</button></StateMessage></div>
          ) : (
            <ul className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {shown.map((p, i) => {
                const { name, sub } = splitTitle(p.title);
                const href = `/projects/${p.slug || p._id}`;
                const links = [
                  p.demoUrl && { href: p.demoUrl, label: "Website", icon: <Globe className="h-4 w-4" aria-hidden="true" /> },
                  p.playStoreUrl && { href: p.playStoreUrl, label: "Google Play", icon: <SiGoogleplay className="h-3.5 w-3.5" aria-hidden="true" /> },
                  p.appStoreUrl && { href: p.appStoreUrl, label: "App Store", icon: <SiAppstore className="h-4 w-4" aria-hidden="true" /> },
                ].filter(Boolean) as { href: string; label: string; icon: React.ReactNode }[];
                const Wrap = ({ children, className }: { children: React.ReactNode; className?: string }) =>
                  isReal ? <Link to={href} className={className}>{children}</Link> : <div className={className}>{children}</div>;
                return (
                  <motion.li
                    key={p._id}
                    initial={reduce ? false : { opacity: 0, y: 24 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-8% 0px" }}
                    transition={{ duration: 0.5, delay: (i % 3) * 0.06, ease: [0.16, 1, 0.3, 1] }}
                  >
                    <article className="group flex h-full min-w-0 flex-col rounded-[28px] border border-[hsl(var(--thread))] bg-white p-2 transition-[box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-[0_34px_64px_-36px_rgba(1,1,16,0.45)] motion-reduce:hover:translate-y-0">
                      <Wrap className="relative block overflow-hidden rounded-[22px] bg-[hsl(var(--sky-soft))]">
                        <img src={getOptimizedImageUrl(p.image?.url)} alt="" loading={i < 3 ? "eager" : "lazy"} className="aspect-[16/11] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]" />
                        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/25 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                        <span className="absolute left-3 top-3 inline-flex items-center rounded-full bg-white/90 px-3 py-1 text-xs font-semibold shadow-sm backdrop-blur-sm">{industryLabel(p)}</span>
                        {p.demoUrl && (
                          <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-[#111]/85 px-2.5 py-1 text-xs font-semibold text-white shadow-sm backdrop-blur-sm">
                            <span className="relative flex h-1.5 w-1.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70 motion-reduce:animate-none" /><span className="relative h-1.5 w-1.5 rounded-full bg-emerald-400" /></span> Live
                          </span>
                        )}
                      </Wrap>

                      <div className="flex min-w-0 flex-1 flex-col px-4 pb-3 pt-5">
                        <h2 className="text-xl font-bold leading-snug"><Wrap className="hover:underline">{name}</Wrap></h2>
                        <p className="mt-1 line-clamp-2 text-[15px] leading-relaxed text-[hsl(var(--ink-soft))]">{sub || p.category}</p>

                        {Array.isArray(p.technologies) && p.technologies.length > 0 && (
                          <p className="mt-3 truncate text-[13px] text-[hsl(var(--ink-soft))]" title={p.technologies.join(", ")}>
                            <span className="font-medium text-[hsl(var(--ink))]">Built with</span> {p.technologies.slice(0, 4).join(" · ")}{p.technologies.length > 4 ? ` +${p.technologies.length - 4}` : ""}
                          </p>
                        )}

                        <div className="mt-auto flex items-center gap-2 pt-5">
                          {links.map((l) => (
                            <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" aria-label={`${name}: ${l.label}`} title={l.label}
                              className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[hsl(var(--thread))] transition-colors hover:border-[#111] hover:bg-[#111] hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#010110]">
                              {l.icon}
                            </a>
                          ))}
                          {isReal && (
                            <Link to={href} className="ml-auto inline-flex h-11 items-center gap-2 rounded-full bg-gradient-to-b from-[#292929] to-[#111] pl-5 pr-2 text-sm font-medium text-white transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#010110]">
                              Case study
                              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 transition-transform duration-300 group-hover:rotate-45"><ArrowUpRight className="h-4 w-4" aria-hidden="true" /></span>
                            </Link>
                          )}
                        </div>
                        {links.length > 0 && (
                          <p className="mt-2 text-xs text-[hsl(var(--ink-soft))]">{links.map((l) => l.label).join(" · ")}</p>
                        )}
                      </div>
                    </article>
                  </motion.li>
                );
              })}
            </ul>
          )}
        </div>
      </section>

      {/* Why clients trust us: process facts, no invented numbers */}
      <section className="mx-3 rounded-[10px] loom-sky">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-16">
          <div className="lg:col-span-5">
            <h2 className="text-[clamp(1.75rem,2.6vw,2.5rem)] font-extrabold leading-tight">What you can expect working with us</h2>
            <p className="mt-3 text-lg text-[hsl(var(--ink-soft))]">The same process behind every project on this page.</p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
            {[
              ["Clear plan before code", "Requirements and architecture agreed up front."],
              ["Regular demos", "See working progress throughout development."],
              ["Tested before launch", "Quality checks before anything goes live."],
              ["A real office", "Meet the team at T-Hub, Hyderabad."],
            ].map(([t, d]) => (
              <li key={t} className="rounded-2xl bg-white p-5">
                <p className="font-bold">{t}</p>
                <p className="mt-1 text-[15px] text-[hsl(var(--ink-soft))]">{d}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="py-16 lg:py-20">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:px-6 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-[clamp(1.75rem,2.6vw,2.5rem)] font-extrabold">Have a project like these in mind?</h2>
            <p className="mt-2 text-lg text-[hsl(var(--ink-soft))]">Tell us what you need. Your first consultation is free.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/contact" className={btn.primary}>Get a free estimate <ArrowRight className="h-4 w-4" /></Link>
            <a href="tel:+919100006020" className={btn.outline}>Call +91 91000 06020</a>
          </div>
        </div>
      </section>

      <section className="border-t border-[hsl(var(--thread))] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <InternalLinks title="More about Speshway" layout="chips" limit={10} />
        </div>
      </section>
    </LoomPage>
  );
};

export default Portfolio;
