import { useEffect, useState, type FormEvent } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Helmet } from "react-helmet-async";
import { motion, useReducedMotion } from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, ExternalLink, Loader2, Layers, ListChecks, Monitor, Smartphone } from "lucide-react";
import api from "@/lib/api";
import { getOptimizedImageUrl } from "@/lib/utils";
import { getTechIcon } from "@/lib/tech-icons";
import { getFeatureIcon } from "@/lib/feature-icons";
import StoreBadges from "@/components/loom/StoreBadges";
import ProjectGallery from "@/components/loom/ProjectGallery";
import { LoomPage, Skeleton, btn, field } from "@/components/loom/Page";

const ease = [0.16, 1, 0.3, 1] as const;

/** "VEXA – Premium Men's Streetwear" → name + subtitle; drops stray CMS suffixes. */
function splitTitle(raw: string) {
  const t = (raw || "").replace(/\s*Project Description\s*$/i, "").trim();
  const m = t.match(/^(.+?)\s*[–—-]\s*(.+)$/);
  return m ? { name: m[1].trim(), sub: m[2].trim() } : { name: t, sub: "" };
}
const firstSentence = (s = "") => (s.match(/^.*?[.!?](\s|$)/)?.[0] || s).trim();
const h2 = "text-[clamp(1.5rem,2.2vw,2rem)] font-extrabold";

function Reveal({ children, className = "", delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.div className={className} initial={reduce ? false : { opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-10% 0px" }} transition={{ duration: 0.6, delay, ease }}>
      {children}
    </motion.div>
  );
}

/** Lead form: posts to the real contact endpoint, tagged with the project. */
function SimilarProjectForm({ projectName }: { projectName: string }) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setState("sending");
    setError("");
    try {
      await api.post("/contact/submit", { ...form, subject: `Project like ${projectName}`, message: form.message || `I'd like something similar to ${projectName}.`, type: "contact" });
      setState("sent");
    } catch (err: any) {
      setError(err?.response?.data?.message || "That didn't send. Please try again, or call +91 91000 06020.");
      setState("error");
    }
  };

  if (state === "sent") {
    return (
      <div role="status" className="py-4">
        <Check className="h-7 w-7 text-[hsl(var(--indigo))]" aria-hidden="true" />
        <p className="mt-2 text-lg font-bold">Thanks, we'll be in touch.</p>
        <p className="mt-1 text-[15px] text-[hsl(var(--ink-soft))]">Our team will reply from an @speshway.com address.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="grid gap-3">
      <label className="grid gap-1 text-sm font-medium">Name<input required autoComplete="name" value={form.name} onChange={set("name")} className={field} /></label>
      <label className="grid gap-1 text-sm font-medium">Work email<input required type="email" autoComplete="email" value={form.email} onChange={set("email")} className={field} /></label>
      <label className="grid gap-1 text-sm font-medium">Phone<input type="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} placeholder="Optional" className={field} /></label>
      <label className="grid gap-1 text-sm font-medium">What would you change?<textarea rows={2} value={form.message} onChange={set("message")} placeholder="Optional" className={`${field} h-auto py-2.5`} /></label>
      {state === "error" && <p role="alert" className="text-sm font-medium text-[hsl(var(--destructive))]">{error}</p>}
      <button type="submit" disabled={state === "sending"} className={`${btn.primary} mt-1 w-full`}>
        {state === "sending" ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending…</> : <>Get a free estimate <ArrowRight className="h-4 w-4" /></>}
      </button>
      <p className="text-center text-xs text-[hsl(var(--ink-soft))]">Free first consultation. No obligation.</p>
    </form>
  );
}

const ProjectDetails = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [id]);

  // No demo fallback on purpose: an unknown id shows a noindex error state.
  const { data: project, isLoading, error } = useQuery({
    queryKey: ["portfolio", id],
    queryFn: () => api.get(`/portfolios/${id}`).then((res) => res.data),
    enabled: !!id,
  });
  const { data: all } = useQuery({
    queryKey: ["portfolios"],
    queryFn: () => api.get("/portfolios").then((res) => (Array.isArray(res.data) ? res.data : res.data?.data || [])),
  });

  // Legacy /projects/<id> links swap to the canonical slug (server also 301s).
  useEffect(() => {
    if (project?.slug && id && project.slug !== id) navigate(`/projects/${project.slug}`, { replace: true });
  }, [project?.slug, id, navigate]);

  if (isLoading) {
    return (
      <LoomPage>
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6" aria-busy="true" aria-label="Loading case study">
          <Skeleton className="h-12 w-2/3 rounded-xl" />
          <Skeleton className="mt-6 h-5 w-1/2 rounded-lg" />
          <Skeleton className="mt-10 aspect-[16/8] w-full rounded-2xl" />
        </div>
      </LoomPage>
    );
  }

  if (error || !project) {
    return (
      <LoomPage>
        <Helmet>
          <title>Project Not Found | Speshway Solutions</title>
          <meta name="robots" content="noindex, nofollow" />
          <link rel="canonical" href="https://speshway.com/projects" />
        </Helmet>
        <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
          <h1 className="text-[clamp(2rem,3.6vw,3.25rem)] font-extrabold">This project isn't available.</h1>
          <p className="mt-4 text-lg text-[hsl(var(--ink-soft))]">It may have been removed, or the link is wrong.</p>
          <Link to="/projects" className={`${btn.primary} mt-8`}>See all projects</Link>
        </div>
      </LoomPage>
    );
  }

  const { name, sub } = splitTitle(project.title);
  const tagline = sub || project.category;
  const summary = firstSentence(project.description);
  const steps: any[] = Array.isArray(project.howItWorks) ? project.howItWorks : [];
  const features: any[] = Array.isArray(project.appFeatures) ? project.appFeatures : [];
  const tech: string[] = Array.isArray(project.technologies) ? project.technologies : [];
  const shots: any[] = Array.isArray(project.screenshots) ? project.screenshots : [];
  const isWebsite = project.projectType !== "app";
  const gallery: string[] = [project.image?.url, ...shots.map((x) => x?.url)].filter(Boolean);
  const related = (all || []).filter((p: any) => p._id !== project._id && p.image?.url).slice(0, 3);

  const facts = [
    { Icon: isWebsite ? Monitor : Smartphone, label: "Platform", value: project.category || (isWebsite ? "Website" : "Mobile app") },
    features.length > 0 && { Icon: ListChecks, label: "Key features", value: `${features.length} modules` },
    tech.length > 0 && { Icon: Layers, label: "Tech stack", value: tech.slice(0, 3).join(", ") },
  ].filter(Boolean) as { Icon: any; label: string; value: string }[];


  return (
    <LoomPage>
      <Helmet>
        <title>{project.title} | Speshway Solutions Portfolio</title>
        <meta name="description" content={project.description} />
        <link rel="canonical" href={`https://speshway.com/projects/${project.slug || id}`} />
      </Helmet>

      {/* Header: what it is, key facts, the two actions, and the cover */}
      <section className="mx-3 overflow-hidden rounded-[10px] bg-[url(/originkit/hero-01/mesh-gradient.png)] bg-cover bg-center text-[#010110]">
        <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:pt-10">
          <Link to="/projects" className="inline-flex min-h-[44px] items-center gap-2 text-[15px] text-[#45545e] hover:text-[#010110]">
            <ArrowLeft className="h-4 w-4" /> All projects
          </Link>
          <div className="mt-4 grid gap-8 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-8">
              <p className="text-[15px] font-medium text-[hsl(var(--indigo))]">Case study</p>
              <h1 className={`mt-2 text-[clamp(2rem,3.6vw,3.25rem)] font-extrabold leading-[1.04] ${project.hideTitle ? "sr-only" : ""}`}>{name}</h1>
              {tagline && <p className="mt-2 text-xl text-[#45545e]">{tagline}</p>}
              {summary && <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[#45545e]">{summary}</p>}
            </div>
            <div className="flex flex-wrap gap-3 lg:col-span-4 lg:justify-end">
              <a href="#start" className={btn.primary}>Start a similar project <ArrowRight className="h-4 w-4" /></a>
            </div>
          </div>

          {facts.length > 0 && (
            <dl className="mt-8 grid gap-3 sm:grid-cols-3">
              {facts.map(({ Icon, label, value }) => (
                <div key={label} className="flex min-w-0 items-center gap-3 rounded-2xl bg-white/70 p-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[hsl(var(--sky-soft))] text-[hsl(var(--indigo))]"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                  <div className="min-w-0">
                    <dt className="text-xs font-medium text-[#45545e]">{label}</dt>
                    <dd className="text-[15px] font-semibold leading-snug [overflow-wrap:anywhere] sm:truncate">{value}</dd>
                  </div>
                </div>
              ))}
            </dl>
          )}

          {(project.playStoreUrl || project.appStoreUrl || project.demoUrl) && (
            <div className="mt-6 flex flex-col gap-4 rounded-2xl bg-white/80 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-lg font-bold">{project.playStoreUrl || project.appStoreUrl ? "Live on the app stores" : "Try it yourself"}</p>
                <p className="text-[15px] text-[#45545e]">{project.playStoreUrl || project.appStoreUrl ? "Real users download and use this app today." : "Open the working product in your browser."}</p>
              </div>
              <StoreBadges playStoreUrl={project.playStoreUrl} appStoreUrl={project.appStoreUrl} demoUrl={project.demoUrl} />
            </div>
          )}

          <ProjectGallery images={gallery} name={name} url={project.demoUrl} />
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
        <div className="space-y-20 lg:col-span-8">
          <Reveal>
            <section id="overview" className="scroll-mt-28">
              <h2 className={h2}>Overview</h2>
              <p className="mt-4 whitespace-pre-line text-lg leading-[1.75] text-[hsl(var(--ink-soft))]">{project.description}</p>
            </section>
          </Reveal>

          {steps.length > 0 && (
            <section id="how" className="scroll-mt-28">
              <Reveal>
                <h2 className={h2}>How it works</h2>
                <p className="mt-2 text-[hsl(var(--ink-soft))]">The journey a user takes, step by step.</p>
              </Reveal>
              <ol className="relative mt-8 space-y-4 before:absolute before:bottom-6 before:left-[39px] before:top-6 before:w-px before:bg-[hsl(var(--thread))]">
                {steps.map((s, i) => (
                  <Reveal key={i} delay={i * 0.06}>
                    <li className="relative flex gap-5 rounded-2xl border border-[hsl(var(--thread))] bg-white p-5">
                      <span className="tabular relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#111] text-sm font-semibold text-white">{i + 1}</span>
                      <div>
                        <h3 className="text-lg font-bold">{s.title}</h3>
                        {s.description && <p className="mt-1 text-[hsl(var(--ink-soft))]">{s.description}</p>}
                      </div>
                    </li>
                  </Reveal>
                ))}
              </ol>
            </section>
          )}

          {features.length > 0 && (
            <section id="features" className="scroll-mt-28">
              <Reveal>
                <h2 className={h2}>What's included</h2>
                <p className="mt-2 text-[hsl(var(--ink-soft))]">{features.length} modules delivered in this project.</p>
              </Reveal>
              <ul className="mt-8 grid gap-4 sm:grid-cols-2">
                {features.map((f, i) => {
                  const Icon = getFeatureIcon(f.icon);
                  return (
                    <Reveal key={i} delay={(i % 2) * 0.06}>
                      <li className="group h-full rounded-2xl border border-[hsl(var(--thread))] bg-white p-5 transition-shadow hover:shadow-[0_18px_40px_-28px_rgba(0,0,0,0.35)]">
                        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-[hsl(var(--sky-soft))] text-[hsl(var(--indigo))] transition-colors group-hover:bg-[hsl(var(--sky))]"><Icon className="h-5 w-5" aria-hidden="true" /></span>
                        <h3 className="mt-4 text-lg font-bold">{f.title}</h3>
                        {f.description && <p className="mt-1 text-[15px] text-[hsl(var(--ink-soft))]">{f.description}</p>}
                      </li>
                    </Reveal>
                  );
                })}
              </ul>
            </section>
          )}

          {tech.length > 0 && (
            <section id="tech" className="scroll-mt-28">
              <Reveal><h2 className={h2}>Technology</h2></Reveal>
              <ul className="mt-6 flex flex-wrap gap-2">
                {tech.map((t) => {
                  const Icon = getTechIcon(t);
                  return (
                    <li key={t} className="inline-flex items-center gap-2 rounded-full border border-[hsl(var(--thread))] bg-white py-1.5 pl-1.5 pr-4 text-[15px] font-medium">
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[hsl(var(--sky-soft))] text-[hsl(var(--indigo))]"><Icon className="h-3.5 w-3.5" aria-hidden="true" /></span>
                      {t}
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </div>

        <aside id="start" className="scroll-mt-28 lg:col-span-4">
          <div className="rounded-2xl border border-[hsl(var(--thread))] bg-white p-6 shadow-[0_24px_48px_-32px_rgba(0,0,0,0.35)] lg:sticky lg:top-6">
            <h2 className="text-xl font-extrabold">Want a project like {name}?</h2>
            <p className="mt-2 text-[15px] text-[hsl(var(--ink-soft))]">Tell us about your business. We'll reply with an approach and an estimate.</p>
            <div className="mt-5"><SimilarProjectForm projectName={name} /></div>
            <div className="mt-5 border-t border-[hsl(var(--thread))] pt-4 text-[15px]">
              Prefer to talk? <a href="tel:+919100006020" className="tabular font-semibold underline underline-offset-4">+91 91000 06020</a>
            </div>
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section aria-labelledby="more-title" className="border-t border-[hsl(var(--thread))] py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="more-title" className="text-[clamp(1.75rem,2.6vw,2.5rem)] font-extrabold">More of our work</h2>
              <Link to="/projects" className={btn.outline}>All projects <ArrowRight className="h-4 w-4" /></Link>
            </div>
            <ul className="mt-10 grid gap-6 md:grid-cols-3">
              {related.map((p: any) => {
                const t = splitTitle(p.title);
                return (
                  <li key={p._id}>
                    <Link to={`/projects/${p.slug || p._id}`} className="group block">
                      <div className="overflow-hidden rounded-2xl border border-[hsl(var(--thread))] bg-white">
                        <img src={getOptimizedImageUrl(p.image.url)} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                      </div>
                      <div className="mt-3 flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="text-lg font-bold">{t.name}</h3>
                          <p className="truncate text-[15px] text-[hsl(var(--ink-soft))]">{t.sub || p.category}</p>
                        </div>
                        <ArrowUpRight className="mt-1 h-5 w-5 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      <section className="loom-sky mx-3 mb-6 rounded-[10px]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-14 sm:px-6 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-[clamp(1.75rem,2.6vw,2.5rem)] font-extrabold">Have a similar idea?</h2>
            <p className="mt-2 text-lg text-[hsl(var(--ink-soft))]">Your first consultation is free.</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <a href="#start" className={btn.primary}>Get a free estimate <ArrowRight className="h-4 w-4" /></a>
            <a href="tel:+919100006020" className={btn.outline}>Call us</a>
          </div>
        </div>
      </section>
    </LoomPage>
  );
};

export default ProjectDetails;
