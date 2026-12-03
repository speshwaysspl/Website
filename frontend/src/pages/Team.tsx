import { Helmet } from "react-helmet-async";
import { useQuery } from "@tanstack/react-query";
import { Linkedin, Mail } from "lucide-react";
import api from "@/lib/api";
import { getOptimizedImageUrl } from "@/lib/utils";
import { SEO_KEYWORDS } from "@/lib/seo-utils";
import InternalLinks from "@/components/InternalLinks";
import { LoomPage, PageHero, Section, CloseBand, Skeleton, StateMessage, TextLink } from "@/components/loom/Page";

const principles = [
  { title: "Innovation first", text: "We keep exploring new approaches to solve complex technology problems." },
  { title: "One team", text: "Engineering, product strategy and design work together on every project." },
  { title: "Growth", text: "We encourage continuous learning and clear career progression." },
];

const life = [
  { title: "Real engineering", text: "Tackling enterprise problems with modern technology stacks." },
  { title: "T-Hub ecosystem", text: "Working within India's largest innovation community in Hyderabad." },
  { title: "Launch celebrations", text: "Marking project deployments and client milestones together." },
  { title: "Continuous upskilling", text: "Support for courses, certifications and tech workshops." },
  { title: "Team outings", text: "Gaming nights, off-site trips and sports." },
  { title: "Inclusive culture", text: "Diverse minds, flexible workspaces and psychological safety." },
];

const Team = () => {
  // No placeholder people: when the API is down the page still carries the culture content below.
  const { data: team, isLoading, isError } = useQuery({
    queryKey: ["team"],
    queryFn: () => api.get("/team").then((res) => res.data),
  });
  const members: any[] = Array.isArray(team) ? team : [];

  return (
    <LoomPage>
            <Helmet>
        <title>Meet the Elite Engineering Team | Speshway Solutions Hyderabad</title>
        <meta name="description" content={`Meet the expert software engineers, product designers, and AI specialists at Speshway Solutions. Explore our premium work culture at T-Hub Hyderabad.`} />
        <meta name="keywords" content={[
          ...SEO_KEYWORDS.seoTitles,
          ...SEO_KEYWORDS.primary,
          ...SEO_KEYWORDS.seoKeywords,
          ...SEO_KEYWORDS.highRanking,
          "Speshway team",
          "official speshway solutions team",
          "software engineer company in hyderabad",
          "T-Hub team members"
        ].join(", ")} />
        <link rel="canonical" href="https://speshway.com/team" />
        {/* Person schema only for real, API-backed team members — never for
            the demo/placeholder fallback entries used when the API is down. */}
        {Array.isArray(team) && team.length > 0 && (
          <script type="application/ld+json">
            {JSON.stringify({
              "@context": "https://schema.org",
              "@type": "ItemList",
              "itemListElement": team.map((member: any, index: number) => ({
                "@type": "ListItem",
                "position": index + 1,
                "item": {
                  "@type": "Person",
                  "name": member.name,
                  "jobTitle": member.role,
                  "worksFor": {
                    "@type": "Organization",
                    "name": "Speshway Solutions Private Limited",
                    "url": "https://speshway.com/"
                  },
                  ...(member.image?.url ? { "image": member.image.url } : {}),
                  ...(member.linkedin ? { "sameAs": [member.linkedin] } : {}),
                  ...(member.email ? { "email": member.email } : {})
                }
              }))
            })}
          </script>
        )}
      </Helmet>

      <PageHero
        title="The people behind Speshway."
        intro="Software engineers, designers and product people working together at T-Hub, Hyderabad."
      />

      <Section>
        {isLoading ? (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4" aria-busy="true" aria-label="Loading team">
            {[0, 1, 2, 3].map((i) => <Skeleton key={i} className="aspect-[4/5]" />)}
          </div>
        ) : members.length > 0 ? (
          <ul className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {members.map((m) => (
              <li key={m._id}>
                {m.image?.url ? (
                  <img src={getOptimizedImageUrl(m.image.url)} alt={m.name} loading="lazy" className="aspect-[4/5] w-full object-cover" />
                ) : (
                  <div className="font-display flex aspect-[4/5] w-full items-center justify-center bg-[hsl(var(--indigo))] text-6xl font-extrabold text-[hsl(var(--cotton))]" aria-hidden="true">
                    {m.name?.charAt(0)}
                  </div>
                )}
                <h2 className="mt-4 text-xl font-bold">{m.name}</h2>
                {m.role && <p className="text-[15px] font-medium text-[hsl(var(--madder))]">{m.role}</p>}
                {m.bio && <p className="mt-2 text-[15px] text-[hsl(var(--ink-soft))]">{m.bio}</p>}
                {(m.linkedin || m.email) && (
                  <div className="mt-3 flex gap-1">
                    {m.linkedin && (
                      <a href={m.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${m.name} on LinkedIn`} className="flex h-11 w-11 items-center justify-center border border-[hsl(var(--thread))] hover:border-[hsl(var(--ink))]">
                        <Linkedin className="h-4 w-4" />
                      </a>
                    )}
                    {m.email && (
                      <a href={`mailto:${m.email}`} aria-label={`Email ${m.name}`} className="flex h-11 w-11 items-center justify-center border border-[hsl(var(--thread))] hover:border-[hsl(var(--ink))]">
                        <Mail className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <StateMessage>{isError ? "Team profiles couldn't load right now. Please refresh in a moment." : "Team profiles are being updated."}</StateMessage>
        )}
      </Section>

      <Section alt title="How we work">
        <dl className="grid gap-10 md:grid-cols-3">
          {principles.map((p) => (
            <div key={p.title} className="border-t-2 border-[hsl(var(--indigo))] pt-5">
              <dt className="text-2xl font-bold">{p.title}</dt>
              <dd className="mt-2 text-[hsl(var(--ink-soft))]">{p.text}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section title="Life at Speshway" action={<TextLink to="/career">See open roles</TextLink>}>
        <ul className="grid border-t border-[hsl(var(--thread))] sm:grid-cols-2 lg:grid-cols-3">
          {life.map((l) => (
            <li key={l.title} className="border-b border-[hsl(var(--thread))] py-6 sm:pr-8">
              <h3 className="text-lg font-bold">{l.title}</h3>
              <p className="mt-1 text-[hsl(var(--ink-soft))]">{l.text}</p>
            </li>
          ))}
        </ul>
      </Section>

      <section className="border-t border-[hsl(var(--thread))] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <InternalLinks title="More about Speshway" layout="chips" limit={8} />
        </div>
      </section>

      <CloseBand />
    </LoomPage>
  );
};

export default Team;
