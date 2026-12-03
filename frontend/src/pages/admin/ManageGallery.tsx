import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import api, { getBaseUrl } from "@/lib/api";
import { useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Settings,
  Image,
  Plus,
  Edit,
  Trash2,
  Calendar,
  MapPin,
  X
} from 'lucide-react';
import AdminLayout from '@/components/admin/AdminLayout';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { Helmet } from 'react-helmet-async';

interface GalleryItem {
  _id: string;
  title: string;
  description: string;
  category: string;
  date: string;
  location?: string;
  readMoreLink?: string;
  image: {
    url: string;
    publicId: string;
  };
  isActive: boolean;
  createdBy: {
    name: string;
    email: string;
  };
  createdAt: string;
  formattedDate?: string;
}

const ManageGallery = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [galleryItems, setGalleryItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<GalleryItem | null>(null);
  const [deleteItem, setDeleteItem] = useState<GalleryItem | null>(null);
  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Fests',
    date: '',
    location: '',
    readMoreLink: '',
    image: null as File | null,
    additionalImages: [] as File[]
  });

  const [categories, setCategories] = useState<string[]>(['Fests', 'Awards', 'Fun Activities', 'Team Moments']);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [isManageCategoriesOpen, setIsManageCategoriesOpen] = useState(false);

  const fetchCategories = useCallback(async () => {
    try {
      const response = await api.get('/gallery/categories');
      setCategories(response.data.data || response.data || []);
    } catch (error: any) {
      console.error('Error fetching categories:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to fetch categories",
        variant: "destructive"
      });
    }
  }, [toast]);

  const fetchGalleryItems = useCallback(async () => {
    try {
      const response = await api.get(`/gallery${selectedCategory !== 'all' ? `?category=${selectedCategory}` : ''}`);
      setGalleryItems(response.data.data || response.data || []);
    } catch (error: any) {
      console.error('Error fetching gallery items:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to fetch gallery items",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, toast]);

  useEffect(() => {
    fetchCategories();
    fetchGalleryItems();
  }, [fetchCategories, fetchGalleryItems]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate required fields
    if (!formData.title.trim() || !formData.description.trim() || !formData.date) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }
    
    const formDataToSend = new FormData();
    formDataToSend.append('title', formData.title.trim());
    formDataToSend.append('description', formData.description.trim());
    formDataToSend.append('category', formData.category);
    formDataToSend.append('date', formData.date);
    formDataToSend.append('location', formData.location.trim());
    formDataToSend.append('readMoreLink', formData.readMoreLink.trim());
    
    if (formData.image) {
      formDataToSend.append('image', formData.image);
    }

    if (formData.additionalImages && formData.additionalImages.length > 0) {
      formData.additionalImages.forEach(file => {
        formDataToSend.append('additionalImages', file);
      });
    }

    try {
      const url = editingItem 
        ? `/gallery/${editingItem._id}`
        : `/gallery`;
      
      const response = await (editingItem 
        ? api.put(url, formDataToSend, { headers: { 'Content-Type': 'multipart/form-data' } })
        : api.post(url, formDataToSend, { headers: { 'Content-Type': 'multipart/form-data' } }));

      const savedItem = response.data;
      const itemData = savedItem.data || savedItem;

      // Optimistically update the state immediately instead of refetching
      if (editingItem) {
        setGalleryItems(prev => prev.map(item => 
          item._id === editingItem._id ? itemData : item
        ));
      } else {
        // Add at beginning (latest first)
        setGalleryItems(prev => [itemData, ...prev]);
      }

      toast({
        title: "Success",
        description: editingItem ? "Gallery item updated successfully" : "Gallery item created successfully"
      });

      resetForm();
    } catch (error: any) {
      console.error('Error saving gallery item:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to save gallery item",
        variant: "destructive"
      });
    }
  };

  const handleDelete = async () => {
    if (!deleteItem) return;

    try {
      await api.delete(`/gallery/${deleteItem._id}`);

      toast({
        title: "Success",
        description: "Gallery item deleted successfully"
      });

      setDeleteItem(null);
      fetchGalleryItems();
    } catch (error: any) {
      console.error('Error deleting gallery item:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to delete gallery item",
        variant: "destructive"
      });
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      category: 'Fests',
      date: '',
      location: '',
      readMoreLink: '',
      image: null,
      additionalImages: []
    });
    setEditingItem(null);
    setIsDialogOpen(false);
  };

  const openEditDialog = (item: GalleryItem) => {
    setEditingItem(item);
    setFormData({
      title: item.title,
      description: item.description,
      category: item.category,
      date: item.date.split('T')[0],
      location: item.location || '',
      readMoreLink: item.readMoreLink || '',
      image: null,
      additionalImages: []
    });
    setIsDialogOpen(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/admin/login');
    toast({
      title: "Logged out successfully",
      description: "You have been logged out.",
    });
  };

  const handleAddCategory = async () => {
    if (!newCategoryName.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter a category name",
        variant: "destructive"
      });
      return;
    }

    try {
      await api.post('/gallery/categories', { name: newCategoryName.trim() });

      toast({
        title: "Success",
        description: "Category created successfully"
      });

      setNewCategoryName('');
      fetchCategories();
    } catch (error: any) {
      console.error('Error creating category:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to create category",
        variant: "destructive"
      });
    }
  };

  const handleDeleteCategory = async (categoryName: string) => {
    try {
      await api.delete(`/gallery/categories/${encodeURIComponent(categoryName)}`);

      toast({
        title: "Success",
        description: "Category deleted successfully"
      });

      fetchCategories();
      if (selectedCategory === categoryName) {
        setSelectedCategory('all');
      }
    } catch (error: any) {
      console.error('Error deleting category:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to delete category",
        variant: "destructive"
      });
    }
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      'Fests': 'bg-[hsl(var(--madder)/0.12)] text-[hsl(var(--madder))]',
      'Awards': 'bg-[hsl(var(--saffron)/0.25)] text-[hsl(var(--ink))]',
      'Fun Activities': 'bg-[hsl(var(--indigo)/0.12)] text-[hsl(var(--indigo))]',
      'Team Moments': 'bg-[hsl(var(--indigo)/0.12)] text-[hsl(var(--indigo))]'
    };
    return colors[category as keyof typeof colors] || 'bg-muted text-foreground';
  };

  return (
    <>
      <Helmet>
        <title>Admin – Manage Gallery | Speshway Solutions</title>
        <meta name="robots" content="noindex,nofollow" />
        <link rel="canonical" href="https://www.speshway.com/admin/gallery" />
      </Helmet>
      <AdminLayout title="Gallery" description="Upload and manage gallery images">
            <div className="mb-8">
              {!isDialogOpen && (
                <Button onClick={() => setIsDialogOpen(true)} className="flex items-center gap-2">
                  <Plus size={16} />
                  Add New Image
                </Button>
              )}
            </div>

            {isDialogOpen && (
              <Card className="bg-card/50 backdrop-blur-sm border-border mb-8">
                <CardHeader className="flex flex-row items-start justify-between space-y-0">
                  <CardTitle>{editingItem ? 'Edit Gallery Item' : 'Add New Gallery Item'}</CardTitle>
                  <Button type="button" variant="ghost" size="icon" onClick={resetForm} aria-label="Close form">
                    <X size={18} />
                  </Button>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="title">Title *</Label>
                        <Input
                          id="title"
                          value={formData.title}
                          onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                          required
                          placeholder="Enter image title"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="category">Category *</Label>
                        <Select
                          value={formData.category}
                          onValueChange={(value) => setFormData({ ...formData, category: value })}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            {categories.map(category => (
                              <SelectItem key={category} value={category}>{category}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="description">Description *</Label>
                      <Textarea
                        id="description"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        required
                        placeholder="Enter image description"
                        rows={3}
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="date">Date *</Label>
                        <Input
                          id="date"
                          type="date"
                          value={formData.date}
                          onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                          required
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="location">Location</Label>
                        <Input
                          id="location"
                          value={formData.location}
                          onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                          placeholder="Enter location"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="readMoreLink">Read More Link</Label>
                      <Input
                        id="readMoreLink"
                        type="url"
                        value={formData.readMoreLink}
                        onChange={(e) => setFormData({ ...formData, readMoreLink: e.target.value })}
                        placeholder="https://example.com"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="image">Image {editingItem ? '(optional - leave empty to keep current)' : '*'}</Label>
                      <Input
                        id="image"
                        type="file"
                        accept="image/*"
                        onChange={(e) => setFormData({ ...formData, image: e.target.files?.[0] || null })}
                        {...(!editingItem && { required: true })}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="additionalImages">Additional Images (Optional)</Label>
                      <Input
                        id="additionalImages"
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) => {
                          if (e.target.files) {
                            setFormData({ ...formData, additionalImages: Array.from(e.target.files) })
                          }
                        }}
                      />
                      <p className="text-sm text-muted-foreground">Select multiple images to create a carousel</p>
                    </div>

                    <div className="flex gap-4">
                      <Button type="submit" className="flex-1">
                        {editingItem ? 'Update' : 'Create'}
                      </Button>
                      <Button type="button" variant="outline" onClick={resetForm}>
                        Cancel
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}

            {/* Category Filter */}
            <div className="mb-6 flex items-center gap-4">
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map(category => (
                    <SelectItem key={category} value={category}>
                      {category}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Button
                onClick={() => setIsManageCategoriesOpen(true)}
                variant="outline"
                size="sm"
                className="flex items-center gap-2"
              >
                <Settings size={16} />
                Manage Categories
              </Button>
            </div>

            {/* Gallery Grid */}
            {loading ? (
              <div className="flex justify-center items-center h-64">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {galleryItems.map((item) => (
                  <Card key={item._id} className="overflow-hidden hover:shadow-lg transition-shadow">
                    <div className="aspect-[16/10] relative bg-muted/20">
                      <img 
                        src={item.image.url} 
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-2 left-2">
                        <Badge className={getCategoryColor(item.category)}>
                          {item.category}
                        </Badge>
                      </div>
                    </div>
                    <CardHeader>
                      <CardTitle className="text-lg line-clamp-1">{item.title}</CardTitle>
                      <CardDescription className="line-clamp-2">
                        {item.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 text-sm text-muted-foreground mb-4">
                        {item.location && (
                          <div className="flex items-center gap-1">
                            <MapPin size={14} />
                            <span className="line-clamp-1">{item.location}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-1">
                          <Calendar size={14} />
                          <span>{new Date(item.date).toLocaleDateString()}</span>
                        </div>
                      </div>
                      
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openEditDialog(item)}
                          className="flex-1"
                        >
                          <Edit size={14} className="mr-1" />
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => setDeleteItem(item)}
                        >
                          <Trash2 size={14} />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {galleryItems.length === 0 && !loading && (
              <div className="text-center py-12">
                <Image className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold text-foreground mb-2">No gallery items found</h3>
                <p className="text-muted-foreground mb-4">
                  {selectedCategory === 'all' 
                    ? "Get started by adding your first gallery image"
                    : `No items found in ${selectedCategory} category`
                  }
                </p>
                <Button onClick={() => setIsDialogOpen(true)}>
                  <Plus size={16} className="mr-2" />
                  Add New Image
                </Button>
              </div>
            )}

      {/* Manage Categories Dialog */}
      <Dialog open={isManageCategoriesOpen} onOpenChange={setIsManageCategoriesOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Manage Categories</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6 py-4">
            {/* Add New Category */}
            <div className="flex items-center gap-2">
              <Input
                placeholder="New category name"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddCategory();
                  }
                }}
              />
              <Button onClick={handleAddCategory} size="sm">
                <Plus className="h-4 w-4" />
                Add
              </Button>
            </div>

            {/* Categories List */}
            <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-2">
              <div className="text-sm font-medium text-muted-foreground mb-2">Existing Categories</div>
              {categories.map((category) => (
                <div 
                  key={category} 
                  className="flex items-center justify-between p-2 rounded-md border bg-card hover:bg-accent/50 transition-colors"
                >
                  <span className="text-sm">{category}</span>
                  {category !== 'Fests' && category !== 'Awards' && category !== 'Fun Activities' && category !== 'Team Moments' && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                      onClick={() => handleDeleteCategory(category)}
                    >
                      <Trash2 size={14} />
                    </Button>
                  )}
                </div>
              ))}
              {categories.length === 0 && (
                <div className="text-center text-sm text-muted-foreground py-4">
                  No categories found
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteItem} onOpenChange={() => setDeleteItem(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Gallery Item</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deleteItem?.title}"? This action cannot be undone and will also delete the associated image.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      </AdminLayout>
    </>
  );
};

export default ManageGallery;
