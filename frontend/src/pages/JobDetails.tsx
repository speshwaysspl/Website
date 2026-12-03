import { useQuery } from '@tanstack/react-query';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useEffect } from 'react';
import api from '@/lib/api';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { LoomPage, Skeleton, StateMessage, btn } from '@/components/loom/Page';

const JobDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data: job, isLoading, error } = useQuery({
    queryKey: ['job', id],
    queryFn: () => api.get(`/jobs/${id}`).then(res => res.data),
    enabled: !!id,
  });

  // If reached via a legacy /career/<id> link but the job now has a
  // canonical slug, swap the URL without a full reload (the server also
  // 301s direct hits on the old URL — see backend/index.js).
  useEffect(() => {
    if (job?.slug && id && job.slug !== id) {
      navigate(`/career/${job.slug}`, { replace: true });
    }
  }, [job?.slug, id, navigate]);

  const canonicalUrl = `https://speshway.com/career/${job?.slug || id || ''}`;

  const facts = job
    ? [
        ["Job number", job.jobNumber],
        ["Category", job.department],
        ["Location", job.location],
        ["Experience", job.experience],
        ["Employment type", job.type ? String(job.type).replace("_", " ").toLowerCase() : undefined],
        ["Published", job.postedAt ? new Date(job.postedAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : undefined],
      ].filter(([, v]) => v !== undefined && v !== null && v !== "")
    : [];

  return (
    <LoomPage>
            <Helmet>
        <title>{job ? `${job.title} – Careers | Speshway Solutions` : 'Careers | Speshway Solutions'}</title>
        <meta name="description" content={job?.description || 'Open roles at Speshway Solutions.'} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:title" content={job ? `${job.title} – Careers | Speshway Solutions` : 'Careers | Speshway Solutions'} />
        <meta property="og:description" content={job?.description || 'Open roles at Speshway Solutions.'} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:image" content="https://speshway.com/logo.png" />
        <meta name="twitter:card" content="summary" />
        <script type="application/ld+json">{JSON.stringify({
          "@context":"https://schema.org",
          "@type":"JobPosting",
          "title": job?.title || 'Job',
          "description": job?.description || '',
          "datePosted": job?.postedAt || new Date().toISOString(),
          "employmentType": job?.type || 'FULL_TIME',
          "hiringOrganization": {
            "@type":"Organization",
            "name":"Speshway Solutions Private Limited",
            "sameAs": [
              "https://speshway.com/",
              "https://www.facebook.com/people/Speshway-Solutions/61584485021568/",
              "https://www.instagram.com/speshwaysolutionsofficial/",
              "https://www.linkedin.com/company/speshway-solutions-pvt-ltd/",
              "https://x.com/SpeshwayM56509",
              "https://www.youtube.com/@speshwaysolutionspvtltd"
            ]
          },
          "jobLocation": job?.location ? {"@type":"Place","address":{"@type":"PostalAddress","addressLocality": job.location}} : undefined,
          "applicantLocationRequirements": {"@type":"Country","name":"India"}
        })}</script>
      </Helmet>

      {isLoading ? (
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6" aria-busy="true" aria-label="Loading role">
          <Skeleton className="h-12 w-1/2" />
          <Skeleton className="mt-8 h-64 w-full" />
        </div>
      ) : error || !job ? (
        <div className="mx-auto max-w-3xl px-4 py-24 sm:px-6">
          <StateMessage>
            This role couldn't be found. It may have closed. <Link to="/career" className="font-semibold text-[hsl(var(--ink))] underline">See open roles</Link>
          </StateMessage>
        </div>
      ) : (
        <>
          <section className="mx-3 overflow-hidden rounded-[10px] bg-[url(/originkit/hero-01/mesh-gradient.png)] bg-cover bg-center text-[#010110]">
            <div className="mx-auto max-w-7xl px-4 pb-14 pt-10 sm:px-6 lg:pb-16">
              <Link to="/career" className="inline-flex min-h-[44px] items-center gap-2 text-[15px] text-[#45545e] hover:text-[#010110]">
                <ArrowLeft className="h-4 w-4" /> All roles
              </Link>
              <h1 className="mt-4 max-w-4xl text-[clamp(2rem,3.6vw,3.25rem)] font-extrabold leading-[1]">{job.title}</h1>
              <p className="mt-4 text-lg text-[#45545e]">
                {[job.location, job.type ? String(job.type).replace("_", " ").toLowerCase() : null, job.status === "open" ? "Open" : "Closed"].filter(Boolean).join(" · ")}
              </p>
              {job.status === "open" && (
                <Link to={`/send-resume?position=${encodeURIComponent(job.title)}`} className={`${btn.primary} mt-8`}>
                  Apply for this role <ArrowRight className="h-4 w-4" />
                </Link>
              )}
            </div>
          </section>

          <div className="mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-12 lg:py-20">
            <article className="lg:col-span-8">
              <h2 className="text-3xl font-extrabold">About the role</h2>
              <p className="mt-6 max-w-[44rem] whitespace-pre-wrap text-lg leading-relaxed text-[hsl(var(--ink-soft))]">{job.description}</p>
            </article>
            <aside className="lg:col-span-4">
              <div className="rounded-2xl border border-[hsl(var(--thread))] bg-[hsl(var(--card))] p-6">
                <h2 className="text-lg font-bold">Key details</h2>
                <dl className="mt-4 divide-y divide-[hsl(var(--thread))]">
                  {facts.map(([k, v]) => (
                    <div key={k as string} className="flex justify-between gap-4 py-3 text-[15px]">
                      <dt className="text-[hsl(var(--ink-soft))]">{k}</dt>
                      <dd className="tabular text-right font-medium capitalize">{v as string}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-6 border-t border-[hsl(var(--thread))] pt-4 text-sm text-[hsl(var(--ink-soft))]">
                  Speshway never charges a fee to apply or join. <Link to="/fraud-notice" className="font-semibold text-[hsl(var(--ink))] underline">Verify an offer</Link>
                </p>
              </div>
            </aside>
          </div>
        </>
      )}
    </LoomPage>
  );
};

export default JobDetails;
