import { useQuery } from '@tanstack/react-query';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useEffect } from 'react';
import api from '@/lib/api';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollReveal } from '@/components/animations';
import { Helmet } from 'react-helmet-async';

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

  return (
    <div className="min-h-screen bg-background">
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
      <Navbar />

      <section className="pt-32 pb-16">
        <div className="container mx-auto px-4">
          {isLoading ? (
            <Card className="p-6">Loading...</Card>
          ) : error ? (
            <Card className="p-6">Failed to load job</Card>
          ) : job ? (
            <ScrollReveal>
            <Card className="p-8 bg-card/50 border-border">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h1 className="text-3xl font-bold text-foreground mb-1">{job.title}</h1>
                  <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
                    {job.location && <span className="bg-secondary/30 px-2 py-1 rounded">{job.location}</span>}
                    {job.type && <span className="bg-secondary/30 px-2 py-1 rounded">{String(job.type).replace('_',' ')}</span>}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-2 py-1 rounded ${job.status === 'open' ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-700'}`}>{job.status}</span>
                  <Link to={`/send-resume?position=${encodeURIComponent(job.title)}`}>
                    <Button className="bg-primary">Apply Now</Button>
                  </Link>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    <div className="space-y-4">
                      <div className="grid grid-cols-[160px_1fr] items-center gap-4">
                        <div className="font-semibold text-foreground">Job Title:</div>
                        <div className="text-muted-foreground">{job.title}</div>
                      </div>
                      {job.location && (
                        <div className="grid grid-cols-[160px_1fr] items-center gap-4">
                          <div className="font-semibold text-foreground">Location:</div>
                          <div className="text-muted-foreground">{job.location}</div>
                        </div>
                      )}
                      {job.experience && (
                        <div className="grid grid-cols-[160px_1fr] items-center gap-4">
                          <div className="font-semibold text-foreground">Experience:</div>
                          <div className="text-muted-foreground">{job.experience}</div>
                        </div>
                      )}
                    <div>
                      <h2 className="font-semibold text-foreground">Summary:</h2>
                      <div className="prose prose-invert max-w-none text-muted-foreground">
                        <p className="whitespace-pre-wrap">{job.description}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <Card className="p-6 bg-card border-border">
                    <h3 className="text-lg font-semibold mb-4">Key job details</h3>
                    <div className="space-y-3 text-sm">
                      <div className="flex justify-between"><span className="text-muted-foreground">Job number:</span><span className="font-medium">{job.jobNumber ?? '-'}</span></div>
                      {job.department && <div className="flex justify-between"><span className="text-muted-foreground">Job category:</span><span className="font-medium">{job.department}</span></div>}
                      {job.location && <div className="flex justify-between"><span className="text-muted-foreground">Location:</span><span className="font-medium">{job.location}</span></div>}
                      {job.postedAt && <div className="flex justify-between"><span className="text-muted-foreground">Date published:</span><span className="font-medium">{new Date(job.postedAt).toLocaleDateString()}</span></div>}
                      {job.type && <div className="flex justify-between"><span className="text-muted-foreground">Employment type:</span><span className="font-medium capitalize">{String(job.type).replace('_',' ')}</span></div>}
                    </div>
                  </Card>
                </div>
              </div>
            </Card>
            </ScrollReveal>
          ) : (
            <Card className="p-6">Job not found</Card>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default JobDetails;
