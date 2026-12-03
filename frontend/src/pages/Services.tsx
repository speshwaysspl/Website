import { useState } from "react";
import { Link } from "react-router-dom";
import { motion, useReducedMotion } from "motion/react";
import { Helmet } from "react-helmet-async";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Check, Code2, Smartphone, Globe, Cloud, Shield, BarChart3, ShoppingCart, Megaphone, Database, Coffee, Boxes, type LucideIcon } from "lucide-react";
import api from "@/lib/api";
import { SEO_KEYWORDS } from "@/lib/seo-utils";
import { SERVICES } from "@/lib/services-data";
import InternalLinks from "@/components/InternalLinks";
import ProcessTimeline from "@/components/loom/home/ProcessTimeline";
import { HomeFAQ } from "@/components/loom/home/HomeExtras";
import { LoomPage, PageHero, CloseBand, btn } from "@/components/loom/Page";

// Only services with a real /services/:slug page get a detail link.
const findServiceSlug = (title: string) => {
  const n = (title || "").toLowerCase();
  return SERVICES.find((s) => n.includes(s.shortTitle.toLowerCase()) || s.shortTitle.toLowerCase().includes(n))?.slug;
};

// Shown while loading or if the API fails, so the page always carries full content
// (an empty page here was flagged as a Soft 404 in Search Console).
const fallbackServices = [
  { _id: "default-1", title: "Software Development", description: "Custom enterprise software solutions tailored to your unique business needs, scaling legacy workflows seamlessly.", features: ["Custom CRM/ERP Systems", "Legacy Database Migration", "Restful API Integration", "Enterprise Security Architecture"] },
  { _id: "default-2", title: "Mobile App Development", description: "High-performance iOS and Android applications built with modern frameworks to engage users globally.", features: ["React Native Cross-Platform", "Flutter Native Interfaces", "App Store & Play Store Handover", "Push Notification Pipelines"] },
  { _id: "default-3", title: "Web Development", description: "Responsive and SEO-friendly corporate websites and web apps that drive conversions and scale indefinitely.", features: ["E-commerce & Payments", "Corporate SaaS Platforms", "Fast Static Sites & headless CMS", "Core Web Vitals Optimization"] },
  { _id: "default-4", title: "Cloud Solutions & DevOps", description: "Scalable cloud infrastructures, automated deployments, and continuous integration models to optimize stability.", features: ["AWS, Azure & GCP Architecting", "Secure Cloud Migrations", "CI/CD Deployment Automation", "24/7 Kubernetes Monitoring"] },
  { _id: "default-5", title: "Data Analytics & BI", description: "Transform raw scattered database states into sleek dashboard visualizations and actionable forecasts.", features: ["PowerBI & Tableau Boards", "Secure Data Warehousing", "Automated Business Reports", "Predictive Analytics Models"] },
  { _id: "default-6", title: "Cyber Security & Audits", description: "Comprehensive security shielding, threat modeling, and compliance evaluations to secure modern businesses.", features: ["Vulnerability Audits", "Penetration Assessments", "Regulatory Compliance Guardrails", "Active Firewall Shielding"] },
];

const ICONS: [RegExp, LucideIcon][] = [
  [/mobile|app/i, Smartphone], [/web|website/i, Globe], [/cloud|devops/i, Cloud], [/cyber|security/i, Shield],
  [/power ?bi|analytic|data/i, BarChart3], [/e-?commerce/i, ShoppingCart], [/marketing/i, Megaphone],
  [/sap|erp/i, Database], [/java/i, Coffee], [/python|software|full stack/i, Code2],
];
const iconFor = (t: string) => ICONS.find(([r]) => r.test(t))?.[1] ?? Boxes;

const TINTS = [
  "from-[#dcf0fa] to-[#f4fafd]",
  "from-[#fbe9cf] to-[#fdf7ee]",
  "from-[#dcefe9] to-[#f3f9f7]",
  "from-[#e8e3f7] to-[#f7f5fc]",
];

function ServiceCard({ s, i }: { s: any; i: number }) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const slug = findServiceSlug(s.title);
  const Icon = iconFor(s.title);
  const features: string[] = (Array.isArray(s.features) ? s.features : []).map((f: string) => f.replace(/.s*$/, ""));
  const shown = open ? features : features.slice(0, 4);
  const long = (s.description || "").length > 150;
  return (
    <motion.li
      id={`svc-${s._id}`}
      className="scroll-mt-28"
      initial={reduce ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay: (i % 3) * 0.07, ease: [0.16, 1, 0.3, 1] }}
    >
      <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-[hsl(var(--thread))] bg-white transition-[box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-34px_rgba(1,1,16,0.4)] motion-reduce:hover:translate-y-0">
        <header className={`relative bg-gradient-to-br ${TINTS[i % TINTS.length]} px-6 pb-6 pt-6 sm:px-7`}>
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#111] text-white shadow-[0_10px_24px_-12px_rgba(1,1,16,0.6)] transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105 motion-reduce:transform-none">
            <Icon className="h-6 w-6" aria-hidden="true" />
          </span>
          <h3 className="mt-5 text-xl font-bold leading-snug">{s.title}</h3>
        </header>

        <div className="flex flex-1 flex-col px-6 pb-6 pt-5 sm:px-7">
          <p className={`text-[15px] leading-relaxed text-[hsl(var(--ink-soft))] ${!open && long ? "line-clamp-3" : ""}`}>{s.description}</p>

          {features.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-2" aria-label={`${s.title} includes`}>
              {shown.map((f) => (
                <li key={f} className="inline-flex items-center gap-1.5 rounded-full border border-[hsl(var(--thread))] bg-[hsl(var(--sky-soft))] px-3 py-1.5 text-[13px] font-medium">
                  <Check className="h-3.5 w-3.5 shrink-0 text-[hsl(var(--indigo))]" aria-hidden="true" />{f}
                </li>
              ))}
            </ul>
          )}

          {(features.length > 4 || long) && (
            <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)} className="mt-3 inline-flex min-h-[40px] items-center self-start text-sm font-semibold text-[hsl(var(--indigo))] hover:underline">
              {open ? "Show less" : features.length > 4 ? `+${features.length - 4} more included` : "Read more"}
            </button>
          )}

          <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-[hsl(var(--thread))] pt-5">
            <Link to="/contact" className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-gradient-to-b from-[#292929] to-[#111] px-5 text-sm font-medium text-white transition-opacity hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#010110]">
              Get a quote <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            {slug && (
              <Link to={`/services/${slug}`} className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[hsl(var(--thread))] px-5 text-sm font-medium transition-colors hover:bg-[hsl(var(--sky-soft))]">
                Learn more
              </Link>
            )}
          </div>
        </div>
      </article>
    </motion.li>
  );
}

const Services = () => {
  const { data } = useQuery({
    queryKey: ["services"],
    queryFn: () => api.get("/services").then((res) => res.data),
  });
  const services: any[] = Array.isArray(data) && data.length > 0 ? data : fallbackServices;

  return (
    <LoomPage>
            <Helmet>
        <title>IT Services in Hyderabad | {SEO_KEYWORDS.seoTitles[0]} | Speshway Solutions</title>
        <meta name="description" content={`Discover professional IT services from Speshway Solutions at T-Hub Hyderabad. We specialize in ${SEO_KEYWORDS.seoTitles[0]}, ${SEO_KEYWORDS.primary[0]}, and ${SEO_KEYWORDS.primary[1]}. Best IT Company in Hyderabad.`} />
        <meta name="keywords" content={[
          ...SEO_KEYWORDS.seoTitles,
          ...SEO_KEYWORDS.primary,
          ...SEO_KEYWORDS.seoKeywords,
          ...SEO_KEYWORDS.website,
          ...SEO_KEYWORDS.mobile,
          ...SEO_KEYWORDS.software,
          "Speshway services",
          "official speshway solutions",
          "T-Hub IT services",
          "SEO_KEYWORDS"
        ].join(", ")} />
        <link rel="canonical" href="https://speshway.com/services" />
        <meta property="og:title" content={`IT Services | ${SEO_KEYWORDS.seoTitles[1]} | Hyderabad`} />
        <meta property="og:description" content="Official IT solutions at T-Hub Hyderabad: Software, App, Web Development, DevOps & Testing." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://speshway.com/services" />
        <meta property="og:image" content="https://speshway.com/logo.png" />
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="Services | Speshway Solutions | IT Services in Hyderabad" />
        <meta name="twitter:description" content="Comprehensive IT solutions in Hyderabad: Software, App, Web Development, DevOps & Testing." />
        <meta name="robots" content="index, follow" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          "itemListElement": [
            { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://speshway.com/" },
            { "@type": "ListItem", "position": 2, "name": "Services", "item": "https://speshway.com/services" }
          ]
        })}</script>
      </Helmet>

      <PageHero
        title="Software, web and mobile, engineered in Hyderabad."
        intro="From first idea to launch and support: pick a service to see what's included. Your first consultation is free."
      >
        <div className="flex flex-wrap gap-3">
          <Link to="/contact" className={btn.primary}>Get a free estimate <ArrowRight className="h-4 w-4" /></Link>
          <Link to="/projects" className={btn.outline}>See our work</Link>
        </div>
        <nav aria-label="Services on this page" className="mt-8 flex flex-wrap gap-2">
          {services.map((s) => (
            <a key={s._id} href={`#svc-${s._id}`} className="inline-flex h-9 items-center rounded-full bg-white/75 px-4 text-sm font-medium transition-colors hover:bg-white">
              {s.title}
            </a>
          ))}
        </nav>
      </PageHero>

      <section aria-labelledby="what-we-do" className="py-16 lg:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h2 id="what-we-do" className="text-[clamp(1.75rem,2.6vw,2.5rem)] font-extrabold leading-tight">What we do</h2>
              <p className="mt-3 max-w-[56ch] text-lg text-[hsl(var(--ink-soft))]">Each service is delivered by our in-house team, with a clear plan before any code is written.</p>
            </div>
            <p className="text-sm text-[hsl(var(--ink-soft))]">{services.length} services</p>
          </div>
          <ul className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {services.map((s, i) => <ServiceCard key={s._id} s={s} i={i} />)}
          </ul>
        </div>
      </section>

      <ProcessTimeline />
      <HomeFAQ />

      <section className="border-t border-[hsl(var(--thread))] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <InternalLinks title="Speshway industry insights" layout="chips" limit={10} />
        </div>
      </section>

      <CloseBand title="Looking for a technology partner in Hyderabad?" />
    </LoomPage>
  );
};

export default Services;
