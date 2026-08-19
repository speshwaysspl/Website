import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Briefcase,
  Building2,
  Users,
  ClipboardList,
  Image,
  FileText,
  Palette,
  LogOut,
  Menu,
  ChevronDown,
  Shield,
} from "lucide-react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface NavItem {
  title: string;
  path: string;
  icon: React.ComponentType<{ className?: string }>;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: "Content",
    items: [
      { title: "Projects", path: "/admin/projects", icon: Briefcase },
      { title: "Services", path: "/admin/services", icon: LayoutDashboard },
      { title: "Gallery", path: "/admin/gallery", icon: Image },
      { title: "Home Banners", path: "/admin/home-banners", icon: Image },
    ],
  },
  {
    label: "People",
    items: [
      { title: "Clients", path: "/admin/clients", icon: Building2 },
      { title: "Team", path: "/admin/team", icon: Users },
      { title: "Jobs", path: "/admin/jobs", icon: ClipboardList },
    ],
  },
  {
    label: "Insights",
    items: [
      { title: "Submissions", path: "/admin/submissions", icon: FileText },
    ],
  },
  {
    label: "System",
    items: [
      { title: "Settings", path: "/admin/settings", icon: Palette },
    ],
  },
];

const getUser = () => {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const SidebarNav = ({ onNavigate }: { onNavigate?: () => void }) => {
  const location = useLocation();
  const activeGroupLabel = useMemo(
    () => NAV_GROUPS.find((g) => g.items.some((i) => location.pathname.startsWith(i.path)))?.label,
    [location.pathname],
  );
  const [openGroups, setOpenGroups] = useState<string[]>(() =>
    activeGroupLabel ? [activeGroupLabel] : [NAV_GROUPS[0].label],
  );

  useEffect(() => {
    if (activeGroupLabel) {
      setOpenGroups((prev) => (prev.includes(activeGroupLabel) ? prev : [...prev, activeGroupLabel]));
    }
  }, [activeGroupLabel]);

  const toggleGroup = (label: string) => {
    setOpenGroups((prev) => (prev.includes(label) ? prev.filter((l) => l !== label) : [...prev, label]));
  };

  return (
    <nav className="flex flex-col gap-1 px-3">
      <Link
        to="/admin/dashboard"
        onClick={onNavigate}
        className={cn(
          "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-colors min-h-[44px]",
          location.pathname === "/admin/dashboard"
            ? "bg-primary/15 text-primary"
            : "text-muted-foreground hover:bg-muted hover:text-foreground",
        )}
      >
        <LayoutDashboard className="h-4 w-4 shrink-0" aria-hidden="true" />
        Overview
      </Link>

      <div className="mt-3 space-y-1">
        {NAV_GROUPS.map((group) => {
          const isOpen = openGroups.includes(group.label);
          return (
            <div key={group.label}>
              <button
                type="button"
                onClick={() => toggleGroup(group.label)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-[11px] font-bold uppercase tracking-widest text-muted-foreground/70 hover:text-foreground transition-colors min-h-[36px]"
              >
                {group.label}
                <ChevronDown
                  className={cn("h-3.5 w-3.5 transition-transform duration-200", isOpen && "rotate-180")}
                  aria-hidden="true"
                />
              </button>
              <div
                className={cn(
                  "grid overflow-hidden transition-all duration-200 ease-out",
                  isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                )}
              >
                <div className="overflow-hidden">
                  <div className="flex flex-col gap-1 pb-2">
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const active = location.pathname.startsWith(item.path);
                      return (
                        <Link
                          key={item.path}
                          to={item.path}
                          onClick={onNavigate}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex items-center gap-3 rounded-lg px-3 py-2.5 ml-2 text-sm font-medium transition-colors min-h-[44px]",
                            active
                              ? "bg-primary/15 text-primary"
                              : "text-muted-foreground hover:bg-muted hover:text-foreground",
                          )}
                        >
                          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                          {item.title}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </nav>
  );
};

const AdminLayout = ({ title, description, children }: { title: string; description?: string; children: ReactNode }) => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [mobileOpen, setMobileOpen] = useState(false);
  const user = getUser();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/admin/login");
    toast({ title: "Logged out successfully", description: "You have been logged out." });
  };

  return (
    <div className="h-screen bg-background flex overflow-hidden">
      {/* Desktop sidebar — its own slim, tinted scrollbar */}
      <aside data-lenis-prevent className="hidden lg:flex lg:flex-col lg:w-72 lg:shrink-0 min-h-0 border-r border-border bg-card/40 backdrop-blur-sm overflow-y-auto admin-scroll-sidebar">
        <div className="flex items-center gap-2.5 px-5 py-6">
          <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center shrink-0">
            <Shield className="h-4.5 w-4.5 text-primary" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-black text-foreground leading-tight truncate">Speshway Admin</p>
            <p className="text-[11px] text-muted-foreground truncate">Control Center</p>
          </div>
        </div>
        <div className="flex-1 pb-4">
          <SidebarNav />
        </div>
        <div className="border-t border-border p-4">
          <div className="flex items-center gap-3 rounded-lg px-2 py-2">
            <div className="w-8 h-8 rounded-full bg-primary/15 flex items-center justify-center text-xs font-bold text-primary shrink-0">
              {(user?.name || user?.email || "A").slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-foreground truncate">{user?.name || user?.email || "Admin"}</p>
              <p className="text-[10px] text-muted-foreground uppercase tracking-wide truncate">{user?.role || "admin"}</p>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={handleLogout}
            className="w-full mt-2 justify-start gap-2 min-h-[44px]"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Mobile sidebar */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-80 p-0 flex flex-col">
          <div className="flex items-center gap-2.5 px-5 py-6">
            <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center shrink-0">
              <Shield className="h-4.5 w-4.5 text-primary" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-black text-foreground leading-tight truncate">Speshway Admin</p>
              <p className="text-[11px] text-muted-foreground truncate">Control Center</p>
            </div>
          </div>
          <div data-lenis-prevent className="flex-1 overflow-y-auto pb-4 admin-scroll-sidebar">
            <SidebarNav onNavigate={() => setMobileOpen(false)} />
          </div>
          <div className="border-t border-border p-4">
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="w-full justify-start gap-2 min-h-[44px]"
            >
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Logout
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Main content — scrolls independently from the sidebar, native bar hidden */}
      <div data-lenis-prevent className="flex-1 min-w-0 min-h-0 overflow-y-auto admin-scroll-content">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-border bg-background/80 backdrop-blur-md px-4 sm:px-6 py-4">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-border text-foreground hover:bg-muted transition-colors shrink-0"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-bold text-foreground truncate">{title}</h1>
            {description && <p className="text-xs sm:text-sm text-muted-foreground truncate">{description}</p>}
          </div>
        </header>

        <main className="px-4 sm:px-6 py-6 sm:py-8">{children}</main>
      </div>
    </div>
  );
};

export default AdminLayout;
