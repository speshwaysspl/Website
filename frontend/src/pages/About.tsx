import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { ArrowRight, BadgeCheck, MapPin, Phone, ShieldCheck, Target, Eye, Award, Users, Code2, Smartphone, Cloud, Lightbulb } from "lucide-react";
import { SEO_KEYWORDS } from "@/lib/seo-utils";
import InternalLinks from "@/components/InternalLinks";
import { LoomPage, PageHero, Section, CloseBand, TextLink, CardGrid, InfoCard, Reveal } from "@/components/loom/Page";

const values = [
  { title: "Mission", text: "To empower businesses through innovative technology solutions that drive growth, efficiency, and digital transformation." },
  { title: "Vision", text: "To be the global leader in IT solutions, recognized for excellence, innovation, and lasting client partnerships." },
  { title: "Values", text: "Integrity, innovation, excellence, and customer success guide everything we do at Speshway Solutions." },
  { title: "Team", text: "A diverse team of passionate experts dedicated to delivering world-class solutions and exceptional service." },
];

const expertise = [
  { title: "Custom software development", text: "Building bespoke software solutions tailored to your unique business needs, from concept to deployment.", to: "/services/software-development" },
  { title: "Mobile app development", text: "Crafting intuitive and high-performance mobile applications for iOS and Android platforms.", to: "/services/mobile-app-development" },
  { title: "Cloud solutions & DevOps", text: "Designing, deploying, and managing scalable cloud infrastructures and streamlined DevOps pipelines.", to: "/services/cloud-services" },
  { title: "Digital transformation consulting", text: "Guiding businesses through their digital journey with strategic consulting and innovative technology adoption.", to: "/services" },
];

const process = [
  { title: "Discovery", text: "We dive deep into your requirements and business goals." },
  { title: "Planning", text: "Strategic roadmap and architecture design for your project." },
  { title: "Development", text: "Agile development with regular updates and feedback loops." },
  { title: "Delivery", text: "Rigorous testing and seamless deployment of your solution." },
];

const journey = [
  { year: "2017", title: "Inception", text: "Speshway Solutions Pvt Ltd was officially registered and commenced operations." },
  { year: "2019", title: "Expansion", text: "Expanded our team to 50+ experts and acquired global clients." },
  { year: "2022", title: "T-Hub move", text: "Moved our headquarters to T-Hub, Hyderabad, India's premier innovation hub." },
  { year: "2024", title: "Recognition", text: "Certified as a top IT solution provider in Hyderabad and recognized by industry leaders." },
  { year: "2026", title: "Present", text: "Leading the industry with 300+ successful projects and a 200+ strong workforce." },
];

const About = () => (
  <LoomPage>
          <Helmet>
        <title>About Speshway Solutions | {SEO_KEYWORDS.seoTitles[0]} | T-Hub</title>
        <meta name="description" content={`Learn about Speshway Solutions, the best choice for ${SEO_KEYWORDS.seoTitles[0]} and IT services in Hyderabad. Discover our mission and expertise at T-Hub.`} />
        <meta name="keywords" content={[
          ...SEO_KEYWORDS.seoTitles,
          ...SEO_KEYWORDS.primary,
          ...SEO_KEYWORDS.seoKeywords,
          ...SEO_KEYWORDS.highRanking,
          "about Speshway",
          "software company in hyderabad",
          "Speshway Solutions T-Hub",
          "SEO_KEYWORDS"
        ].join(", ")} />
        <link rel="canonical" href="https://speshway.com/about" />
        <meta property="og:title" content={`About Speshway Solutions | ${SEO_KEYWORDS.seoTitles[4]}`} />
        <meta property="og:description" content="Speshway Solutions is a registered IT services provider at T-Hub, Hyderabad. Learn more about our professional journey since 2017." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://speshway.com/about" />
        <meta property="og:image" content="https://speshway.com/logo.png" />
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="About Speshway Solutions | Top IT Company" />
        <meta name="twitter:description" content="Speshway Solutions is a real and registered IT services provider in Hyderabad." />
        <link rel="me" href="https://www.facebook.com/people/Speshway-Solutions/61584485021568/" />
        <link rel="me" href="https://www.linkedin.com/company/speshway-solutions-pvt-ltd/" />
        <link rel="me" href="https://x.com/SpeshwayM56509" />
        <link rel="me" href="https://www.instagram.com/speshwaysolutionsofficial/" />
        <link rel="me" href="https://www.youtube.com/@speshwaysolutionspvtltd" />
      </Helmet>

    <PageHero
      title="A registered Hyderabad software company, since 2017."
      intro="Speshway Solutions is your partner in digital transformation, delivering IT solutions that scale with your vision."
    />

    {/* Verifiable facts */}
    <section className="pt-10" aria-label="Company facts">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <CardGrid cols={4}>
          {[
            [BadgeCheck, "Registered company", "Speshway Solutions Private Limited, since 2017."],
            [MapPin, "Office at T-Hub", "Knowledge City, Raidurgam, Hyderabad 500032."],
            [Phone, "Talk to us", "+91 91000 06020 · info@speshway.com"],
            [ShieldCheck, "Zero-fee hiring", "We never charge candidates at any stage."],
          ].map(([I, t, d]: any) => <InfoCard key={t} icon={I} title={t}>{d}</InfoCard>)}
        </CardGrid>
      </div>
    </section>


    {/* Story */}
    <section className="py-16 lg:py-24">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12">
        <figure className="lg:col-span-5">
          <img
            src="https://images.unsplash.com/photo-1519389950473-47ba0277781c?q=80&w=1400&auto=format&fit=crop"
            alt="Team collaborating around laptops"
            loading="lazy"
            className="aspect-[4/5] w-full rounded-2xl object-cover"
          />
        </figure>
        <div className="lg:col-span-7 lg:pt-4">
          <h2 className="text-[clamp(1.75rem,2.6vw,2.5rem)] font-extrabold leading-[1.04]">Who we are</h2>
          <div className="mt-6 max-w-[40rem] space-y-5 text-lg leading-relaxed text-[hsl(var(--ink-soft))]">
            <p>
              Founded in 2017, <strong className="text-[hsl(var(--ink))]">Speshway Solutions Private Limited</strong> is a legally registered IT
              services company headquartered in Hyderabad. We began with a simple vision: to bridge the gap between businesses and
              technology with complete integrity.
            </p>
            <p>
              We have grown from a small, passionate team into a full-service provider serving global clients. Our physical presence in
              Hyderabad and our transparent business practices are our commitment to being a reliable partner.
            </p>
          </div>
          <blockquote className="mt-8 max-w-[40rem] border-t-2 border-[hsl(var(--madder))] pt-5">
            <p className="font-display text-xl font-semibold leading-snug">
              We know individuals misuse our name. Speshway Solutions is a real company with a track record of over 300 successful projects.
            </p>
            <footer className="mt-4"><TextLink to="/fraud-notice">How to verify a Speshway job offer</TextLink></footer>
          </blockquote>
        </div>
      </div>
    </section>

    <Section title="What drives us">
      <CardGrid cols={4}>
        {values.map((v, i) => <InfoCard key={v.title} icon={[Target, Eye, Award, Users][i]} title={v.title}>{v.text}</InfoCard>)}
      </CardGrid>
    </Section>

    <Section alt title="Core expertise">
      <CardGrid cols={4}>
        {expertise.map((e, i) => (
          <Link key={e.title} to={e.to} className="block h-full"><InfoCard icon={[Code2, Smartphone, Cloud, Lightbulb][i]} title={e.title}>{e.text}</InfoCard></Link>
        ))}
      </CardGrid>
    </Section>

    {/* Process: the order carries information, so the steps are numbered */}
    <Section title="How a project runs">
      <CardGrid cols={4}>
        {process.map((p, i) => <InfoCard key={p.title} step={i + 1} title={p.title}>{p.text}</InfoCard>)}
      </CardGrid>
    </Section>

    {/* Journey */}
    <Section title="Our journey">
      <ol className="border-l-2 border-[hsl(var(--sky))]">
        {journey.map((j) => (
          <li key={j.year} className="relative grid gap-2 pb-6 pl-8 last:pb-0 sm:grid-cols-[8rem_1fr] sm:gap-8">
            <span className="absolute -left-[9px] top-3 h-4 w-4 rounded-full border-4 border-white bg-[hsl(var(--indigo))] shadow" aria-hidden="true" />
            <span className="tabular font-display text-3xl font-extrabold text-[hsl(var(--indigo))]">{j.year}</span>
            <div>
              <h3 className="text-xl font-bold">{j.title}</h3>
              <p className="mt-1 max-w-[40rem] text-[hsl(var(--ink-soft))]">{j.text}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-12 flex flex-wrap gap-x-8 gap-y-3">
        <Link to="/team" className="inline-flex items-center gap-1.5 font-semibold underline decoration-2 underline-offset-4">Meet the team <ArrowRight className="h-4 w-4" /></Link>
        <Link to="/career" className="inline-flex items-center gap-1.5 font-semibold underline decoration-2 underline-offset-4">Work with us <ArrowRight className="h-4 w-4" /></Link>
      </div>
    </Section>

    <section className="border-t border-[hsl(var(--thread))] py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <InternalLinks title="Learn more about Speshway" layout="cards" limit={6} />
      </div>
    </section>

    <CloseBand />
  </LoomPage>
);

export default About;
