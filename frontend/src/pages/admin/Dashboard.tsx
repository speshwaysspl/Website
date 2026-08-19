import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import { Settings, Briefcase, Users, Image, Building2, ClipboardList, Mail, TrendingUp } from 'lucide-react';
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

  const statCards = [
    { label: 'Projects', value: portfolios?.length, icon: Briefcase, path: '/admin/projects', accent: 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20' },
    { label: 'Services', value: services?.length, icon: Settings, path: '/admin/services', accent: 'text-blue-400 bg-blue-500/10 border-blue-500/20' },
    { label: 'Team Members', value: team?.length, icon: Users, path: '/admin/team', accent: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
    { label: 'Clients', value: clients?.length, icon: Building2, path: '/admin/clients', accent: 'text-purple-400 bg-purple-500/10 border-purple-500/20' },
    { label: 'Gallery Items', value: gallery?.length, icon: Image, path: '/admin/gallery', accent: 'text-pink-400 bg-pink-500/10 border-pink-500/20' },
    { label: 'Open Jobs', value: openJobs, sub: jobs ? `${jobs.length} total` : undefined, icon: ClipboardList, path: '/admin/jobs', accent: 'text-teal-400 bg-teal-500/10 border-teal-500/20' },
    { label: 'New Submissions', value: newSubmissions, sub: submissions ? `${submissions.length} total` : undefined, icon: Mail, path: '/admin/submissions', accent: 'text-orange-400 bg-orange-500/10 border-orange-500/20' },
  ];

  return (
    <>
      <Helmet>
        <title>Admin Dashboard | Speshway Solutions</title>
        <meta name="robots" content="noindex,nofollow" />
        <link rel="canonical" href="https://www.speshway.com/admin/dashboard" />
      </Helmet>
      <AdminLayout title="Overview" description="Manage your website content from one place">
        {/* Live stats */}
        <h2 className="flex items-center gap-2 text-xs font-black uppercase tracking-widest text-muted-foreground mb-4">
          <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
          At a glance
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-7 gap-4">
          {statCards.map((stat) => {
            const Icon = stat.icon;
            const isLoaded = typeof stat.value === 'number';
            return (
              <button
                key={stat.label}
                type="button"
                onClick={() => navigate(stat.path)}
                className="text-left rounded-2xl border border-border bg-card/50 backdrop-blur-sm p-4 hover:border-primary/50 hover:shadow-lg hover:shadow-primary/10 transition-all min-h-[44px]"
              >
                <div className={`w-9 h-9 rounded-lg border flex items-center justify-center mb-3 ${stat.accent}`}>
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="text-2xl font-black text-foreground tabular-nums">
                  {isLoaded ? stat.value : <span className="inline-block w-8 h-6 rounded bg-muted animate-pulse align-middle" />}
                </div>
                <div className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wide mt-1">{stat.label}</div>
                {stat.sub && <div className="text-[10px] text-muted-foreground/70 mt-0.5">{stat.sub}</div>}
              </button>
            );
          })}
        </div>
      </AdminLayout>
    </>
  );
};

export default Dashboard;
