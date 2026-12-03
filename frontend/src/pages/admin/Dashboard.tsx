import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { ArrowRight, Briefcase, Building2, ClipboardList, Image as ImageIcon, Inbox, Layers, Plus, Users } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import AdminLayout from '@/components/admin/AdminLayout';

const asArray = (data: any) => (Array.isArray(data) ? data : data?.data || []);

const Dashboard = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    const role = userStr ? (() => { try { return JSON.parse(userStr)?.role; } catch { return undefined; } })() : undefined;
    if (!token || !(role === 'admin' || role === 'hr')) {
      navigate('/admin/login', { replace: true });
    }
  }, [navigate]);

  const { data: portfolios } = useQuery({ queryKey: ['stats', 'portfolios'], queryFn: () => api.get('/portfolios').then(r => asArray(r.data)) });
  const { data: services } = useQuery({ queryKey: ['stats', 'services'], queryFn: () => api.get('/services').then(r => asArray(r.data)) });
  const { data: team } = useQuery({ queryKey: ['stats', 'team'], queryFn: () => api.get('/team').then(r => asArray(r.data)) });
  const { data: clients } = useQuery({ queryKey: ['stats', 'clients'], queryFn: () => api.get('/clients?all=true').then(r => asArray(r.data)) });
  const { data: gallery } = useQuery({ queryKey: ['stats', 'gallery'], queryFn: () => api.get('/gallery').then(r => asArray(r.data)) });
  const { data: jobs } = useQuery({ queryKey: ['stats', 'jobs'], queryFn: () => api.get('/jobs').then(r => asArray(r.data)) });
  const { data: submissions } = useQuery({ queryKey: ['stats', 'submissions'], queryFn: () => api.get('/contact/submissions').then(r => asArray(r.data)) });

  const newSubmissions = (submissions || []).filter((s: any) => (s.status || 'new') === 'new').length;
  const openJobs = (jobs || []).filter((j: any) => (j.status || 'open') === 'open').length;

  const user = (() => { try { return JSON.parse(localStorage.getItem('user') || '{}'); } catch { return {}; } })();
  const hour = new Date().getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const recent = [...(submissions || [])]
    .sort((a: any, b: any) => +new Date(b.createdAt || 0) - +new Date(a.createdAt || 0))
    .slice(0, 5);

  const content = [
    { label: 'Projects', value: portfolios?.length, path: '/admin/projects', add: '/admin/projects/new', Icon: Briefcase },
    { label: 'Services', value: services?.length, path: '/admin/services', Icon: Layers },
    { label: 'Blog & gallery', value: gallery?.length, path: '/admin/gallery', Icon: ImageIcon },
    { label: 'Team members', value: team?.length, path: '/admin/team', Icon: Users },
    { label: 'Clients', value: clients?.length, path: '/admin/clients', Icon: Building2 },
    { label: 'Jobs', value: jobs?.length, path: '/admin/jobs', Icon: ClipboardList, note: jobs ? openJobs + ' open' : undefined },
  ];

  const Count = ({ v }: { v?: number }) =>
    typeof v === 'number' ? <>{v}</> : <span className="inline-block h-7 w-10 animate-pulse rounded-md bg-muted align-middle" aria-label="Loading" />;

  const ago = (d?: string) => {
    if (!d) return '';
    const m = Math.round((Date.now() - +new Date(d)) / 60000);
    if (m < 60) return m + 'm ago';
    if (m < 1440) return Math.round(m / 60) + 'h ago';
    return Math.round(m / 1440) + 'd ago';
  };

  return (
    <>
      <Helmet>
        <title>Admin Dashboard | Speshway Solutions</title>
        <meta name="robots" content="noindex,nofollow" />
        <link rel="canonical" href="https://www.speshway.com/admin/dashboard" />
      </Helmet>
      <AdminLayout
        title={`${greet}, Admin`}
        description="Here's what needs attention on speshway.com"
        actions={<Link to="/admin/projects/new" className="hidden h-10 items-center gap-2 rounded-full bg-gradient-to-b from-[#292929] to-[#111] px-5 text-sm font-medium text-white hover:opacity-90 md:inline-flex"><Plus className="h-4 w-4" /> New project</Link>}
      >
        {/* Needs attention */}
        <section aria-label="Needs attention" className="grid gap-4 md:grid-cols-2">
          <Link to="/admin/submissions" className="group relative overflow-hidden rounded-2xl bg-[url(/originkit/hero-01/mesh-gradient.png)] bg-cover bg-center p-6">
            <div className="flex items-start justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/80 text-[hsl(var(--indigo))]"><Inbox className="h-5 w-5" /></span>
              <span className="inline-flex items-center gap-1 rounded-full bg-white/80 px-3 py-1.5 text-sm font-medium">Review <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></span>
            </div>
            <p className="tabular mt-6 text-5xl font-extrabold"><Count v={submissions ? newSubmissions : undefined} /></p>
            <p className="mt-1 text-[15px] text-[#45545e]">New enquiries & applications{submissions ? ' · ' + submissions.length + ' total' : ''}</p>
          </Link>
          <Link to="/admin/jobs" className="group rounded-2xl border border-[hsl(var(--thread))] bg-white p-6 transition-shadow hover:shadow-[0_18px_40px_-28px_rgba(0,0,0,0.35)]">
            <div className="flex items-start justify-between">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[hsl(var(--sky-soft))] text-[hsl(var(--indigo))]"><ClipboardList className="h-5 w-5" /></span>
              <span className="inline-flex items-center gap-1 rounded-full border border-[hsl(var(--thread))] px-3 py-1.5 text-sm font-medium">Manage <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" /></span>
            </div>
            <p className="tabular mt-6 text-5xl font-extrabold"><Count v={jobs ? openJobs : undefined} /></p>
            <p className="mt-1 text-[15px] text-[hsl(var(--ink-soft))]">Open roles on the careers page</p>
          </Link>
        </section>

        <div className="mt-8 grid gap-6 xl:grid-cols-3">
          {/* Content */}
          <section aria-labelledby="content-title" className="xl:col-span-2">
            <h2 id="content-title" className="text-lg font-extrabold">Website content</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {content.map(({ label, value, path, add, Icon, note }) => (
                <li key={label}>
                  <div className="group h-full rounded-2xl border border-[hsl(var(--thread))] bg-white p-4 transition-shadow hover:shadow-[0_18px_40px_-28px_rgba(0,0,0,0.35)]">
                    <div className="flex items-center justify-between">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[hsl(var(--sky-soft))] text-[hsl(var(--indigo))]"><Icon className="h-[18px] w-[18px]" /></span>
                      {add && <Link to={add} aria-label={'Add to ' + label} className="flex h-8 w-8 items-center justify-center rounded-full border border-[hsl(var(--thread))] hover:bg-[hsl(var(--sky-soft))]"><Plus className="h-4 w-4" /></Link>}
                    </div>
                    <p className="tabular mt-4 text-3xl font-extrabold"><Count v={value} /></p>
                    <div className="mt-1 flex items-center justify-between gap-2">
                      <p className="text-sm text-[hsl(var(--ink-soft))]">{label}{note && <span> · {note}</span>}</p>
                      <Link to={path} className="text-sm font-semibold text-[hsl(var(--indigo))] hover:underline">Manage</Link>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>

          {/* Recent submissions */}
          <section aria-labelledby="recent-title" className="rounded-2xl border border-[hsl(var(--thread))] bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 id="recent-title" className="text-lg font-extrabold">Latest submissions</h2>
              <Link to="/admin/submissions" className="text-sm font-semibold text-[hsl(var(--indigo))] hover:underline">View all</Link>
            </div>
            {!submissions ? (
              <div className="mt-4 space-y-3">{[0, 1, 2].map((i) => <div key={i} className="h-12 animate-pulse rounded-xl bg-muted" />)}</div>
            ) : recent.length === 0 ? (
              <p className="mt-6 rounded-xl border border-dashed border-[hsl(var(--thread))] p-6 text-center text-sm text-[hsl(var(--ink-soft))]">No submissions yet. New enquiries and applications will appear here.</p>
            ) : (
              <ul className="mt-3 divide-y divide-[hsl(var(--thread))]">
                {recent.map((s: any) => (
                  <li key={s._id} className="flex items-center gap-3 py-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[hsl(var(--sky-soft))] text-sm font-bold text-[hsl(var(--indigo))]">{(s.name || '?').slice(0, 1).toUpperCase()}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">{s.name || 'Unknown'}</p>
                      <p className="truncate text-xs text-[hsl(var(--ink-soft))]">{s.type === 'resume' ? 'Application' : s.type === 'estimate' ? 'Estimate' : 'Enquiry'} · {s.subject || 'No subject'}</p>
                    </div>
                    <div className="text-right">
                      {(s.status || 'new') === 'new' && <span className="block rounded-full bg-[hsl(var(--sky))] px-2 py-0.5 text-[11px] font-semibold text-[hsl(var(--indigo))]">New</span>}
                      <span className="text-xs text-[hsl(var(--ink-soft))]">{ago(s.createdAt)}</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </AdminLayout>
    </>
  );
};

export default Dashboard;
