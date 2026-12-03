import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Search } from "lucide-react";
import { SEO_KEYWORDS } from "@/lib/seo-utils";
import InternalLinks from "@/components/InternalLinks";
import { LoomPage, PageHero, CloseBand, StateMessage } from "@/components/loom/Page";

import { faqs } from "@/lib/faq-data";


const categories = [
  { id: "all", label: "All questions" },
  { id: "trust", label: "Trust & authenticity" },
  { id: "services", label: "Services & tech" },
  { id: "process", label: "Process & delivery" },
] as const;

type Cat = (typeof categories)[number]["id"];

const FAQ = () => {
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState<Cat>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return faqs.filter(
      (f) => (cat === "all" || f.category === cat) && (!q || f.question.toLowerCase().includes(q) || f.answer.toLowerCase().includes(q)),
    );
  }, [query, cat]);

  return (
    <LoomPage>
            <Helmet>
        <title>FAQ | Legitimacy, Services & Operations | Speshway Solutions Hyderabad</title>
        <meta name="description" content={`Find official answers about ${SEO_KEYWORDS.seoTitles[0]}, IT services, and project verification at Speshway Solutions, the best IT company in Hyderabad.`} />
        <meta name="keywords" content={[
          ...SEO_KEYWORDS.seoTitles,
          ...SEO_KEYWORDS.primary,
          ...SEO_KEYWORDS.seoKeywords,
          ...SEO_KEYWORDS.highRanking,
          "Speshway Solutions real or fake",
          "is speshway real",
          "Speshway FAQ",
          "IT questions"
        ].join(", ")} />
        <link rel="canonical" href="https://speshway.com/faq" />
      </Helmet>

      <PageHero title="Questions people ask about Speshway." intro="Answers about our legitimacy, services and how projects run. Can't find yours? Ask us directly." />

      <section className="py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-24">
              <label htmlFor="faq-search" className="text-sm font-medium">Search questions</label>
              <div className="relative mt-1.5">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[hsl(var(--ink-soft))]" aria-hidden="true" />
                <input
                  id="faq-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="e.g. registration, payment, timeline"
                  className="h-12 w-full rounded-2xl border border-[hsl(var(--thread))] bg-[hsl(var(--card))] pl-9 pr-3 text-[15px] focus:border-[hsl(var(--indigo))] focus:outline-none"
                />
              </div>
              <div role="group" aria-label="Filter by topic" className="mt-6 flex flex-wrap gap-2 lg:flex-col lg:items-stretch">
                {categories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    aria-pressed={cat === c.id}
                    onClick={() => setCat(c.id)}
                    className={`min-h-[44px] border px-4 text-left text-[15px] transition-colors ${
                      cat === c.id ? "border-[hsl(var(--indigo))] bg-[hsl(var(--indigo))] text-[hsl(var(--cotton))]" : "border-[hsl(var(--thread))] hover:border-[hsl(var(--ink))]"
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
              <p className="mt-8 text-[hsl(var(--ink-soft))]">
                Still unsure? <Link to="/contact" className="font-semibold text-[hsl(var(--ink))] underline">Contact us</Link> or{" "}
                <Link to="/fraud-notice" className="font-semibold text-[hsl(var(--ink))] underline">verify a job offer</Link>.
              </p>
            </div>
          </div>

          <div className="lg:col-span-8">
            <p className="text-sm text-[hsl(var(--ink-soft))]" aria-live="polite">{filtered.length} {filtered.length === 1 ? "question" : "questions"}</p>
            {filtered.length > 0 ? (
              <div className="mt-3 border-t border-[hsl(var(--thread))]">
                {filtered.map((f) => (
                  <details key={f.question} className="group border-b border-[hsl(var(--thread))]">
                    <summary className="flex cursor-pointer list-none items-start justify-between gap-4 py-5 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                      {f.question}
                      <span className="text-2xl leading-none text-[hsl(var(--madder))] transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                    </summary>
                    <p className="max-w-[44rem] pb-6 leading-relaxed text-[hsl(var(--ink-soft))]">{f.answer}</p>
                  </details>
                ))}
              </div>
            ) : (
              <div className="mt-3">
                <StateMessage>
                  No questions match “{query}”.{" "}
                  <button type="button" onClick={() => { setQuery(""); setCat("all"); }} className="font-semibold text-[hsl(var(--ink))] underline">Clear filters</button>
                </StateMessage>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="border-t border-[hsl(var(--thread))] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <InternalLinks title="Related pages" layout="cards" limit={6} />
        </div>
      </section>

      <CloseBand title="Have a question we didn't answer?" />
    </LoomPage>
  );
};

export default FAQ;
