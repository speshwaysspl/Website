import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, Search } from "lucide-react";
import api from "@/lib/api";
import { getOptimizedImageUrl } from "@/lib/utils";
import { SEO_KEYWORDS } from "@/lib/seo-utils";
import InternalLinks from "@/components/InternalLinks";
import { LoomPage, PageHero, Skeleton, StateMessage } from "@/components/loom/Page";

interface GalleryItem {
  _id: string;
  slug?: string;
  title: string;
  description: string;
  category: string;
  date: string;
  location?: string;
  image: { url: string; publicId: string };
  formattedDate?: string;
  createdAt?: string;
}

const formatDate = (d: string) =>
  d ? new Date(d).toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" }) : "";

const isFallback = (item: GalleryItem) => item._id.startsWith("fallback-");

const Gallery = () => {
  const { data, isLoading } = useQuery({
    queryKey: ["gallery"],
    queryFn: () => api.get("/gallery?limit=1000").then((r) => (Array.isArray(r.data) ? r.data : r.data?.data || []) as GalleryItem[]),
  });

  // Shown while loading or when the API fails so /blog is never a near-empty page. Not linked: they have no post pages.
  const fallbackGalleryItems: GalleryItem[] = [
    {
      _id: 'fallback-1',
      title: 'The Future of AI in Software Development',
      description: 'Explore how artificial intelligence is revolutionizing the software development lifecycle, from automated coding to intelligent testing.',
      category: 'Technology',
      date: '2023-10-26T10:00:00Z',
      image: { url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=800', publicId: 'fallback-ai-dev' },
      formattedDate: 'October 26, 2023',
    },
    {
      _id: 'fallback-2',
      title: 'Mastering Mobile App UI/UX Design',
      description: 'A deep dive into the principles and best practices for creating intuitive and engaging user interfaces for mobile applications.',
      category: 'Design',
      date: '2023-09-15T10:00:00Z',
      image: { url: 'https://images.unsplash.com/photo-1555774698-0b77e0d5fac6?auto=format&fit=crop&q=80&w=800', publicId: 'fallback-mobile-uiux' },
      formattedDate: 'September 15, 2023',
    },
    {
      _id: 'fallback-3',
      title: 'Cloud Computing Trends for 2024',
      description: 'An overview of the most significant trends shaping the cloud computing landscape, including serverless, edge computing, and hybrid clouds.',
      category: 'Cloud',
      date: '2023-11-01T10:00:00Z',
      image: { url: 'https://images.unsplash.com/photo-1618401471353-b98aedd07871?auto=format&fit=crop&q=80&w=800', publicId: 'fallback-cloud-trends' },
      formattedDate: 'November 1, 2023',
    },
    {
      _id: 'fallback-4',
      title: 'Digital Transformation Strategies for Enterprises',
      description: 'Key strategies and insights for large organizations looking to successfully navigate their digital transformation journey.',
      category: 'Business',
      date: '2023-08-20T10:00:00Z',
      image: { url: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&q=80&w=800', publicId: 'fallback-digital-xform' },
      formattedDate: 'August 20, 2023',
    },
  ];


  const items = data && data.length > 0 ? data : isLoading ? [] : fallbackGalleryItems;
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("all");
  useEffect(() => { window.scrollTo({ top: 0 }); }, []);

  const categories = useMemo(
    () => Array.from(new Set(items.map((i) => i.category || "Uncategorized"))).sort(),
    [items],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(
      (i) =>
        (cat === "all" || (i.category || "Uncategorized") === cat) &&
        (!q || i.title.toLowerCase().includes(q) || (i.description || "").toLowerCase().includes(q) || (i.category || "").toLowerCase().includes(q)),
    );
  }, [items, query, cat]);

  const filtering = query.trim() !== "" || cat !== "all";
  const lead = !filtering ? filtered[0] : undefined;
  const rest = lead ? filtered.slice(1) : filtered;

  const Wrap = ({ item, className, children }: { item: GalleryItem; className?: string; children: React.ReactNode }) =>
    isFallback(item) ? <div className={className}>{children}</div> : <Link to={`/blog/${item.slug || item._id}`} className={className}>{children}</Link>;

  return (
    <LoomPage>
            <Helmet>
        <title>Blog & Insights | Speshway Solutions</title>
        <meta name="description" content={`Stay updated with the Speshway Solutions blog, covering technology insights, company news, fests, and life at Hyderabad.`} />
        <meta name="keywords" content={[
          ...SEO_KEYWORDS.seoTitles,
          ...SEO_KEYWORDS.primary,
          ...SEO_KEYWORDS.seoKeywords,
          ...SEO_KEYWORDS.highRanking,
          "Speshway blog",
          "company news",
          "technology insights"
        ].join(", ")} />
        <link rel="canonical" href="https://speshway.com/blog" />
      </Helmet>

      <PageHero
        title="News, culture and engineering notes."
        intro="Updates from the Speshway team: what we're building, what we've learned and life at T-Hub."
      />

      <section className="py-14 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          {/* Controls */}
          <div className="flex flex-col gap-4 border-b border-[hsl(var(--thread))] pb-6 md:flex-row md:items-end md:justify-between">
            <div role="group" aria-label="Filter by category" className="flex flex-wrap gap-2">
              {["all", ...categories].map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={cat === c}
                  onClick={() => setCat(c)}
                  className={`min-h-[40px] rounded-full border px-4 text-[15px] transition-colors ${
                    cat === c ? "border-transparent bg-[#111] text-white" : "border-[hsl(var(--thread))] hover:border-[hsl(var(--ink)/0.3)]"
                  }`}
                >
                  {c === "all" ? "All posts" : c}
                </button>
              ))}
            </div>
            <div className="relative md:w-80">
              <label htmlFor="blog-search" className="sr-only">Search posts</label>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[hsl(var(--ink-soft))]" aria-hidden="true" />
              <input
                id="blog-search"
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search posts"
                className="h-11 w-full rounded-2xl border border-[hsl(var(--thread))] bg-[hsl(var(--card))] pl-9 pr-3 text-[15px] focus:border-[hsl(var(--indigo))] focus:outline-none"
              />
            </div>
          </div>

          {isLoading ? (
            <div className="mt-10 grid gap-8 md:grid-cols-3" aria-busy="true" aria-label="Loading posts">
              <Skeleton className="aspect-[16/9] md:col-span-3" />
              {[0, 1, 2].map((i) => <Skeleton key={i} className="aspect-[4/3]" />)}
            </div>
          ) : filtered.length === 0 ? (
            <div className="mt-10">
              <StateMessage>
                No posts match your search.{" "}
                <button type="button" onClick={() => { setQuery(""); setCat("all"); }} className="font-semibold text-[hsl(var(--ink))] underline">Show all posts</button>
              </StateMessage>
            </div>
          ) : (
            <>
              {lead && (
                <Wrap item={lead} className="group mt-10 grid gap-2 rounded-[32px] border border-[hsl(var(--thread))] bg-white p-2 transition-shadow duration-300 hover:shadow-[0_34px_64px_-36px_rgba(1,1,16,0.4)] lg:grid-cols-12 lg:items-stretch">
                  <div className="relative overflow-hidden rounded-[26px] bg-[hsl(var(--sky-soft))] lg:col-span-7">
                    <img src={getOptimizedImageUrl(lead.image?.url)} alt="" className="aspect-[16/10] h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
                    <span className="absolute left-4 top-4 rounded-full bg-[#111]/85 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm">Latest</span>
                  </div>
                  <div className="flex flex-col justify-center p-6 sm:p-8 lg:col-span-5">
                    <p className="flex flex-wrap items-center gap-2 text-sm">
                      <span className="rounded-full bg-[hsl(var(--sky-soft))] px-3 py-1 font-semibold text-[hsl(var(--indigo))]">{lead.category}</span>
                      <span className="text-[hsl(var(--ink-soft))]">{formatDate(lead.date)}</span>
                    </p>
                    <h2 className="mt-4 text-[clamp(1.5rem,2.2vw,2rem)] font-extrabold leading-[1.1]">{lead.title}</h2>
                    <p className="mt-4 line-clamp-4 text-lg leading-relaxed text-[hsl(var(--ink-soft))]">{lead.description}</p>
                    {!isFallback(lead) && (
                      <span className="mt-6 inline-flex h-11 items-center gap-2 self-start rounded-full bg-gradient-to-b from-[#292929] to-[#111] pl-5 pr-2 text-sm font-medium text-white">
                        Read the article <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 transition-transform duration-300 group-hover:rotate-45"><ArrowUpRight className="h-4 w-4" aria-hidden="true" /></span>
                      </span>
                    )}
                  </div>
                </Wrap>
              )}

              {rest.length > 0 && (
                <ul className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {rest.map((item) => (
                    <li key={item._id}>
                      <Wrap item={item} className="group flex h-full flex-col rounded-[28px] border border-[hsl(var(--thread))] bg-white p-2 transition-[box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-36px_rgba(1,1,16,0.4)] motion-reduce:hover:translate-y-0">
                        <div className="relative overflow-hidden rounded-[22px] bg-[hsl(var(--sky-soft))]">
                          <img src={getOptimizedImageUrl(item.image?.url)} alt="" loading="lazy" className="aspect-[16/10] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]" />
                          <span className="absolute left-3 top-3 rounded-full bg-white/90 px-3 py-1 text-xs font-semibold shadow-sm backdrop-blur-sm">{item.category || "Update"}</span>
                        </div>
                        <div className="flex flex-1 flex-col px-4 pb-4 pt-5">
                          <p className="text-[13px] text-[hsl(var(--ink-soft))]">{formatDate(item.date)}{item.location ? ` · ${item.location}` : ""}</p>
                          <h3 className="mt-1.5 line-clamp-2 text-lg font-bold leading-snug">{item.title}</h3>
                          <p className="mt-2 line-clamp-2 text-[15px] leading-relaxed text-[hsl(var(--ink-soft))]">{item.description}</p>
                          {!isFallback(item) && (
                            <span className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-semibold">
                              Read article
                              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[hsl(var(--thread))] transition-all duration-300 group-hover:rotate-45 group-hover:border-[#111] group-hover:bg-[#111] group-hover:text-white"><ArrowUpRight className="h-4 w-4" aria-hidden="true" /></span>
                            </span>
                          )}
                        </div>
                      </Wrap>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      </section>

      <section className="border-t border-[hsl(var(--thread))] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <InternalLinks title="More from Speshway" layout="chips" limit={10} />
        </div>
      </section>
    </LoomPage>
  );
};

export default Gallery;
