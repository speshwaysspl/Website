import { useParams, Navigate, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { CheckCircle2, ArrowRight, Code, Smartphone, Cloud, Database, Shield, Globe } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import InternalLinks from "@/components/InternalLinks";
import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getServiceBySlug, SERVICES } from "@/lib/services-data";
import api from "@/lib/api";
import { getOptimizedImageUrl } from "@/lib/utils";
import { getTechIcon } from "@/lib/tech-icons";

const iconMap: { [key: string]: any } = { Code, Smartphone, Cloud, Database, Shield, Globe };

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

  const Icon = iconMap[service.icon] || Code;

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
    <div className="min-h-screen bg-[#030712] text-foreground selection:bg-indigo-500/30">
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
      <Navbar />

      <main className="pt-32 pb-24">
        <div className="container mx-auto px-4 sm:px-6 max-w-5xl">
          {/* Breadcrumbs */}
          <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
            <Link to="/" className="hover:text-primary transition-colors">Home</Link>
            <span className="text-muted-foreground/50">/</span>
            <Link to="/services" className="hover:text-primary transition-colors">Services</Link>
            <span className="text-muted-foreground/50">/</span>
            <span>{service.shortTitle}</span>
          </nav>

          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center text-indigo-300 border border-indigo-500/30 mb-6">
            <Icon size={28} />
          </div>

          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-6 max-w-3xl">
            {service.title}
          </h1>
          <p className="text-lg text-gray-400 max-w-2xl mb-12 leading-relaxed">{service.description}</p>

          <div className="grid lg:grid-cols-3 gap-12">
            <article className="lg:col-span-2 space-y-12">
              <section>
                <h2 className="text-2xl font-bold mb-6">What's included</h2>
                <ul className="grid sm:grid-cols-2 gap-4">
                  {service.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3 bg-white/[0.02] border border-white/5 rounded-xl p-4">
                      <CheckCircle2 className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                      <span className="text-sm text-gray-300">{feature}</span>
                    </li>
                  ))}
                </ul>
              </section>

              <section>
                <h2 className="text-2xl font-bold mb-6">Technologies we use</h2>
                <div className="flex flex-wrap gap-2">
                  {service.technologies.map((tech) => {
                    const TechIcon = getTechIcon(tech);
                    return (
                      <span key={tech} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-sm text-indigo-300">
                        <TechIcon className="w-4 h-4 shrink-0" />
                        {tech}
                      </span>
                    );
                  })}
                </div>
              </section>

              {relatedProjects.length > 0 && (
                <section>
                  <h2 className="text-2xl font-bold mb-6">Related projects</h2>
                  <div className="grid sm:grid-cols-2 gap-6">
                    {relatedProjects.map((project: any) => (
                      <Link key={project._id} to={`/projects/${project.slug || project._id}`} className="group block">
                        <Card className="overflow-hidden bg-white/[0.02] border-white/5 hover:border-indigo-500/30 transition-all">
                          {project.image?.url && (
                            <div className="aspect-video overflow-hidden">
                              <img
                                src={getOptimizedImageUrl(project.image.url)}
                                alt={project.title}
                                loading="lazy"
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                            </div>
                          )}
                          <div className="p-4">
                            <h3 className="font-bold text-white group-hover:text-indigo-400 transition-colors">{project.title}</h3>
                            <p className="text-xs text-gray-500 mt-1">{project.category}</p>
                          </div>
                        </Card>
                      </Link>
                    ))}
                  </div>
                </section>
              )}

              <section>
                <h2 className="text-2xl font-bold mb-6">Frequently asked questions</h2>
                <div className="space-y-4">
                  {service.faqs.map((faq) => (
                    <div key={faq.question} className="bg-white/[0.02] border border-white/5 rounded-xl p-5">
                      <h3 className="font-semibold text-white mb-2">{faq.question}</h3>
                      <p className="text-sm text-gray-400 leading-relaxed">{faq.answer}</p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="pt-8 border-t border-white/5">
                <InternalLinks layout="cards" />
              </section>
            </article>

            <aside className="space-y-8">
              <div className="sticky top-28 bg-white/[0.02] border border-white/5 rounded-2xl p-6">
                <h3 className="text-xl font-bold mb-3">Get a free consultation</h3>
                <p className="text-sm text-gray-400 mb-6">
                  Talk to our team at T-Hub, Hyderabad about your {service.shortTitle.toLowerCase()} project.
                </p>
                <Button asChild className="w-full justify-between">
                  <Link to="/contact">
                    Contact Us <ArrowRight className="w-4 h-4" />
                  </Link>
                </Button>

                <div className="mt-8 pt-6 border-t border-white/5">
                  <h4 className="text-sm font-bold uppercase tracking-wider text-gray-500 mb-4">Other services</h4>
                  <ul className="space-y-2">
                    {otherServices.map((s) => (
                      <li key={s.slug}>
                        <Link to={`/services/${s.slug}`} className="text-sm text-gray-400 hover:text-indigo-400 transition-colors">
                          {s.shortTitle}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ServiceDetail;
