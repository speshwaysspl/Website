import { useParams, Navigate, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight } from "lucide-react";
import InternalLinks from "@/components/InternalLinks";
import SEO from "@/components/SEO";
import { getServiceBySlug, SERVICES } from "@/lib/services-data";
import api from "@/lib/api";
import { getOptimizedImageUrl } from "@/lib/utils";
import { getTechIcon } from "@/lib/tech-icons";
import { LoomPage, PageHero, btn } from "@/components/loom/Page";


const ServiceDetail = () => {
  const { serviceSlug } = useParams<{ serviceSlug: string }>();
  const service = serviceSlug ? getServiceBySlug(serviceSlug) : undefined;

  const { data: portfolios } = useQuery({
    queryKey: ["portfolios"],
    queryFn: () => api.get("/portfolios").then((res) => res.data),
    enabled: !!service,
  });

  if (!service) {
    return <Navigate to="/404" replace />;
  }


  const relatedProjects = Array.isArray(portfolios)
    ? portfolios
        .filter((p: any) =>
          service.portfolioCategoryMatches.some((kw) =>
            (p.category || "").toLowerCase().includes(kw.toLowerCase())
          )
        )
        .slice(0, 3)
    : [];

  const otherServices = SERVICES.filter((s) => s.slug !== service.slug).slice(0, 3);

  const canonical = `/services/${service.slug}`;
  const pageTitle = `${service.title} | Speshway Solutions`;

  return (
    <LoomPage>
            <SEO
        title={pageTitle}
        description={`${service.description} Speshway Solutions delivers ${service.shortTitle.toLowerCase()} from T-Hub, Hyderabad — real projects, real technologies.`}
        canonical={canonical}
        keywords={[service.title, service.shortTitle, ...service.technologies, "Speshway Solutions Hyderabad"].join(", ")}
        faqSchema={service.faqs}
        breadcrumbSchema={[
          { name: "Services", item: "/services" },
          { name: service.shortTitle, item: canonical },
        ]}
        schema={[
          {
            "@context": "https://schema.org",
            "@type": "Service",
            "name": service.shortTitle,
            "description": service.description,
            "provider": {
              "@type": "Organization",
              "name": "Speshway Solutions Private Limited",
              "url": "https://speshway.com/",
            },
            "areaServed": {
              "@type": "City",
              "name": "Hyderabad",
            },
            "url": `https://speshway.com${canonical}`,
          },
        ]}
      />

      <PageHero
        crumbs={[{ to: "/", label: "Home" }, { to: "/services", label: "Services" }]}
        title={service.title}
        intro={service.description}
      >
        <Link to="/contact" className={btn.primary}>Discuss your {service.shortTitle.toLowerCase()} project <ArrowRight className="h-4 w-4" /></Link>
      </PageHero>

      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:py-24">
        <article className="space-y-16 lg:col-span-8">
          <section>
            <h2 className="text-3xl font-extrabold">What's included</h2>
            <ul className="mt-8 grid border-t border-[hsl(var(--thread))] sm:grid-cols-2">
              {service.features.map((f) => (
                <li key={f} className="flex items-center gap-3 border-b border-[hsl(var(--thread))] py-4 text-[15px] sm:odd:pr-6 sm:even:pl-6">
                  <span className="h-px w-5 shrink-0 bg-[hsl(var(--madder))]" aria-hidden="true" />{f}
                </li>
              ))}
            </ul>
          </section>

          <section>
            <h2 className="text-3xl font-extrabold">Technologies we use</h2>
            <ul className="mt-8 flex flex-wrap gap-2">
              {service.technologies.map((tech) => {
                const TechIcon = getTechIcon(tech);
                return (
                  <li key={tech} className="inline-flex items-center gap-2 rounded-2xl border border-[hsl(var(--thread))] bg-[hsl(var(--card))] px-3.5 py-2 text-[15px]">
                    <TechIcon className="h-4 w-4 shrink-0 text-[hsl(var(--indigo))]" aria-hidden="true" />{tech}
                  </li>
                );
              })}
            </ul>
          </section>

          {relatedProjects.length > 0 && (
            <section>
              <h2 className="text-3xl font-extrabold">Related projects</h2>
              <ul className="mt-8 grid gap-8 sm:grid-cols-2">
                {relatedProjects.map((p: any) => (
                  <li key={p._id}>
                    <Link to={`/projects/${p.slug || p._id}`} className="group block">
                      {p.image?.url && (
                        <div className="overflow-hidden bg-[hsl(var(--thread))]">
                          <img src={getOptimizedImageUrl(p.image.url)} alt="" loading="lazy" className="aspect-video w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                        </div>
                      )}
                      <h3 className="mt-3 text-lg font-bold group-hover:text-[hsl(var(--madder))]">{p.title}</h3>
                      {p.category && <p className="text-[15px] text-[hsl(var(--ink-soft))]">{p.category}</p>}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section>
            <h2 className="text-3xl font-extrabold">Frequently asked questions</h2>
            <div className="mt-8 border-t border-[hsl(var(--thread))]">
              {service.faqs.map((faq) => (
                <details key={faq.question} className="group border-b border-[hsl(var(--thread))]">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                    {faq.question}
                    <span className="text-2xl leading-none text-[hsl(var(--madder))] transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                  </summary>
                  <p className="max-w-[42rem] pb-6 text-[hsl(var(--ink-soft))]">{faq.answer}</p>
                </details>
              ))}
            </div>
          </section>

          <section className="border-t border-[hsl(var(--thread))] pt-12">
            <InternalLinks layout="cards" />
          </section>
        </article>

        <aside className="lg:col-span-4">
          <div className="sticky top-24 rounded-2xl border border-[hsl(var(--thread))] bg-[hsl(var(--card))] p-6">
            <h2 className="text-xl font-bold">Get a free consultation</h2>
            <p className="mt-2 text-[15px] text-[hsl(var(--ink-soft))]">
              Talk to our team at T-Hub, Hyderabad about your {service.shortTitle.toLowerCase()} project.
            </p>
            <Link to="/contact" className={`${btn.primary} mt-5 w-full`}>Contact us <ArrowRight className="h-4 w-4" /></Link>
            <h3 className="mt-8 border-t border-[hsl(var(--thread))] pt-6 text-sm font-semibold text-[hsl(var(--ink-soft))]">Other services</h3>
            <ul className="mt-3 space-y-1">
              {otherServices.map((s) => (
                <li key={s.slug}>
                  <Link to={`/services/${s.slug}`} className="inline-block py-1.5 text-[15px] hover:text-[hsl(var(--madder))]">{s.shortTitle}</Link>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </LoomPage>
  );
};

export default ServiceDetail;
