import { useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Briefcase,
  Building2,
  Users,
  ClipboardList,
  Image,
  FileText,
  LogOut,
  Menu,
  Layers,
  ExternalLink, Quote } from "lucide-react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { useLoomBody } from "@/components/loom/useLoomBody";

type NavItem = { title: string; path: string; icon: React.ComponentType<{ className?: string }> };

const NAV: { label?: string; items: NavItem[] }[] = [
  { items: [{ title: "Overview", path: "/admin/dashboard", icon: LayoutDashboard }] },
  {
    label: "Content",
    items: [
      { title: "Projects", path: "/admin/projects", icon: Briefcase },
      { title: "Services", path: "/admin/services", icon: Layers },
      { title: "Blog & gallery", path: "/admin/gallery", icon: Image },
    ],
  },
  {
    label: "People",
    items: [
      { title: "Clients", path: "/admin/clients", icon: Building2 },
      { title: "Testimonials", path: "/admin/testimonials", icon: Quote },
      { title: "Team", path: "/admin/team", icon: Users },
      { title: "Jobs", path: "/admin/jobs", icon: ClipboardList },
    ],
  },
  { label: "Inbox", items: [{ title: "Submissions", path: "/admin/submissions", icon: FileText }] },
];

const getUser = () => {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const Brand = () => (
  <Link to="/admin/dashboard" className="flex items-center gap-3 px-5 py-5">
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[hsl(var(--thread))] bg-white">
      <img src="/logo.png" alt="" width="28" height="28" className="h-7 w-7 object-contain" />
    </span>
    <span className="min-w-0">
      <span className="block truncate text-[15px] font-bold leading-tight text-[hsl(var(--ink))]">Speshway Admin</span>
      <span className="block truncate text-xs text-[hsl(var(--ink-soft))]">Website content</span>
    </span>
  </Link>
);

const SidebarNav = ({ onNavigate }: { onNavigate?: () => void }) => {
  const { pathname } = useLocation();
  return (
    <nav aria-label="Admin" className="flex flex-col gap-5 px-3">
      {NAV.map((group, gi) => (
        <div key={gi}>
          {group.label && <p className="px-3 pb-1.5 text-xs font-semibold text-[hsl(var(--ink-soft))]">{group.label}</p>}
          <ul className="grid gap-0.5">
            {group.items.map(({ title, path, icon: Icon }) => {
              const active = path === "/admin/dashboard" ? pathname === path : pathname.startsWith(path);
              return (
                <li key={path}>
                  <Link
                    to={path}
                    onClick={onNavigate}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "group flex min-h-[42px] items-center gap-3 rounded-xl px-3 text-[14.5px] font-medium transition-colors",
                      active
                        ? "bg-white text-[hsl(var(--ink))] shadow-[0_1px_2px_rgba(1,1,16,0.06),0_6px_16px_-10px_rgba(1,1,16,0.2)]"
                        : "text-[hsl(var(--ink-soft))] hover:bg-white/70 hover:text-[hsl(var(--ink))]",
                    )}
                  >
                    <span
                      className={cn(
                        "flex h-7 w-7 items-center justify-center rounded-lg transition-colors",
                        active ? "bg-[hsl(var(--sky))] text-[hsl(var(--indigo))]" : "group-hover:text-[hsl(var(--indigo))]",
                      )}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    {title}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
};

const UserFooter = ({ onLogout }: { onLogout: () => void }) => {
  const user = getUser();
  const label = user?.name || user?.email || "Admin";
  return (
    <div className="m-3 rounded-2xl border border-[hsl(var(--thread))] bg-white p-3">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[hsl(var(--indigo))] text-sm font-bold text-white">
          {label.slice(0, 1).toUpperCase()}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold">{label}</span>
          <span className="block truncate text-xs capitalize text-[hsl(var(--ink-soft))]">{user?.role || "admin"}</span>
        </span>
        <button
          type="button"
          onClick={onLogout}
          aria-label="Log out"
          title="Log out"
          className="flex h-9 w-9 items-center justify-center rounded-full text-[hsl(var(--ink-soft))] transition-colors hover:bg-[hsl(var(--sky-soft))] hover:text-[hsl(var(--ink))]"
        >
          <LogOut className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

const AdminLayout = ({ title, description, actions, children }: { title: string; description?: string; actions?: ReactNode; children: ReactNode }) => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);
  useLoomBody();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/admin/login");
    toast({ title: "Logged out", description: "You have been signed out." });
  };

  return (
    <div className="loom flex h-screen overflow-hidden bg-[hsl(var(--sky-soft))]">
      <aside data-lenis-prevent className="admin-scroll-sidebar hidden min-h-0 w-64 shrink-0 flex-col overflow-y-auto lg:flex">
        <Brand />
        <div className="flex-1 pb-4"><SidebarNav /></div>
        <UserFooter onLogout={handleLogout} />
      </aside>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="flex w-72 flex-col border-0 bg-[hsl(var(--sky-soft))] p-0">
          <Brand />
          <div data-lenis-prevent className="admin-scroll-sidebar flex-1 overflow-y-auto pb-4">
            <SidebarNav onNavigate={() => setMobileOpen(false)} />
          </div>
          <UserFooter onLogout={handleLogout} />
        </SheetContent>
      </Sheet>

      <div className="flex min-w-0 flex-1 flex-col lg:py-3 lg:pr-3">
        <div data-lenis-prevent className="admin-scroll-content min-h-0 flex-1 overflow-y-auto bg-white lg:rounded-2xl lg:border lg:border-[hsl(var(--thread))]">
          <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-[hsl(var(--thread))] bg-white/90 px-4 py-4 backdrop-blur-sm sm:px-8">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[hsl(var(--thread))] lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-xl font-extrabold sm:text-2xl">{title}</h1>
              {description && <p className="truncate text-sm text-[hsl(var(--ink-soft))]">{description}</p>}
            </div>
            <div className="flex shrink-0 items-center gap-2">
              {actions}
              <a
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden h-10 items-center gap-2 rounded-full border border-[hsl(var(--thread))] px-4 text-sm font-medium transition-colors hover:bg-[hsl(var(--sky-soft))] sm:inline-flex"
              >
                View site <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </header>
          <main className="px-4 py-6 sm:px-8 sm:py-8">{children}</main>
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
