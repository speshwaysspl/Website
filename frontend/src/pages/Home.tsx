import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, ArrowUpRight, Check, Loader2, MapPin, Phone, Mail } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { LandingAccordionItem } from "@/components/ui/interactive-image-accordion";
import { btn } from "@/components/loom/Page";
import AppShowcase from "@/components/loom/home/AppShowcase";
import ProcessTimeline from "@/components/loom/home/ProcessTimeline";
import EstimateTool from "@/components/loom/home/EstimateTool";
import { Testimonials, HomeFAQ, LatestPosts, CareersTeaser } from "@/components/loom/home/HomeExtras";
import WhyChoose from "@/components/loom/WhyChoose";
import PlatformCarousel from "@/components/loom/PlatformCarousel";
import TechStack from "@/components/loom/TechStack";
import RecentWork from "@/components/loom/RecentWork";
import HowWeWork from "@/components/loom/HowWeWork";
import Hero01 from "@/components/originkit/hero-01";
import api from "@/lib/api";
import { getOptimizedImageUrl } from "@/lib/utils";
import { SEO_KEYWORDS } from "@/lib/seo-utils";
import { useLoomBody } from "@/components/loom/useLoomBody";

const expertise = [
  {
    title: "Web development",
    lead: "Fast, interactive web platforms.",
    desc: "Building scalable, highly interactive web applications using cutting-edge frameworks.",
    points: ["Custom UI/UX design", "React & Next.js", "Robust Node.js backends", "SEO-optimised architecture"],
    path: "/services/web-development",
    image: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&q=80&w=1200",
  },
  {
    title: "Mobile applications",
    lead: "Native and cross-platform apps.",
    desc: "Native and cross-platform mobile experiences that engage users and drive growth.",
    points: ["iOS & Android native", "Flutter & React Native", "Scalable cloud backends", "High-performance UI"],
    path: "/services/mobile-app-development",
    image: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&q=80&w=1200",
  },
  {
    title: "Business & payroll software",
    lead: "Enterprise operational software.",
    desc: "Enterprise-grade systems including ERP, CRM, and bespoke operational and payroll software.",
    points: ["Custom ERP solutions", "Automated payroll", "Secure cloud infrastructure"],
    path: "/services/software-development",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=1200",
  },
  {
    title: "Cloud & DevOps",
    lead: "Stable, automated infrastructure.",
    desc: "Scalable cloud infrastructures, automated deployments, and continuous integration models to optimize stability.",
    points: ["AWS, Azure & GCP architecting", "Secure cloud migrations", "CI/CD deployment automation"],
    path: "/services/cloud-services",
    image: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=1200&auto=format&fit=crop",
  },
  {
    title: "Data analytics & BI",
    lead: "Dashboards that drive decisions.",
    desc: "Transform scattered data into clear dashboard visualizations and actionable forecasts.",
    points: ["Power BI & Tableau boards", "Secure data warehousing", "Automated business reports"],
    path: "/services/data-analytics-bi",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1200",
  },
];

const stack = [
  "React.js", "Next.js", "Node.js", "TypeScript", "MongoDB", "PostgreSQL", "AWS", "Docker", "Kubernetes",
  "GraphQL", "Flutter", "React Native", "Swift", "Kotlin", "Redis", "Firebase", "Tailwind CSS",
];

const needs = ["Website", "Mobile app", "Custom software", "Cloud / DevOps", "Testing", "Something else"];

/* ─────────── Hero enquiry form: posts to the real contact endpoint ─────────── */
function EnquiryForm() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: needs[0], message: "" });
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setState("sending");
    setError("");
    try {
      await api.post("/contact/submit", { ...form, type: "contact" });
      setState("sent");
    } catch (err: any) {
      setError(err?.response?.data?.message || "We couldn't send that. Check your connection and try again, or call +91 91000 06020.");
      setState("error");
    }
  };

  if (state === "sent") {
    return (
      <div role="status" className="flex min-h-[320px] flex-col justify-center gap-3 p-6 sm:p-8">
        <Check className="h-8 w-8 text-[hsl(var(--indigo))]" aria-hidden="true" />
        <h2 className="text-2xl font-bold">Thanks, {form.name.split(" ")[0] || "we've got it"}.</h2>
        <p className="text-[hsl(var(--ink-soft))]">
          Your enquiry reached our Hyderabad team. We reply from an @speshway.com address.
        </p>
      </div>
    );
  }

  const field =
    "h-11 w-full rounded-lg border border-[hsl(var(--thread))] bg-[hsl(var(--card))] px-3 text-[15px] text-[hsl(var(--ink))] placeholder:text-[hsl(var(--ink-soft))] focus:border-[hsl(var(--indigo))] focus:outline-none";

  return (
    <form onSubmit={submit} className="grid gap-4 p-6 sm:p-8" aria-labelledby="enquiry-title">
      <h2 id="enquiry-title" className="text-2xl font-bold">Start a project</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1.5 text-sm font-medium">
          Your name
          <input required autoComplete="name" value={form.name} onChange={set("name")} className={field} />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Work email
          <input required type="email" autoComplete="email" value={form.email} onChange={set("email")} className={field} />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          Phone <span className="font-normal text-[hsl(var(--ink-soft))]">(optional)</span>
          <input type="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} className={field} />
        </label>
        <label className="grid gap-1.5 text-sm font-medium">
          What do you need?
          <select value={form.subject} onChange={set("subject")} className={field}>
            {needs.map((n) => <option key={n}>{n}</option>)}
          </select>
        </label>
      </div>
      <label className="grid gap-1.5 text-sm font-medium">
        A line about the project
        <textarea
          required
          rows={2}
          value={form.message}
          onChange={set("message")}
          placeholder="e.g. A booking app for our clinics, iOS and Android"
          className={`${field} h-auto py-2.5`}
        />
      </label>
      {state === "error" && (
        <p role="alert" className="text-sm font-medium text-[hsl(var(--madder))]">{error}</p>
      )}
      <button
        type="submit"
        disabled={state === "sending"}
        className="inline-flex h-12 items-center justify-center gap-2 px-6 text-base font-medium transition-opacity disabled:cursor-wait disabled:opacity-70 rounded-full border-[3px] border-[#3E3E3E] bg-gradient-to-b from-[#292929] to-[#111] text-white hover:opacity-90"
      >
        {state === "sending" ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending…</> : <>Send enquiry <ArrowRight className="h-4 w-4" /></>}
      </button>
    </form>
  );
}

const Home = () => {
  useLoomBody();
  const { data: clients = [] } = useQuery({
    queryKey: ["clients"],
    queryFn: () => api.get("/clients").then((res) => {
      const d = res.data;
      return (Array.isArray(d) ? d : d?.data || []) as any[];
    }),
  });

  const { data: projects, isLoading: projectsLoading, isError: projectsError } = useQuery({
    queryKey: ["projects", "latest"],
    queryFn: () => api.get("/portfolios").then((res) => (Array.isArray(res.data) ? res.data : res.data?.data || []).slice(0, 3)),
  });

  const activeClients = clients.filter((c) => c.isActive && c.logo);

  return (
    <div className="loom min-h-screen">
      <Helmet>
        <title>Speshway Solutions | Best IT Company in Hyderabad | Website and App Development Company in Hyderabad | Best IT Company</title>
        <meta name="description" content={`Speshway Solutions is the ${SEO_KEYWORDS.highRanking[0]} at T-Hub. We provide ${SEO_KEYWORDS.seoTitles[0]}, ${SEO_KEYWORDS.primary[0]}, and ${SEO_KEYWORDS.primary[1]}.`} />
        <link rel="canonical" href="https://speshway.com/" />
      </Helmet>

      <Navbar />

      <main>
        <Hero01
          logos={activeClients.map((c) => ({ src: c.logo, alt: c.name }))}
        />

        <HowWeWork />

        {/* ───────── What we build: interactive image accordion ───────── */}
        <section aria-labelledby="build-title" className="py-16 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <LandingAccordionItem
              items={expertise.map((e) => ({ id: e.path, title: e.title, imageUrl: e.image, href: e.path }))}
              initialIndex={0}
            >
              {(_, i) => {
                const item = expertise[i];
                return (
                  <div className="text-center md:text-left">
                    <h2 id="build-title" className="text-[clamp(1.75rem,2.6vw,2.5rem)] font-extrabold leading-[1.04]">
                      From first sketch to a product people use every day.
                    </h2>
                    <div key={item.path} className="mt-10 border-t border-[hsl(var(--thread))] pt-6 text-left animate-in fade-in slide-in-from-bottom-2 duration-500" aria-live="polite">
                      <h3 className="text-2xl font-bold">{item.title}</h3>
                      <p className="mt-3 max-w-lg text-lg leading-relaxed text-[hsl(var(--ink-soft))]">{item.desc}</p>
                      <Link to={item.path} className={`${btn.primary} mt-7`}>Learn more <ArrowRight className="h-4 w-4" /></Link>
                    </div>
                  </div>
                );
              }}
            </LandingAccordionItem>
          </div>
        </section>

        <AppShowcase clientCount={activeClients.length} />

        <TechStack />


        <WhyChoose />
        <EstimateTool />
        <ProcessTimeline />
        {/* ───────── Recent work: hover-reveal project index ───────── */}
        <RecentWork projects={projects} loading={projectsLoading} error={projectsError} />
        <PlatformCarousel />
        <Testimonials />
        <LatestPosts />
        <HomeFAQ />
        <CareersTeaser />
      </main>

      <Footer />
    </div>
  );
};

export default Home;
