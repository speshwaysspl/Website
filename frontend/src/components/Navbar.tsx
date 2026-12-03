import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, ChevronDown, ArrowRight } from "lucide-react";

const navLinks: Array<{ path?: string; label: string; children?: { path: string; label: string }[] }> = [
  { path: "/about", label: "About" },
  { path: "/services", label: "Services" },
  { path: "/projects", label: "Projects" },
  { path: "/career", label: "Careers" },
  { path: "/blog", label: "Blog" },
  {
    label: "Company",
    children: [
      { path: "/team", label: "Team" },
      { path: "/faq", label: "FAQ" },
      { path: "/fraud-notice", label: "Verify a job offer" },
    ],
  },
];

const Navbar = ({ floating = true }: { floating?: boolean }) => {
  const [open, setOpen] = useState(false);
  const [companyOpen, setCompanyOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const location = useLocation();
  const companyRef = useRef<HTMLLIElement>(null);

  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 8);
      // hide while scrolling down, show again on any scroll up
      if (Math.abs(y - last) > 6) {
        setHidden(y > last && y > 120);
        last = y;
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  useEffect(() => {
    setOpen(false);
    setCompanyOpen(false);
    window.scrollTo({ top: 0 });
  }, [location.pathname]);

  useEffect(() => {
    if (!companyOpen) return;
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !companyRef.current?.contains(e.target as Node)) {
        setCompanyOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [companyOpen]);

  const isActive = (path: string) => location.pathname === path || location.pathname.startsWith(path + "/");

  return (
    <>
      <header
        className={
          floating
            ? `loom fixed inset-x-5 top-5 z-50 mx-auto max-w-6xl rounded-full border border-white bg-white transition-[transform,box-shadow] duration-300 ease-out motion-reduce:transition-none sm:inset-x-8 ${hidden && !open && !companyOpen ? "-translate-y-[calc(100%+2rem)]" : "translate-y-0"} ${
                scrolled ? "shadow-[0_8px_30px_-10px_rgba(0,0,0,0.25)]" : "shadow-[0_0_0.5px_rgba(0,0,0,0.5)]"
              }`
            : `loom fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color] duration-300 ${
                scrolled ? "bg-[hsl(var(--cotton))] border-[hsl(var(--thread))]" : "bg-[hsl(var(--cotton))] border-transparent"
              }`
        }
      >
        <nav aria-label="Main" className={floating ? "flex h-14 items-center justify-between gap-4 pl-4 pr-2 lg:pl-5" : "mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:h-[72px]"}>
          <Link to="/" aria-label="Speshway Solutions home" className="flex shrink-0 items-center gap-3">
            <img src="/logo.png" alt="" width="40" height="40" className="h-9 w-9 object-contain lg:h-10 lg:w-10" />
            <span className="leading-none">
              <span className="font-display block text-[15px] font-bold uppercase tracking-[0.02em] text-[hsl(var(--ink))]">
                Speshway Solutions
              </span>
              <span className="mt-1 block text-[11px] font-medium uppercase tracking-[0.12em] text-[hsl(var(--ink-soft))]">
                Private Limited · Hyderabad
              </span>
            </span>
          </Link>

          <ul className="hidden items-center gap-1 lg:flex">
            {navLinks.map((link) =>
              link.children ? (
                <li key={link.label} ref={companyRef} className="relative">
                  <button
                    type="button"
                    aria-expanded={companyOpen}
                    aria-haspopup="true"
                    onClick={() => setCompanyOpen((v) => !v)}
                    className={`flex h-11 items-center gap-1 px-3 text-[15px] font-medium transition-colors hover:text-[hsl(var(--madder))] ${
                      link.children.some((c) => isActive(c.path)) ? "text-[hsl(var(--madder))]" : "text-[hsl(var(--ink))]"
                    }`}
                  >
                    {link.label}
                    <ChevronDown size={16} className={`transition-transform duration-200 ${companyOpen ? "rotate-180" : ""}`} />
                  </button>
                  {companyOpen && (
                    <ul className="absolute right-0 top-full mt-2 w-56 border border-[hsl(var(--thread))] bg-[hsl(var(--card))] py-2 shadow-[0_12px_32px_-12px_rgba(20,20,20,0.25)]">
                      {link.children.map((c) => (
                        <li key={c.path}>
                          <Link
                            to={c.path}
                            className={`block px-4 py-2.5 text-[15px] transition-colors hover:bg-[hsl(var(--cotton-deep))] ${
                              isActive(c.path) ? "text-[hsl(var(--madder))]" : "text-[hsl(var(--ink))]"
                            }`}
                          >
                            {c.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ) : (
                <li key={link.path}>
                  <Link
                    to={link.path!}
                    aria-current={isActive(link.path!) ? "page" : undefined}
                    className={`relative flex h-11 items-center px-3 text-[15px] font-medium transition-colors hover:text-[hsl(var(--madder))] ${
                      isActive(link.path!)
                        ? "text-[hsl(var(--madder))] after:absolute after:inset-x-3 after:bottom-1 after:h-[2px] after:bg-[hsl(var(--madder))]"
                        : "text-[hsl(var(--ink))]"
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              ),
            )}
          </ul>

          <div className="flex items-center gap-2">
            <Link
              to="/contact"
              className={floating
                ? "hidden h-11 items-center gap-2 rounded-full border-[3px] border-[#3E3E3E] bg-gradient-to-b from-[#292929] to-[#111] px-5 text-[15px] font-medium text-white transition-opacity hover:opacity-90 sm:inline-flex"
                : "hidden h-11 items-center gap-2 bg-[hsl(var(--saffron))] px-5 text-[15px] font-semibold text-[hsl(var(--ink))] transition-colors hover:bg-[hsl(var(--saffron-hover))] sm:inline-flex"}
            >
              Start a project <ArrowRight size={16} />
            </Link>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-nav"
              aria-label={open ? "Close menu" : "Open menu"}
              className={`flex h-11 w-11 items-center justify-center text-[hsl(var(--ink))] transition-colors lg:hidden ${floating ? "rounded-full bg-[#111] text-white" : "border border-[hsl(var(--thread))] hover:bg-[hsl(var(--cotton-deep))]"}`}
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile sheet */}
      <div
        id="mobile-nav"
        className={`loom fixed inset-0 z-40 overflow-y-auto ${floating ? "pt-24" : "pt-16"} transition-[opacity,visibility] duration-200 lg:hidden ${
          open ? "visible opacity-100" : "invisible opacity-0"
        }`}
      >
        <ul className="divide-y divide-[hsl(var(--thread))] border-b border-[hsl(var(--thread))] px-4">
          {navLinks.flatMap((l): { path: string; label: string }[] => (l.children ? l.children : [{ path: l.path!, label: l.label }])).map((l) => (
            <li key={l.path}>
              <Link
                to={l.path}
                className={`font-display flex items-center justify-between py-4 text-xl font-semibold ${
                  isActive(l.path) ? "text-[hsl(var(--madder))]" : "text-[hsl(var(--ink))]"
                }`}
              >
                {l.label}
                <ArrowRight size={18} className="text-[hsl(var(--ink-soft))]" />
              </Link>
            </li>
          ))}
        </ul>
        <div className="space-y-3 p-4">
          <Link
            to="/contact"
            className="flex h-12 items-center justify-center gap-2 text-base font-medium rounded-full border-[3px] border-[#3E3E3E] bg-gradient-to-b from-[#292929] to-[#111] text-white hover:opacity-90"
          >
            Start a project <ArrowRight size={18} />
          </Link>
          <a href="tel:+919100006020" className="flex h-12 items-center justify-center border border-[hsl(var(--ink))] text-base font-medium">
            Call +91 91000 06020
          </a>
        </div>
      </div>
    </>
  );
};

export default Navbar;
