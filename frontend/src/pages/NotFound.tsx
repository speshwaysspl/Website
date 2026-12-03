import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { ArrowRight } from "lucide-react";
import { LoomPage, btn } from "@/components/loom/Page";

const links = [
  { to: "/services", label: "Services" },
  { to: "/projects", label: "Projects" },
  { to: "/career", label: "Careers" },
  { to: "/contact", label: "Contact" },
];

const NotFound = () => (
  <LoomPage>
    <Helmet>
      <title>404 Not Found | Speshway Solutions</title>
      <meta name="robots" content="noindex, nofollow" />
      <link rel="canonical" href="https://speshway.com/" />
    </Helmet>
    <section className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-12 lg:py-28">
      <div className="lg:col-span-7">
        <p className="tabular font-display text-lg font-bold text-[hsl(var(--madder))]">Error 404</p>
        <h1 className="mt-2 text-[clamp(2rem,3.6vw,3.25rem)] font-extrabold leading-[1]">This thread doesn't lead anywhere.</h1>
        <p className="mt-5 max-w-[34rem] text-lg text-[hsl(var(--ink-soft))]">The page you're looking for has moved or never existed. Try one of these instead.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/" className={btn.primary}>Go to the homepage <ArrowRight className="h-4 w-4" /></Link>
        </div>
        <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2">
          {links.map((l) => (
            <li key={l.to}><Link to={l.to} className="font-semibold underline decoration-2 underline-offset-4 hover:text-[hsl(var(--madder))]">{l.label}</Link></li>
          ))}
        </ul>
      </div>
      <div className="hidden aspect-square lg:col-span-5 lg:block" aria-hidden="true">
        <div className="h-full w-full rounded-[10px] bg-[url(/originkit/hero-01/mesh-gradient.png)] bg-cover bg-center" />
      </div>
    </section>
  </LoomPage>
);

export default NotFound;
