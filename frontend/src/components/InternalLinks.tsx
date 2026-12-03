import React from "react";
import { useLocation, Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { SPESHWAY_INTERNAL_LINK_PAGES, type SpeshwayInternalLinkPage } from "@/lib/seo-utils";

type InternalLinkLayout = "cards" | "list" | "chips";
interface InternalLinksProps {
  currentPath?: string;
  title?: string;
  layout?: InternalLinkLayout;
  limit?: number;
  showNextRecommended?: boolean;
  showTopVerified?: boolean;
  className?: string;
}

const hashString = (value: string) => {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
};

const createPrng = (seed: number) => {
  let t = seed >>> 0;
  return () => {
    t += 0x6D2B79F5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
};

const pickAnchor = (page: SpeshwayInternalLinkPage, seedKey: string) => {
  const options = page.anchors.length ? page.anchors : [page.name];
  const index = hashString(`${seedKey}:${page.url}`) % options.length;
  return options[index];
};

const InternalLinks: React.FC<InternalLinksProps> = ({
  currentPath,
  title = "People also search for",
  layout = "cards",
  limit = 6,
  showNextRecommended = true,
  showTopVerified = true,
  className
}) => {
  const location = useLocation();
  const path = currentPath ?? location.pathname;

  const { nextRecommended, topVerified, links } = React.useMemo(() => {
    const filtered = SPESHWAY_INTERNAL_LINK_PAGES.filter((page) => page.url !== path);

    if (!filtered.length) {
      return {
        nextRecommended: undefined,
        topVerified: undefined,
        links: [] as SpeshwayInternalLinkPage[]
      };
    }

    const shuffled = [...filtered];
    const prng = createPrng(hashString(path));
    for (let i = shuffled.length - 1; i > 0; i -= 1) {
      const j = Math.floor(prng() * (i + 1));
      const temp = shuffled[i];
      shuffled[i] = shuffled[j];
      shuffled[j] = temp;
    }

    const next = showNextRecommended ? shuffled[0] : undefined;
    const remainingAfterNext = next ? shuffled.slice(1) : shuffled;

    const top = showTopVerified
      ? remainingAfterNext.find((page) => page.isTopVerified)
      : undefined;

    const excluded = new Set<string>();
    if (next) excluded.add(next.url);
    if (top) excluded.add(top.url);

    const remaining = shuffled.filter((page) => !excluded.has(page.url));

    const maxLinks = Math.min(limit, remaining.length);
    const links = remaining.slice(0, maxLinks);

    return {
      nextRecommended: next,
      topVerified: top,
      links
    };
  }, [path, limit, showNextRecommended, showTopVerified]);


  const renderLink = (page: SpeshwayInternalLinkPage, variant?: "next" | "top") => {
    const anchorText = pickAnchor(page, path);
    const key = `${variant}-${page.url}`;

    if (layout === "list") {
      return (
        <li key={key} className="leading-relaxed">
          <Link to={page.url} title={anchorText} className="font-medium text-primary underline-offset-4 hover:underline">
            {anchorText}
          </Link>
        </li>
      );
    }

    if (layout === "chips") {
      return (
        <Link
          key={key}
          to={page.url}
          title={anchorText}
          className="inline-flex min-h-[40px] items-center border border-border px-3.5 text-[15px] text-foreground transition-colors hover:border-foreground"
        >
          {anchorText}
        </Link>
      );
    }

    return (
      <Link
        key={key}
        to={page.url}
        title={anchorText}
        className="group flex items-center justify-between gap-4 border-b border-border py-4 text-foreground"
      >
        <span className="text-[15px] font-medium group-hover:text-primary">{anchorText}</span>
        <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
      </Link>
    );
  };

  if (!nextRecommended && !topVerified && !links.length) {
    return null;
  }

  const Feature = ({ page, label }: { page: SpeshwayInternalLinkPage; label: string }) => (
    <Link to={page.url} title={pickAnchor(page, path)} className="group flex flex-col justify-between gap-6 border-t-2 border-foreground pt-5">
      <span>
        <span className="block text-sm font-semibold text-muted-foreground">{label}</span>
        <span className="mt-2 block text-xl font-bold leading-snug text-foreground group-hover:text-primary md:text-2xl">
          {pickAnchor(page, path)}
        </span>
      </span>
      <span className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-foreground">
        Read page <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
      </span>
    </Link>
  );

  return (
    <section className={cn("space-y-8", className)} aria-label="Related pages about Speshway">
      <h2 className="text-2xl font-extrabold text-foreground md:text-3xl">{title}</h2>

      {(nextRecommended || topVerified) && (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
          {nextRecommended && <Feature page={nextRecommended} label="Recommended next" />}
          {topVerified && <Feature page={topVerified} label="Verification" />}
        </div>
      )}

      {links.length > 0 && (
        <div
          className={cn(
            layout === "cards" && "grid grid-cols-1 gap-x-8 md:grid-cols-2",
            layout === "chips" && "flex flex-wrap gap-2"
          )}
        >
          {layout === "list" ? <ul className="space-y-2">{links.map((page) => renderLink(page))}</ul> : links.map((page) => renderLink(page))}
        </div>
      )}
    </section>
  );
};

export default InternalLinks;
