import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { ArrowLeft, ArrowRight, ExternalLink, MapPin } from "lucide-react";
import api from "@/lib/api";
import { getOptimizedImageUrl } from "@/lib/utils";
import InternalLinks from "@/components/InternalLinks";
import { LoomPage, Skeleton, btn } from "@/components/loom/Page";

interface BlogItem {
  _id: string;
  slug?: string;
  title: string;
  description: string;
  category?: string;
  date?: string;
  location?: string;
  readMoreLink?: string;
  image?: { url: string };
  additionalImages?: { url: string; publicId: string }[];
}

const BlogPost = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [item, setItem] = useState<BlogItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    // No fallback/demo posts here on purpose: unknown ids show a noindex error state.
    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await api.get(`/gallery/${id}`);
        const data = res.data?.data || res.data;
        if (data && data._id) setItem(data);
        else throw new Error("Empty payload returned");
      } catch (e: any) {
        setError(e.message || "Error loading blog post");
      } finally {
        setLoading(false);
      }
    };
    if (id) load();
  }, [id]);

  // Legacy /blog/<id> links swap to the canonical slug (server also 301s).
  useEffect(() => {
    if (item?.slug && id && item.slug !== id) navigate(`/blog/${item.slug}`, { replace: true });
  }, [item?.slug, id, navigate]);

  const canonical = `https://speshway.com/blog/${item?.slug || id}`;
  const displayDate = item?.date
    ? new Date(item.date).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })
    : "";

  return (
    <LoomPage>
            <Helmet>
        <title>{item ? `${item.title} | Speshway Blog` : 'Blog Insights | Speshway Solutions'}</title>
        <meta name="description" content={item?.description ? item.description.substring(0, 160) : 'Read the latest update from Speshway Solutions.'} />
        <meta name="keywords" content="Speshway blog, company news, technology, events, awards" />
        <link rel="canonical" href={canonical} />
        {error && !loading && !item && <meta name="robots" content="noindex, nofollow" />}
        <meta property="og:title" content={item ? `${item.title} | Speshway Blog` : 'Speshway Blog Post'} />
        <meta property="og:description" content={item?.description || 'Latest update from Speshway Solutions.'} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={canonical} />
        <meta property="og:image" content={item?.image?.url || 'https://speshway.com/logo.png'} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={item ? `${item.title} | Speshway Blog` : 'Speshway Blog Post'} />
        <meta name="twitter:description" content={item?.description || 'Latest update from Speshway Solutions.'} />
        <meta name="twitter:image" content={item?.image?.url || 'https://speshway.com/logo.png'} />
      </Helmet>

      {loading ? (
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6" aria-busy="true" aria-label="Loading post">
          <Skeleton className="h-12 w-3/4" />
          <Skeleton className="mt-6 h-5 w-1/3" />
          <Skeleton className="mt-10 aspect-[16/9] w-full" />
        </div>
      ) : error || !item ? (
        <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
          <h1 className="text-4xl font-extrabold">This post isn't available.</h1>
          <p className="mt-4 text-lg text-[hsl(var(--ink-soft))]">It may have been removed, or the link is wrong.</p>
          <Link to="/blog" className={`${btn.primary} mt-8`}>Back to the blog</Link>
        </div>
      ) : (
        <article>
          <header className="mx-3 overflow-hidden rounded-[10px] bg-[url(/originkit/hero-01/mesh-gradient.png)] bg-cover bg-center text-[#010110]">
            <div className="mx-auto max-w-4xl px-4 pb-12 pt-10 sm:px-6 lg:pb-16">
              <Link to="/blog" className="inline-flex min-h-[44px] items-center gap-2 text-[15px] text-[#45545e] hover:text-[#010110]">
                <ArrowLeft className="h-4 w-4" /> All posts
              </Link>
              <p className="mt-4 text-[15px] font-medium text-[hsl(var(--madder))]">
                {[item.category, displayDate].filter(Boolean).join(" · ")}
              </p>
              <h1 className="mt-2 text-[clamp(2rem,3.6vw,3.25rem)] font-extrabold leading-[1.02]">{item.title}</h1>
              {item.location && (
                <p className="mt-4 inline-flex items-center gap-1.5 text-[#45545e]"><MapPin className="h-4 w-4" aria-hidden="true" /> {item.location}</p>
              )}
            </div>
          </header>

          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            {item.image?.url && (
              <img src={getOptimizedImageUrl(item.image.url)} alt={item.title} className="mt-10 aspect-[16/9] w-full object-cover" />
            )}
            <div className="mx-auto max-w-[42rem] py-12">
              <p className="whitespace-pre-line text-lg leading-[1.75] text-[hsl(var(--ink))]">{item.description}</p>
              {item.readMoreLink && (
                <a href={item.readMoreLink} target="_blank" rel="noopener noreferrer" className={`${btn.outline} mt-8`}>
                  Read the full story <ExternalLink className="h-4 w-4" />
                </a>
              )}
            </div>

            {item.additionalImages && item.additionalImages.length > 0 && (
              <section aria-labelledby="photos-title" className="border-t border-[hsl(var(--thread))] py-12">
                <h2 id="photos-title" className="text-2xl font-bold">More photos</h2>
                <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3">
                  {item.additionalImages.map((img, i) => (
                    <li key={img.publicId || i}>
                      <a href={getOptimizedImageUrl(img.url)} target="_blank" rel="noopener noreferrer" className="block overflow-hidden bg-[hsl(var(--thread))]">
                        <img src={getOptimizedImageUrl(img.url)} alt={`${item.title}, photo ${i + 2}`} loading="lazy" className="aspect-square w-full object-cover transition-transform duration-500 hover:scale-[1.03]" />
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <div className="border-t border-[hsl(var(--thread))] py-8">
              <Link to="/blog" className="inline-flex items-center gap-1.5 font-semibold underline decoration-2 underline-offset-4">
                More posts <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </article>
      )}

      <section className="border-t border-[hsl(var(--thread))] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <InternalLinks title="Related reading" layout="cards" limit={6} />
        </div>
      </section>
    </LoomPage>
  );
};

export default BlogPost;
