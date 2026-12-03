import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { Mail, Linkedin, Instagram, Youtube, Facebook, BadgeIndianRupee, MailCheck, Video, Building2 } from "lucide-react";
import InternalLinks from "@/components/InternalLinks";
import SenderCheck from "@/components/loom/SenderCheck";
import { LoomPage, PageHero, Section, btn, CardGrid, InfoCard } from "@/components/loom/Page";

const scamSteps = [
  { title: "Unsolicited contact", text: "Scammers reach out via WhatsApp, Telegram, or unofficial Gmail addresses offering entry-level or remote jobs (like 'Data Entry' or 'App Reviewer') with inflated pay." },
  { title: "Instant 'interview'", text: "They run a fake interview over chat or send a simple questionnaire, skip any technical assessment, and offer the job straight away." },
  { title: "Rapid offer letter", text: "A professional-looking but fake offer letter arrives, often misusing Speshway's registered Hyderabad address, registration numbers and logo." },
  { title: "The demand for fees", text: "They ask you to pay a 'security deposit', 'laptop insurance' or 'mandatory training materials'. Speshway has a zero-fee recruitment policy." },
];

const rules = [
  { title: "Zero fees", text: "Speshway Solutions never requests security deposits, laptop configuration charges, background check fees, or training payments at any stage." },
  { title: "Official domains only", text: "All hiring emails, online tests and offer letters come only from @speshway.com or @speshwaysolutions.in addresses." },
  { title: "Real video interviews", text: "We never make offers from a text questionnaire alone. Our process includes face-to-face video interviews with technical managers." },
  { title: "A physical office", text: "Our hub is at T-Hub, Knowledge City, Hyderabad. Scammers often post remote listings with no verifiable technical oversight." },
];

const channels = [
  { name: "LinkedIn", url: "https://www.linkedin.com/company/speshway-solutions-pvt-ltd/", Icon: Linkedin },
  { name: "Instagram", url: "https://www.instagram.com/speshwaysolutionsofficial/", Icon: Instagram },
  { name: "YouTube", url: "https://www.youtube.com/@speshwaysolutionspvtltd", Icon: Youtube },
  { name: "Facebook", url: "https://www.facebook.com/people/Speshway-Solutions/61584485021568/", Icon: Facebook },
];

const FraudNotice = () => (
  <LoomPage>
          <Helmet>
        <title>Speshway Solutions: Real or Fake? | Official Verification & Fraud Alert</title>
        <meta name="description" content="Is Speshway Solutions real or fake? Get official verification here. Learn how to identify fraudulent job offers and avoid recruitment scams. Speshway Solutions is a registered IT company in Hyderabad." />
        <meta name="keywords" content="Speshway Solutions real or fake, is speshway real, speshway solutions legitimacy, speshway solutions fake, recruitment scam, Speshway Solutions, job offer verification, speshway solutions official verification" />
        <link rel="canonical" href="https://speshway.com/fraud-notice" />
      </Helmet>

    <PageHero
      tone="indigo"
      title="Is that Speshway job offer real? Check it here."
      intro="Speshway Solutions Private Limited is a registered IT company at T-Hub, Hyderabad. Paste the email address of the recruiter who contacted you."
    >
      <div className="max-w-2xl"><SenderCheck light /></div>
    </PageHero>

    <Section title="How the scam usually works" intro="Knowing the pattern is the best way to protect your personal details and savings.">
      <CardGrid cols={4}>
        {scamSteps.map((s, i) => <InfoCard key={s.title} step={i + 1} title={s.title}>{s.text}</InfoCard>)}
      </CardGrid>
    </Section>

    <Section alt title="How real Speshway hiring works">
      <CardGrid cols={4}>
        {rules.map((r, i) => <InfoCard key={r.title} icon={[BadgeIndianRupee, MailCheck, Video, Building2][i]} title={r.title}>{r.text}</InfoCard>)}
      </CardGrid>
    </Section>

    <Section title="Our only official accounts" intro="People have spread false warnings on social networks. Trust company posts, job listings and addresses only from these accounts.">
      <ul className="flex flex-wrap gap-2">
        {channels.map(({ name, url, Icon }) => (
          <li key={name}>
            <a href={url} target="_blank" rel="noopener noreferrer me" className="inline-flex h-12 items-center gap-2 rounded-2xl border border-[hsl(var(--thread))] bg-[hsl(var(--card))] px-5 text-[15px] font-medium hover:border-[hsl(var(--ink))]">
              <Icon className="h-4 w-4" aria-hidden="true" /> {name}
            </a>
          </li>
        ))}
      </ul>
    </Section>

    <section className="loom-sky mx-3 rounded-[10px]">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:py-20">
        <div className="lg:col-span-8">
          <h2 className="text-[clamp(1.75rem,2.6vw,2.5rem)] font-extrabold leading-[1.04]">Been contacted by a scammer?</h2>
          <p className="mt-4 max-w-[40rem] text-lg text-[#45545e]">
            Don't share personal documents or send money. Report their profiles, WhatsApp numbers or documents to us, and we'll take it from there.
          </p>
        </div>
        <div className="flex flex-wrap items-end gap-3 lg:col-span-4 lg:justify-end">
          <a href="mailto:info@speshway.com?subject=Recruitment%20fraud%20report" className={btn.primary}><Mail className="h-4 w-4" /> Report to info@speshway.com</a>
          <Link to="/career" className={btn.onDark}>See real openings</Link>
        </div>
      </div>
    </section>

    <section className="py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <InternalLinks title="Verified resources for job seekers" layout="cards" limit={6} />
      </div>
    </section>
  </LoomPage>
);

export default FraudNotice;
