import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, MapPin, Mail, Phone } from "lucide-react";
import SEO from "./SEO";
import InternalLinks from "./InternalLinks";
import { buildSpeshwaySiteNavigationSchema } from "@/lib/seo-utils";
import { LoomPage, PageHero, btn } from "@/components/loom/Page";

interface FAQItem {
  question: string;
  answer: string;
  richAnswer?: React.ReactNode;
}

interface SEOLayoutProps {
  children: React.ReactNode;
  title: string;
  description: string;
  keywords?: string;
  canonical: string;
  h1: string;
  faqItems: FAQItem[];
  breadcrumbItems: { name: string; item: string }[];
  summaryBox?: React.ReactNode;
  schema?: any[];
}

/** Long-form article styling for the SEO/trust pages' free-form children. */
const articleCls = [
  "max-w-none text-lg leading-[1.75] text-[hsl(var(--ink-soft))] [&>:is(h2,h3,h4)]:text-[hsl(var(--ink))]",
  "[&_h2]:mt-14 [&_h2]:text-3xl [&_h2]:font-extrabold [&_h2]:leading-tight",
  "[&_h3]:mt-10 [&_h3]:text-2xl [&_h3]:font-bold",
  "[&_h4]:mt-8 [&_h4]:text-xl [&_h4]:font-bold",
  "[&_p]:mt-5 [&_p]:max-w-[44rem]",
  "[&_ul]:mt-5 [&_ul]:space-y-2 [&_ul]:pl-5 [&_ul]:list-disc [&_ol]:mt-5 [&_ol]:space-y-2 [&_ol]:pl-5 [&_ol]:list-decimal",
  "[&_li::marker]:text-[hsl(var(--madder))]",
  "[&_strong]:text-[hsl(var(--ink))]",
  "[&_a]:font-semibold [&_a]:underline [&_a]:decoration-2 [&_a]:underline-offset-4 hover:[&_a]:text-[hsl(var(--madder))]",
  "[&_table]:mt-6 [&_table]:w-full [&_table]:text-[15px] [&_th]:border-b-2 [&_th]:border-[hsl(var(--ink))] [&_th]:py-2 [&_th]:text-left [&_td]:border-b [&_td]:border-[hsl(var(--thread))] [&_td]:py-2",
  "[&_blockquote]:mt-6 [&_blockquote]:border-t-2 [&_blockquote]:border-[hsl(var(--madder))] [&_blockquote]:pt-4 [&_blockquote]:font-display [&_blockquote]:text-xl",
].join(" ");

const SEOLayout = ({ children, title, description, keywords, canonical, h1, faqItems, breadcrumbItems, summaryBox, schema = [] }: SEOLayoutProps) => {
  const navigationSchema = buildSpeshwaySiteNavigationSchema("https://speshway.com");

  return (
    <LoomPage>
      <SEO
        title={title}
        description={description}
        keywords={keywords}
        canonical={canonical}
        faqSchema={faqItems}
        breadcrumbSchema={breadcrumbItems}
        schema={[navigationSchema, ...schema]}
      />

      <PageHero
        crumbs={[{ to: "/", label: "Home" }, ...breadcrumbItems.slice(0, -1).map((b) => ({ to: b.item, label: b.name }))]}
        title={h1}
      >
        {summaryBox && <div className="max-w-3xl border-t border-[hsl(var(--cotton)/0.35)] pt-5 text-lg text-[#45545e] [&_a]:underline [&_strong]:text-[hsl(var(--cotton))]">{summaryBox}</div>}
      </PageHero>

      <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:py-20">
        <article className="lg:col-span-8">
          <div className={articleCls}>{children}</div>

          {faqItems.length > 0 && (
            <section className="mt-16 border-t border-[hsl(var(--thread))] pt-10">
              <h2 className="text-3xl font-extrabold">People also ask</h2>
              <div className="mt-6">
                {faqItems.map((faq, i) => (
                  <details key={i} className="group border-b border-[hsl(var(--thread))]">
                    <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-5 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                      {faq.question}
                      <span className="text-2xl leading-none text-[hsl(var(--madder))] transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                    </summary>
                    <div className="max-w-[44rem] pb-6 leading-relaxed text-[hsl(var(--ink-soft))]">{faq.richAnswer ?? faq.answer}</div>
                  </details>
                ))}
              </div>
            </section>
          )}

          <section className="mt-16 border-t border-[hsl(var(--thread))] pt-12">
            <InternalLinks layout="cards" />
          </section>
        </article>

        <aside className="lg:col-span-4">
          <div className="space-y-6 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-[hsl(var(--thread))] bg-[hsl(var(--card))] p-6">
              <h2 className="text-xl font-bold">Verify Speshway Solutions</h2>
              <p className="mt-2 text-[15px] text-[hsl(var(--ink-soft))]">Unsure about a job offer or company detail? Check with our official team.</p>
              <div className="mt-5 grid gap-3">
                <Link to="/fraud-notice" className={btn.primary}>Verify a job offer <ArrowRight className="h-4 w-4" /></Link>
                <Link to="/contact" className={btn.outline}>Contact us</Link>
              </div>
            </div>
            <dl className="border-t border-[hsl(var(--thread))] text-[15px]">
              <div className="flex gap-3 border-b border-[hsl(var(--thread))] py-4">
                <dt className="sr-only">Office</dt>
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[hsl(var(--madder))]" aria-hidden="true" />
                <dd>T-Hub, Raidurgam, Knowledge City, Hyderabad, Telangana 500032</dd>
              </div>
              <div className="flex gap-3 border-b border-[hsl(var(--thread))] py-4">
                <dt className="sr-only">Phone</dt>
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[hsl(var(--madder))]" aria-hidden="true" />
                <dd><a href="tel:+919100006020" className="tabular hover:text-[hsl(var(--madder))]">+91 91000 06020</a></dd>
              </div>
              <div className="flex gap-3 border-b border-[hsl(var(--thread))] py-4">
                <dt className="sr-only">Email</dt>
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[hsl(var(--madder))]" aria-hidden="true" />
                <dd><a href="mailto:info@speshway.com" className="hover:text-[hsl(var(--madder))]">info@speshway.com</a></dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </LoomPage>
  );
};

export default SEOLayout;
