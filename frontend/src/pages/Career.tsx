import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, MapPin, Wallet, HeartPulse, CalendarDays, GraduationCap, Laptop, TrendingUp, Users, Building2, PartyPopper, BookOpen, Trophy, Lightbulb } from "lucide-react";
import api from "@/lib/api";
import { SEO_KEYWORDS } from "@/lib/seo-utils";
import InternalLinks from "@/components/InternalLinks";
import SenderCheck from "@/components/loom/SenderCheck";
import { LoomPage, PageHero, Section, Skeleton, StateMessage, btn, CardGrid, InfoCard } from "@/components/loom/Page";

const benefits = [
  { title: "Competitive salary", text: "Industry-leading compensation packages and performance incentives." },
  { title: "Health benefits", text: "Health insurance coverage for you and your dependents." },
  { title: "Paid time off & holidays", text: "Paid time off to recharge and enjoy life with family." },
  { title: "Learning budget", text: "Annual allocations for online courses, professional certifications and conferences." },
  { title: "Hybrid work", text: "Flexible arrangements that combine home and office." },
  { title: "Clear growth", text: "Transparent milestones for advancement, with mentorship." },
];

const life = [
  { title: "Skilled team", text: "Work alongside skilled engineers on complex applications." },
  { title: "T-Hub office", text: "Ergonomic setups in our office inside T-Hub Hyderabad." },
  { title: "Celebrations", text: "Launches, client wins and work anniversaries, marked together." },
  { title: "Keep learning", text: "Tech workshops, code reviews and industry sessions." },
  { title: "Team time", text: "Getaways, sports challenges and gaming nights." },
  { title: "Hackathons", text: "Brainstorm and pitch experimental tools." },
];

const Career = () => {
  const { data: jobs, isLoading, isError } = useQuery({
    queryKey: ["jobs-open"],
    queryFn: () => api.get("/jobs?status=open").then((res) => res.data),
  });
  const list: any[] = Array.isArray(jobs) ? jobs : [];

  return (
    <LoomPage>
            <Helmet>
        <title>Careers | Join the Speshway Squad | Speshway Solutions Hyderabad</title>
        <meta name="description" content={`Join the team at Speshway Solutions, specializing in ${SEO_KEYWORDS.seoTitles[0]} and IT services in Hyderabad. Explore career opportunities at T-Hub.`} />
        <meta name="keywords" content={[
          ...SEO_KEYWORDS.seoTitles,
          ...SEO_KEYWORDS.primary,
          ...SEO_KEYWORDS.seoKeywords,
          ...SEO_KEYWORDS.highRanking,
          "Speshway careers",
          "jobs in hyderabad",
          "T-Hub jobs"
        ].join(", ")} />
        <link rel="canonical" href="https://speshway.com/career" />
      </Helmet>

      <PageHero
        title="Build real software with us, in Hyderabad."
        intro="Join engineers, designers and strategists at T-Hub building enterprise platforms. Every open role is listed here. If it's not on this page, it isn't from us."
      >
        <div className="flex flex-wrap gap-3">
          <a href="#roles" className={btn.primary}>See open roles <ArrowRight className="h-4 w-4" /></a>
          <Link to="/send-resume" className={btn.onDark}>Send your resume</Link>
        </div>
      </PageHero>

      {/* Roles */}
      <Section id="roles" title="Open roles">
        {isLoading ? (
          <div className="space-y-4" aria-busy="true" aria-label="Loading roles">
            {[0, 1, 2].map((i) => <Skeleton key={i} className="h-28" />)}
          </div>
        ) : list.length > 0 ? (
          <ul className="grid gap-4">
            {list.map((job) => (
              <li key={job._id}>
                <Link to={`/career/${job.slug || job._id}`} className="group grid gap-4 rounded-2xl border border-[hsl(var(--thread))] bg-white p-6 transition-shadow hover:shadow-[0_18px_40px_-28px_rgba(1,1,16,0.35)] sm:grid-cols-12 sm:items-center">
                  <div className="sm:col-span-9">
                    <h3 className="text-2xl font-bold group-hover:text-[hsl(var(--madder))]">{job.title}</h3>
                    <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[15px] text-[hsl(var(--ink-soft))]">
                      <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" aria-hidden="true" /> T-Hub Hyderabad / Hybrid</span>
                      {job.experience && <span>{job.experience} experience</span>}
                    </p>
                    {job.description && <p className="mt-3 line-clamp-2 max-w-[48rem] text-[hsl(var(--ink-soft))]">{job.description}</p>}
                  </div>
                  <span className="inline-flex items-center gap-2 text-[15px] font-semibold sm:col-span-3 sm:justify-self-end">
                    View and apply <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <StateMessage>
            {isError ? "Roles couldn't load right now. Please refresh in a moment." : "No open roles right now."}{" "}
            <Link to="/send-resume" className="font-semibold text-[hsl(var(--ink))] underline">Send your resume</Link> and we'll keep it on file.
          </StateMessage>
        )}
      </Section>

      {/* Fraud band */}
      <section className="loom-sky relative mx-3 rounded-[10px]" aria-labelledby="fraud-title">
        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-6">
            <h2 id="fraud-title" className="text-[clamp(1.75rem,2.6vw,2.5rem)] font-extrabold leading-[1.04]">We never charge candidates. Ever.</h2>
            <p className="mt-4 max-w-[34rem] text-lg text-[hsl(var(--ink-soft))]">
              No registration fees, background-check deposits, training charges or hardware fees, at any stage. An offer that asks for money
              in Speshway's name is a scam.
            </p>
          </div>
          <div className="lg:col-span-6 lg:self-end">
            <SenderCheck light />
            <Link to="/fraud-notice" className="mt-2 inline-flex items-center gap-1.5 text-[15px] font-semibold underline decoration-2 underline-offset-4">
              Full fraud notice <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      <Section title="Benefits" intro="What working at Speshway includes.">
        <CardGrid cols={3}>
          {benefits.map((b, i) => <InfoCard key={b.title} icon={[Wallet, HeartPulse, CalendarDays, GraduationCap, Laptop, TrendingUp][i]} title={b.title}>{b.text}</InfoCard>)}
        </CardGrid>
      </Section>

      <Section alt title="Life at Speshway">
        <CardGrid cols={3}>
          {life.map((l, i) => <InfoCard key={l.title} icon={[Users, Building2, PartyPopper, BookOpen, Trophy, Lightbulb][i]} title={l.title}>{l.text}</InfoCard>)}
        </CardGrid>
      </Section>

      <section className="border-t border-[hsl(var(--thread))] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <InternalLinks title="Careers and verification" layout="cards" limit={6} />
        </div>
      </section>
    </LoomPage>
  );
};

export default Career;
