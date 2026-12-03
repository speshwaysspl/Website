import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useNavigate, useParams } from 'react-router-dom';
import api from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import AdminLayout from '@/components/admin/AdminLayout';
import { Upload, X } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { getOptimizedImageUrl } from '@/lib/utils';
import Cropper from 'react-easy-crop';
import { Slider } from '@/components/ui/slider';
import type { Area } from 'react-easy-crop';

const EMPTY_FORM = {
  title: '',
  category: '',
  description: '',
  technologies: '',
  color: 'from-blue-500/20 to-cyan-500/20',
  status: 'upcoming',
  demoUrl: '',
  playStoreUrl: '',
  videoUrl: '',
  appStoreUrl: '',
  features: '',
  index: 0,
  hideTitle: false,
  projectType: 'app'
};

const ManageProjectForm = () => {
  const { id } = useParams<{ id: string }>();
  const isEditing = !!id;
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isCropOpen, setIsCropOpen] = useState(false);
  const [crop, setCrop] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState<number>(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [results, setResults] = useState<{ value: string; label: string }[]>([]);
  const [screenshots, setScreenshots] = useState<{ file?: File; url: string; publicId?: string }[]>([]);
  const [howItWorks, setHowItWorks] = useState<{ title: string; description: string }[]>([]);
  const [appFeatures, setAppFeatures] = useState<{ icon: string; title: string; description: string }[]>([]);
  const [loaded, setLoaded] = useState(!isEditing);

  const { data: portfolio, isLoading } = useQuery({
    queryKey: ['portfolio', id],
    queryFn: () => api.get(`/portfolios/${id}`).then(res => res.data),
    enabled: isEditing,
  });

  useEffect(() => {
    if (portfolio && isEditing) {
      setFormData({
        title: portfolio.title,
        category: portfolio.category,
        description: portfolio.description,
        technologies: (portfolio.technologies || []).join(', '),
        color: portfolio.color || 'from-blue-500/20 to-cyan-500/20',
        status: portfolio.status || 'upcoming',
        demoUrl: portfolio.demoUrl || '',
        playStoreUrl: portfolio.playStoreUrl || '',
        videoUrl: portfolio.videoUrl || '',
        appStoreUrl: portfolio.appStoreUrl || '',
        features: (portfolio.features || []).join('\n'),
        index: portfolio.index || 0,
        hideTitle: !!portfolio.hideTitle,
        projectType: portfolio.projectType === 'website' ? 'website' : 'app'
      });
      setImagePreview(portfolio.image?.url || null);
      setResults(portfolio.results || []);
      setScreenshots(portfolio.screenshots || []);
      setHowItWorks(portfolio.howItWorks || []);
      setAppFeatures(portfolio.appFeatures || []);
      setLoaded(true);
    }
  }, [portfolio, isEditing]);

  const goBack = () => navigate('/admin/projects');

  const createMutation = useMutation({
    mutationFn: (data: FormData) => api.post('/portfolios', data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
    onSuccess: (response) => {
      const newProject = response.data?.data || response.data;
      queryClient.setQueryData(['portfolios'], (old: any) => old ? [newProject, ...old] : [newProject]);
      toast({ title: 'Project created successfully' });
      goBack();
    },
    onError: (error: any) => {
      toast({
        title: 'Error creating project',
        description: error.response?.data?.message || 'Failed to create project',
        variant: 'destructive',
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: FormData }) => api.put(`/portfolios/${id}`, data, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),
    onSuccess: (response, variables) => {
      const updatedProject = response.data?.data || response.data;
      queryClient.setQueryData(['portfolios'], (old: any) => old ? old.map((item: any) => item._id === variables.id ? updatedProject : item) : [updatedProject]);
      queryClient.setQueryData(['portfolio', variables.id], updatedProject);
      toast({ title: 'Project updated successfully' });
      goBack();
    },
    onError: (error: any) => {
      toast({
        title: 'Error updating project',
        description: error.response?.data?.message || 'Failed to update project',
        variant: 'destructive',
      });
    },
  });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
        setIsCropOpen(true);
        setZoom(1);
        setCrop({ x: 0, y: 0 });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    setIsCropOpen(false);
  };

  const onCropComplete = (_: any, areaPixels: Area) => {
    setCroppedAreaPixels(areaPixels);
  };

  const createImage = (url: string) =>
    new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.crossOrigin = 'anonymous';
      image.src = url;
      image.onload = () => resolve(image);
      image.onerror = reject;
    });

  const getCroppedBlob = async (imageSrc: string, areaPixels: Area) => {
    const image = await createImage(imageSrc);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    canvas.width = areaPixels.width;
    canvas.height = areaPixels.height;
    ctx.drawImage(
      image,
      areaPixels.x,
      areaPixels.y,
      areaPixels.width,
      areaPixels.height,
      0,
      0,
      areaPixels.width,
      areaPixels.height
    );
    return new Promise<Blob>((resolve) => {
      canvas.toBlob((blob) => resolve(blob as Blob), 'image/jpeg', 0.92);
    });
  };

  const applyCrop = async () => {
    if (!imagePreview || !croppedAreaPixels) return;
    const blob = await getCroppedBlob(imagePreview, croppedAreaPixels);
    const name = selectedImage?.name || 'cropped.jpg';
    const file = new File([blob], name, { type: blob.type });
    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
    setIsCropOpen(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formDataToSend = new FormData();

    formDataToSend.append('title', formData.title);
    formDataToSend.append('category', formData.category);
    formDataToSend.append('description', formData.description);
    formDataToSend.append('technologies', JSON.stringify(formData.technologies.split(',').map(t => t.trim()).filter(t => t)));
    formDataToSend.append('color', formData.color);
    formDataToSend.append('status', formData.status);
    formDataToSend.append('demoUrl', formData.demoUrl);
    formDataToSend.append('playStoreUrl', formData.playStoreUrl);
    formDataToSend.append('videoUrl', formData.videoUrl);
    formDataToSend.append('appStoreUrl', formData.appStoreUrl);
    formDataToSend.append('hideTitle', String(formData.hideTitle));
    formDataToSend.append('projectType', formData.projectType);
    formDataToSend.append('index', formData.index.toString());
    formDataToSend.append('features', JSON.stringify(formData.features.split('\n').map(f => f.trim()).filter(f => f)));
    formDataToSend.append('results', JSON.stringify(results.filter(r => r.value && r.label)));
    formDataToSend.append('howItWorks', JSON.stringify(howItWorks.filter(h => h.title)));
    formDataToSend.append('appFeatures', JSON.stringify(appFeatures.filter(f => f.title)));

    if (selectedImage) {
      formDataToSend.append('image', selectedImage);
    }

    screenshots.forEach((scr) => {
      if (scr.file) {
        formDataToSend.append('screenshots', scr.file);
      }
    });

    const existing = screenshots.filter(s => !s.file).map(s => ({
      url: s.url,
      publicId: s.publicId || ''
    }));
    formDataToSend.append('existingScreenshots', JSON.stringify(existing));

    if (isEditing && id) {
      updateMutation.mutate({ id, data: formDataToSend });
    } else {
      createMutation.mutate(formDataToSend);
    }
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  if (isEditing && (isLoading || !loaded)) {
    return (
      <AdminLayout title={isEditing ? 'Edit Project' : 'Add New Project'} description="Loading project details">
        <div className="text-center py-16 text-muted-foreground">Loading...</div>
      </AdminLayout>
    );
  }

  return (
    <>
      <Helmet>
        <title>{isEditing ? 'Admin – Edit Project' : 'Admin – Add Project'} | Speshway Solutions</title>
        <meta name="robots" content="noindex,nofollow" />
      </Helmet>
      <AdminLayout
        title={isEditing ? 'Edit Project' : 'Add New Project'}
        description={isEditing ? 'Update the project details' : 'Create a new project'}
      >
        <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-3 lg:items-start">
          <div className="grid gap-6 lg:col-span-2">
              <section className="rounded-2xl border border-[hsl(var(--thread))] bg-white p-5 sm:p-6">
                <h2 className="text-base font-bold">Basics</h2>
                <p className="mt-0.5 text-sm text-[hsl(var(--ink-soft))]">What the project is and how it appears in the list.</p>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="title">Title</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="category">Category</Label>
                    <Input
                      id="category"
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      required
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="projectType">Project Type</Label>
                    <select
                      id="projectType"
                      value={formData.projectType}
                      onChange={(e) => setFormData({ ...formData, projectType: e.target.value })}
                      className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      <option value="app">Mobile App (screens shown 9:19)</option>
                      <option value="website">Website (screens shown 16:9)</option>
                    </select>
                    <p className="text-xs text-muted-foreground mt-1.5">Controls the aspect ratio of the App Screens gallery on the project page</p>
                  </div>
                  <div>
                    <Label htmlFor="technologies">Technologies (comma-separated)</Label>
                    <Input
                      id="technologies"
                      value={formData.technologies}
                      onChange={(e) => setFormData({ ...formData, technologies: e.target.value })}
                      placeholder="React, Node.js, MongoDB"
                    />
                  </div>
                </div>
              </section>
              <section className="rounded-2xl border border-[hsl(var(--thread))] bg-white p-5 sm:p-6">
                <h2 className="text-base font-bold">Links</h2>
                <p className="mt-0.5 text-sm text-[hsl(var(--ink-soft))]">Where clients can try the product.</p>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <Label htmlFor="demoUrl">Live Demo URL</Label>
                    <Input
                      id="demoUrl"
                      value={formData.demoUrl}
                      onChange={(e) => setFormData({ ...formData, demoUrl: e.target.value })}
                      placeholder="https://example.com"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <Label htmlFor="videoUrl">Demo video URL</Label>
                    <Input id="videoUrl" value={formData.videoUrl} onChange={(e) => setFormData({ ...formData, videoUrl: e.target.value })} placeholder="YouTube link or .mp4 URL" />
                    <p className="mt-1 text-xs text-muted-foreground">Shown in the app demos section on the Home page.</p>
                  </div>
                  <div className="sm:col-span-2 grid gap-4 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="playStoreUrl">Google Play URL</Label>
                      <Input id="playStoreUrl" value={formData.playStoreUrl} onChange={(e) => setFormData({ ...formData, playStoreUrl: e.target.value })} placeholder="https://play.google.com/store/apps/details?id=..." />
                    </div>
                    <div>
                      <Label htmlFor="appStoreUrl">App Store URL</Label>
                      <Input id="appStoreUrl" value={formData.appStoreUrl} onChange={(e) => setFormData({ ...formData, appStoreUrl: e.target.value })} placeholder="https://apps.apple.com/..." />
                    </div>
                  </div>
                </div>
              </section>
              <section className="rounded-2xl border border-[hsl(var(--thread))] bg-white p-5 sm:p-6">
                <h2 className="text-base font-bold">Story</h2>
                <p className="mt-0.5 text-sm text-[hsl(var(--ink-soft))]">How the product works and what it includes.</p>
                <div className="mt-5 grid gap-4">
                  <div>
                    <Label>How It Works (steps shown to visitors)</Label>
                    <div className="space-y-2">
                      {howItWorks.map((step, idx) => (
                        <div key={idx} className="grid grid-cols-1 sm:grid-cols-[1fr_2fr_auto] gap-2 items-start">
                          <Input
                            placeholder="Step title e.g. Browse"
                            value={step.title}
                            onChange={(e) => {
                              const copy = [...howItWorks];
                              copy[idx] = { ...copy[idx], title: e.target.value };
                              setHowItWorks(copy);
                            }}
                          />
                          <Input
                            placeholder="Step description"
                            value={step.description}
                            onChange={(e) => {
                              const copy = [...howItWorks];
                              copy[idx] = { ...copy[idx], description: e.target.value };
                              setHowItWorks(copy);
                            }}
                          />
                          <Button
                            type="button"
                            variant="destructive"
                            onClick={() => setHowItWorks(howItWorks.filter((_, i) => i !== idx))}
                          >
                            Remove
                          </Button>
                        </div>
                      ))}
                      <Button type="button" variant="outline" onClick={() => setHowItWorks([...howItWorks, { title: '', description: '' }])}>Add Step</Button>
                    </div>
                  </div>
                  <div>
                    <Label>App Features</Label>
                    <div className="space-y-2">
                      {appFeatures.map((feature, idx) => (
                        <div key={idx} className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_2fr_auto] gap-2 items-start">
                          <Input
                            placeholder="Icon (lucide name e.g. Search)"
                            value={feature.icon}
                            onChange={(e) => {
                              const copy = [...appFeatures];
                              copy[idx] = { ...copy[idx], icon: e.target.value };
                              setAppFeatures(copy);
                            }}
                          />
                          <Input
                            placeholder="Feature title"
                            value={feature.title}
                            onChange={(e) => {
                              const copy = [...appFeatures];
                              copy[idx] = { ...copy[idx], title: e.target.value };
                              setAppFeatures(copy);
                            }}
                          />
                          <Input
                            placeholder="Feature description"
                            value={feature.description}
                            onChange={(e) => {
                              const copy = [...appFeatures];
                              copy[idx] = { ...copy[idx], description: e.target.value };
                              setAppFeatures(copy);
                            }}
                          />
                          <Button
                            type="button"
                            variant="destructive"
                            onClick={() => setAppFeatures(appFeatures.filter((_, i) => i !== idx))}
                          >
                            Remove
                          </Button>
                        </div>
                      ))}
                      <Button type="button" variant="outline" onClick={() => setAppFeatures([...appFeatures, { icon: 'Sparkles', title: '', description: '' }])}>Add Feature</Button>
                    </div>
                  </div>
                </div>
              </section>
              <section className="rounded-2xl border border-[hsl(var(--thread))] bg-white p-5 sm:p-6">
                <h2 className="text-base font-bold">Highlights</h2>
                <p className="mt-0.5 text-sm text-[hsl(var(--ink-soft))]">Extra feature list and results (optional).</p>
                <div className="mt-5 grid gap-4">
                  <div>
                    <Label htmlFor="features">Key Features (one per line)</Label>
                    <Textarea
                      id="features"
                      value={formData.features}
                      onChange={(e) => setFormData({ ...formData, features: e.target.value })}
                      placeholder={"Responsive design\nRole-based access\nAnalytics dashboard"}
                    />
                  </div>
                  <div>
                    <Label>Project Results</Label>
                    <div className="space-y-2">
                      {results.map((r, idx) => (
                        <div key={idx} className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <Input
                            placeholder="Value e.g. 40%"
                            value={r.value}
                            onChange={(e) => {
                              const copy = [...results];
                              copy[idx] = { ...copy[idx], value: e.target.value };
                              setResults(copy);
                            }}
                          />
                          <div className="flex gap-2">
                            <Input
                              placeholder="Label e.g. Performance Improvement"
                              value={r.label}
                              onChange={(e) => {
                                const copy = [...results];
                                copy[idx] = { ...copy[idx], label: e.target.value };
                                setResults(copy);
                              }}
                            />
                            <Button
                              type="button"
                              variant="destructive"
                              onClick={() => setResults(results.filter((_, i) => i !== idx))}
                            >
                              Remove
                            </Button>
                          </div>
                        </div>
                      ))}
                      <Button type="button" variant="outline" onClick={() => setResults([...results, { value: '', label: '' }])}>Add Result</Button>
                    </div>
                  </div>
                </div>
              </section>
          </div>
          <div className="grid gap-6 lg:sticky lg:top-24">
              <section className="rounded-2xl border border-[hsl(var(--thread))] bg-white p-5 sm:p-6">
                <h2 className="text-base font-bold">Publish</h2>
                <p className="mt-0.5 text-sm text-[hsl(var(--ink-soft))]">Order and status on the website.</p>
                <div className="mt-5 grid gap-4">
                  <div>
                    <Label htmlFor="status">Status</Label>
                    <select
                      id="status"
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    >
                      <option value="upcoming">Upcoming</option>
                      <option value="in_progress">In Progress</option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>
                  <div>
                    <Label htmlFor="index">Index (Order of visibility)</Label>
                    <Input
                      id="index"
                      type="number"
                      value={formData.index}
                      onChange={(e) => setFormData({ ...formData, index: parseInt(e.target.value) || 0 })}
                      required
                    />
                  </div>
                  <div className="flex items-center justify-between rounded-md border border-input px-3 py-2.5">
                    <div>
                      <Label htmlFor="hideTitle" className="cursor-pointer">Hide project title on page</Label>
                      <p className="text-xs text-muted-foreground">Hides the title heading over the header banner</p>
                    </div>
                    <Switch
                      id="hideTitle"
                      checked={formData.hideTitle}
                      onCheckedChange={(checked) => setFormData({ ...formData, hideTitle: checked })}
                    />
                  </div>
                </div>
              </section>
              <section className="rounded-2xl border border-[hsl(var(--thread))] bg-white p-5 sm:p-6">
                <h2 className="text-base font-bold">Cover image</h2>
                <p className="mt-0.5 text-sm text-[hsl(var(--ink-soft))]">Shown in lists and at the top of the case study.</p>
                <div className="mt-5 grid gap-4">
                  <div>
                    <Label htmlFor="image">Project Image</Label>
                    {imagePreview ? (
                      <div className="relative mt-2">
                        <img
                          src={imagePreview}
                          alt="Preview"
                          className="w-full aspect-[16/10] object-cover rounded-lg border border-border bg-muted/30"
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          className="absolute top-2 right-2"
                          onClick={handleRemoveImage}
                        >
                          <X size={16} />
                        </Button>
                        <div className="mt-3">
                          <Button type="button" variant="outline" onClick={() => setIsCropOpen(true)}>
                            Adjust Crop
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-2">
                        <label
                          htmlFor="image-upload"
                          className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary/50 transition-colors"
                        >
                          <div className="flex flex-col items-center justify-center pt-5 pb-6">
                            <Upload className="w-8 h-8 mb-2 text-muted-foreground" />
                            <p className="mb-2 text-sm text-muted-foreground">
                              <span className="font-semibold">Click to upload</span> or drag and drop
                            </p>
                            <p className="text-xs text-muted-foreground">PNG, JPG, WEBP (MAX. 5MB)</p>
                          </div>
                          <input
                            id="image-upload"
                            type="file"
                            className="hidden"
                            accept="image/*"
                            onChange={handleImageChange}
                          />
                        </label>
                      </div>
                    )}
                  </div>
                </div>
              </section>
              <section className="rounded-2xl border border-[hsl(var(--thread))] bg-white p-5 sm:p-6">
                <h2 className="text-base font-bold">Gallery</h2>
                <p className="mt-0.5 text-sm text-[hsl(var(--ink-soft))]">Extra screenshots shown in the project gallery.</p>
                <div className="mt-5 grid gap-4">
                  <div>
                    <Label>Project Screenshots</Label>
                    <div className="grid grid-cols-3 gap-2 mt-2">
                      {screenshots.map((scr, idx) => (
                        <div key={idx} className="relative aspect-[16/10] rounded-lg overflow-hidden border border-border group bg-muted/20">
                          <img src={getOptimizedImageUrl(scr.url)} alt="Screenshot" className="w-full h-full object-cover" />
                          <button
                            type="button"
                            onClick={() => setScreenshots(screenshots.filter((_, i) => i !== idx))}
                            className="absolute top-1 right-1 rounded-full bg-[hsl(var(--destructive))] text-white p-1.5 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity"
                          >
                            <X size={12} />
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="mt-3">
                      <label
                        htmlFor="screenshots-upload"
                        className="flex items-center justify-center gap-2 w-full h-12 border border-dashed border-border rounded-lg cursor-pointer hover:border-primary/50 transition-colors text-sm text-muted-foreground"
                      >
                        <Upload className="w-4 h-4" />
                        <span>Upload Screenshots (Multiple allowed)</span>
                        <input
                          id="screenshots-upload"
                          type="file"
                          className="hidden"
                          accept="image/*"
                          multiple
                          onChange={(e) => {
                            const files = Array.from(e.target.files || []);
                            const newScr = files.map(file => ({
                              file,
                              url: URL.createObjectURL(file)
                            }));
                            setScreenshots([...screenshots, ...newScr]);
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </section>
              <section className="rounded-2xl border border-[hsl(var(--thread))] bg-white p-5 sm:p-6">
                <h2 className="text-base font-bold">Appearance</h2>
                <p className="mt-0.5 text-sm text-[hsl(var(--ink-soft))]">Card accent colour.</p>
                <div className="mt-5 grid gap-4">
                  <div>
                    <Label htmlFor="color">Color Gradient</Label>
                    <Input
                      id="color"
                      value={formData.color}
                      onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                      placeholder="from-blue-500/20 to-cyan-500/20"
                    />
                  </div>
                </div>
              </section>
            <div className="flex gap-2 rounded-2xl border border-[hsl(var(--thread))] bg-white p-4">
              <Button type="submit" className="flex-1" disabled={isSaving}>
                {isSaving ? 'Saving...' : isEditing ? 'Save changes' : 'Create project'}
              </Button>
              <Button type="button" variant="outline" onClick={goBack}>Cancel</Button>
            </div>
          </div>
        </form>

        <Dialog open={isCropOpen} onOpenChange={(open) => setIsCropOpen(open)}>
          <DialogContent data-lenis-prevent className="w-[95vw] sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>Crop Project Image</DialogTitle>
              <DialogDescription>Trim the image to fit the banner cleanly.</DialogDescription>
            </DialogHeader>
            <div className="relative w-full h-[700px] sm:h-[840px] bg-muted rounded-md overflow-hidden">
              {imagePreview && (
                <Cropper
                  image={imagePreview}
                  crop={crop}
                  zoom={zoom}
                  aspect={16 / 10}
                  cropShape="rect"
                  showGrid={false}
                  onCropChange={setCrop}
                  onZoomChange={(z) => setZoom(z as number)}
                  onCropComplete={onCropComplete}
                />
              )}
            </div>
            <div className="mt-4">
              <Slider
                value={[zoom]}
                min={1}
                max={3}
                step={0.1}
                onValueChange={(v) => setZoom(v[0] as number)}
              />
            </div>
            <div className="flex gap-2 mt-4">
              <Button type="button" onClick={applyCrop} className="flex-1">Apply Crop</Button>
              <Button type="button" variant="outline" onClick={() => setIsCropOpen(false)} className="flex-1">Cancel</Button>
            </div>
          </DialogContent>
        </Dialog>
      </AdminLayout>
    </>
  );
};

export default ManageProjectForm;
