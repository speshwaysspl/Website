import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Mail, Phone, MapPin, Clock, ArrowRight, Check, Loader2, Linkedin, Instagram, Youtube, Facebook } from "lucide-react";
import api from "@/lib/api";
import { SEO_KEYWORDS } from "@/lib/seo-utils";
import InternalLinks from "@/components/InternalLinks";
import { LoomPage, PageHero, btn, field } from "@/components/loom/Page";

const topics = ["Web Development", "Mobile Applications", "Business ERP/Payroll", "Digital Transformation", "General Partnership"];

const empty = { name: "", email: "", phone: "", subject: "", message: "" };

const Contact = () => {
  const [form, setForm] = useState(empty);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setState("sending");
    setError("");
    try {
      await api.post("/contact/submit", { ...form, type: "contact" });
      setState("sent");
      setForm(empty);
    } catch (err: any) {
      setError(err?.response?.data?.message || "Your message didn't send. Check your connection and try again, or email info@speshway.com.");
      setState("error");
    }
  };

  return (
    <LoomPage>
            <Helmet>
        <title>Contact Us | {SEO_KEYWORDS.seoTitles[0]} | Speshway Solutions</title>
        <meta name="description" content={`Contact the official Speshway Solutions team at T-Hub Hyderabad. Get in touch for ${SEO_KEYWORDS.seoTitles[0]}, ${SEO_KEYWORDS.primary[0]}, and ${SEO_KEYWORDS.primary[1]}. Best IT Company in Hyderabad.`} />
        <meta name="keywords" content={[
          ...SEO_KEYWORDS.seoTitles,
          ...SEO_KEYWORDS.primary,
          ...SEO_KEYWORDS.seoKeywords,
          ...SEO_KEYWORDS.googleBusiness,
          ...SEO_KEYWORDS.highRanking,
          "Speshway contact",
          "software company near me",
          "IT consultation Hyderabad",
          "SEO_KEYWORDS"
        ].join(", ")} />
        <link rel="canonical" href="https://speshway.com/contact" />
        <meta property="og:title" content={`Contact Official Speshway Solutions | ${SEO_KEYWORDS.seoTitles[3]}`} />
        <meta property="og:description" content="Get a free consultation with the official best software company in Hyderabad at T-Hub." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://speshway.com/contact" />
        <meta property="og:image" content="https://speshway.com/logo.png" />
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="Contact Speshway Solutions" />
        <meta name="twitter:description" content="Get a free consultation with our experts." />
        <link rel="me" href="https://www.facebook.com/people/Speshway-Solutions/61584485021568/" />
        <link rel="me" href="https://x.com/SpeshwayM56509" />
        <link rel="me" href="https://www.linkedin.com/company/speshway-solutions-pvt-ltd/" />
        <link rel="me" href="https://www.instagram.com/speshwaysolutionsofficial/" />
        <link rel="me" href="https://www.youtube.com/@speshwaysolutionspvtltd" />
        <script type="application/ld+json">{JSON.stringify({
          "@context":"https://schema.org",
          "@type":"ContactPage",
          "url":"https://speshway.com/contact",
          "mainEntity": {
            "@type": "LocalBusiness",
            "name": "Speshway Solutions Private Limited",
            "image": "https://speshway.com/logo.png",
            "telephone": "+91 9100006020",
            "email": "info@speshway.com",
            "priceRange": "$$",
            "openingHoursSpecification": {
              "@type": "OpeningHoursSpecification",
              "dayOfWeek": [
                "Monday",
                "Tuesday",
                "Wednesday",
                "Thursday",
                "Friday"
              ],
              "opens": "10:00",
              "closes": "18:00"
            },
            "address": {
              "@type": "PostalAddress",
              "streetAddress": "T-Hub, Plot No 1/C, Sy No 83/1, Raidurgam, Knowledge City Rd, panmaktha",
              "addressLocality": "Hyderabad, Serilingampalle (M)",
              "addressRegion": "Telangana",
              "postalCode": "500032",
              "addressCountry": "IN"
            },
            "geo": {
              "@type": "GeoCoordinates",
              "latitude": "17.4340",
              "longitude": "78.3844"
            },
            "sameAs": [
              "https://www.facebook.com/people/Speshway-Solutions/61584485021568/",
              "https://www.linkedin.com/company/speshway-solutions-pvt-ltd/",
              "https://x.com/SpeshwayM56509",
              "https://www.instagram.com/speshwaysolutionsofficial/",
              "https://www.youtube.com/@speshwaysolutionspvtltd"
            ]
          }
        })}</script>
      </Helmet>

      <PageHero
        title="Talk to the Speshway team."
        intro="Have a question or want to discuss a project? Write to us, call, or visit our office at T-Hub, Hyderabad."
      />

      <section className="py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-12">
          {/* Facts column */}
          <div className="lg:col-span-5">
            <dl className="border-t border-[hsl(var(--thread))]">
              {[
                { Icon: Mail, dt: "Email", dd: <a href="mailto:info@speshway.com" className="hover:text-[hsl(var(--madder))]">info@speshway.com</a> },
                { Icon: Phone, dt: "Phone", dd: <a href="tel:+919100006020" className="tabular hover:text-[hsl(var(--madder))]">+91 91000 06020</a> },
                {
                  Icon: MapPin,
                  dt: "Office",
                  dd: (
                    <a
                      href="https://maps.google.com/?q=T-Hub,+Plot+No+1%2FC,+Sy+No+83%2F1,+Raidurgam,+Knowledge+City+Rd,+panmaktha,+Hyderabad,+Serilingampalle+(M),+Telangana+500032"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[hsl(var(--madder))]"
                    >
                      T-Hub, Plot No 1/C, Sy No 83/1, Raidurgam, Knowledge City Rd, Hyderabad, Serilingampalle (M), Telangana 500032
                    </a>
                  ),
                },
                { Icon: Clock, dt: "Hours", dd: <span>Monday to Friday, 10:00 to 18:00 IST. Office visits by appointment.</span> },
              ].map(({ Icon, dt, dd }) => (
                <div key={dt} className="flex gap-4 border-b border-[hsl(var(--thread))] py-5">
                  <Icon className="mt-1 h-5 w-5 shrink-0 text-[hsl(var(--madder))]" aria-hidden="true" />
                  <div>
                    <dt className="text-sm font-semibold text-[hsl(var(--ink-soft))]">{dt}</dt>
                    <dd className="mt-1 text-lg">{dd}</dd>
                  </div>
                </div>
              ))}
            </dl>

            <div className="mt-8">
              <h2 className="text-lg font-bold">Official channels</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                {[
                  { name: "LinkedIn", url: "https://www.linkedin.com/company/speshway-solutions-pvt-ltd/", Icon: Linkedin },
                  { name: "Instagram", url: "https://www.instagram.com/speshwaysolutionsofficial/", Icon: Instagram },
                  { name: "YouTube", url: "https://www.youtube.com/@speshwaysolutionspvtltd", Icon: Youtube },
                  { name: "Facebook", url: "https://www.facebook.com/people/Speshway-Solutions/61584485021568/", Icon: Facebook },
                ].map(({ name, url, Icon }) => (
                  <li key={name}>
                    <a href={url} target="_blank" rel="noopener noreferrer me" className="inline-flex h-11 items-center gap-2 border border-[hsl(var(--thread))] px-4 text-[15px] hover:border-[hsl(var(--ink))]">
                      <Icon className="h-4 w-4" aria-hidden="true" /> {name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-10 loom-sky rounded-[10px] p-6">
              <h2 className="font-display text-xl font-bold">Applying for a job?</h2>
              <p className="mt-2 text-[15px] text-[hsl(var(--ink-soft))]">Send your resume through the careers page. We never charge candidates any fee.</p>
              <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-[15px] font-semibold">
                <Link to="/send-resume" className="inline-flex items-center gap-1.5 underline decoration-2 underline-offset-4">Send resume <ArrowRight className="h-4 w-4" /></Link>
                <Link to="/fraud-notice" className="inline-flex items-center gap-1.5 underline decoration-2 underline-offset-4">Verify an offer <ArrowRight className="h-4 w-4" /></Link>
              </div>
            </div>
          </div>

          {/* Form */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-[hsl(var(--thread))] bg-[hsl(var(--card))] p-6 sm:p-10">
              {state === "sent" ? (
                <div role="status" className="py-10">
                  <Check className="h-8 w-8 text-[hsl(var(--indigo))]" aria-hidden="true" />
                  <h2 className="mt-3 text-3xl font-bold">Message received.</h2>
                  <p className="mt-2 text-[hsl(var(--ink-soft))]">Our team will reply from an @speshway.com address.</p>
                  <button type="button" onClick={() => setState("idle")} className={`${btn.outline} mt-6`}>Send another message</button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="grid gap-5">
                  <h2 className="text-3xl font-bold">Send a message</h2>
                  <div className="grid gap-5 sm:grid-cols-2">
                    <label className="grid gap-1.5 text-sm font-medium">Full name
                      <input required autoComplete="name" value={form.name} onChange={set("name")} className={field} />
                    </label>
                    <label className="grid gap-1.5 text-sm font-medium">Email
                      <input required type="email" autoComplete="email" value={form.email} onChange={set("email")} className={field} />
                    </label>
                    <label className="grid gap-1.5 text-sm font-medium">Phone <span className="font-normal text-[hsl(var(--ink-soft))]">(optional)</span>
                      <input type="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} className={field} />
                    </label>
                    <label className="grid gap-1.5 text-sm font-medium">Subject
                      <input required list="contact-topics" value={form.subject} onChange={set("subject")} className={field} placeholder="Pick a topic or type your own" />
                      <datalist id="contact-topics">{topics.map((t) => <option key={t} value={t} />)}</datalist>
                    </label>
                  </div>
                  <fieldset>
                    <legend className="text-sm font-medium">Quick topics</legend>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {topics.map((t) => {
                        const on = form.subject === t;
                        return (
                          <button
                            key={t}
                            type="button"
                            aria-pressed={on}
                            onClick={() => setForm((f) => ({ ...f, subject: t }))}
                            className={`min-h-[40px] border px-3.5 text-[15px] transition-colors ${on ? "border-[hsl(var(--indigo))] bg-[hsl(var(--indigo))] text-[hsl(var(--cotton))]" : "border-[hsl(var(--thread))] hover:border-[hsl(var(--ink))]"}`}
                          >
                            {t}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>
                  <label className="grid gap-1.5 text-sm font-medium">Message
                    <textarea required rows={5} value={form.message} onChange={set("message")} className={`${field} h-auto py-3`} placeholder="What are you building, and by when?" />
                  </label>
                  {state === "error" && <p role="alert" className="text-sm font-medium text-[hsl(var(--madder))]">{error}</p>}
                  <button type="submit" disabled={state === "sending"} className={`${btn.primary} sm:justify-self-start`}>
                    {state === "sending" ? <><Loader2 className="h-4 w-4 animate-spin" /> Sending…</> : <>Send message <ArrowRight className="h-4 w-4" /></>}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-[hsl(var(--thread))] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <InternalLinks title="Explore more Speshway information" layout="chips" limit={10} />
        </div>
      </section>
    </LoomPage>
  );
};

export default Contact;
