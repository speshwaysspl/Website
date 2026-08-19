import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import AdminLayout from '@/components/admin/AdminLayout';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { getOptimizedImageUrl } from '@/lib/utils';

const ManagePortfolio = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { data: portfolios, isLoading } = useQuery({
    queryKey: ['portfolios'],
    queryFn: () => api.get('/portfolios').then(res => res.data),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/portfolios/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['portfolios'] });
      toast({ title: 'Project deleted successfully' });
    },
    onError: (error: any) => {
      toast({
        title: 'Error deleting project',
        description: error.response?.data?.message || 'Failed to delete project',
        variant: 'destructive',
      });
    },
  });

  if (isLoading) {
    return (
      <AdminLayout title="Projects" description="Add, edit, or delete projects">
        <div className="text-center py-16 text-muted-foreground">Loading...</div>
      </AdminLayout>
    );
  }

  return (
    <>
      <Helmet>
        <title>Admin – Manage Projects | Speshway Solutions</title>
        <meta name="robots" content="noindex,nofollow" />
        <link rel="canonical" href="https://www.speshway.com/admin/projects" />
      </Helmet>
      <AdminLayout title="Projects" description="Add, edit, or delete projects">
        <div className="mb-6">
          <Button onClick={() => navigate('/admin/projects/new')}>
            <Plus size={16} className="mr-2" />
            Add New Project
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {portfolios?.map((portfolio: any) => {
            const statusLabel = portfolio.status === 'in_progress' ? 'In Progress' : portfolio.status === 'completed' ? 'Completed' : 'Upcoming';
            const statusDotClass = portfolio.status === 'in_progress' ? 'bg-amber-400' : portfolio.status === 'completed' ? 'bg-emerald-400' : 'bg-sky-400';
            const techs: string[] = portfolio.technologies || [];
            const visibleTechs = techs.slice(0, 4);
            const extraTechCount = techs.length - visibleTechs.length;

            return (
              <Card
                key={portfolio._id}
                className="group bg-card/50 border-border overflow-hidden transition-[border-color,box-shadow] duration-200 ease-out hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5"
              >
                <div className="relative w-full aspect-[16/10] overflow-hidden bg-muted/30">
                  {portfolio.image?.url ? (
                    <img
                      src={getOptimizedImageUrl(portfolio.image.url)}
                      alt={portfolio.title}
                      width="800"
                      height="450"
                      className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground">No image</div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/0" />

                  <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/50 backdrop-blur-md px-2.5 py-1 text-[11px] font-semibold text-white">
                    <span className={`w-1.5 h-1.5 rounded-full ${statusDotClass}`} />
                    {statusLabel}
                  </div>
                  <div className="absolute top-3 right-3 rounded-full bg-black/50 backdrop-blur-md px-2.5 py-1 text-[11px] font-mono text-white/90">
                    #{portfolio.index || 0}
                  </div>
                </div>

                <CardHeader className="pb-2">
                  <CardTitle className="text-base leading-snug">{portfolio.title}</CardTitle>
                  <CardDescription>{portfolio.category}</CardDescription>
                </CardHeader>

                <CardContent className="pt-0">
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-3">{portfolio.description}</p>

                  {techs.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {visibleTechs.map((tech: string, idx: number) => (
                        <span key={idx} className="px-2 py-0.5 bg-secondary/50 rounded-md text-[11px] font-medium text-secondary-foreground/80">
                          {tech}
                        </span>
                      ))}
                      {extraTechCount > 0 && (
                        <span className="px-2 py-0.5 bg-secondary/30 rounded-md text-[11px] font-medium text-muted-foreground">
                          +{extraTechCount}
                        </span>
                      )}
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate(`/admin/projects/${portfolio._id}/edit`)}
                      className="flex-1 transition-transform duration-150 ease-out active:scale-[0.97]"
                    >
                      <Edit size={14} className="mr-2" />
                      Edit
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => {
                        if (confirm('Are you sure you want to delete this project?')) {
                          deleteMutation.mutate(portfolio._id);
                        }
                      }}
                      className="flex-1 transition-transform duration-150 ease-out active:scale-[0.97]"
                    >
                      <Trash2 size={14} className="mr-2" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {portfolios?.length === 0 && (
          <div className="text-center py-12">
            <p className="text-muted-foreground">No projects found. Add your first project!</p>
          </div>
        )}
      </AdminLayout>
    </>
  );
};

export default ManagePortfolio;
