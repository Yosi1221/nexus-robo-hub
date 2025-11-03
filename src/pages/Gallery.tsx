import { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import DashboardLayout from '@/components/DashboardLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Plus, Heart, Trash2, Upload, X } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

interface Photo {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  image_url: string;
  tags: string[];
  likes_count: number;
  created_at: string;
  profiles?: {
    id: string;
    full_name: string | null;
    avatar_url: string | null;
  } | null;
}

export default function Gallery() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [uploadOpen, setUploadOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    fetchPhotos();
    fetchCurrentUser();

    const channel = supabase
      .channel('gallery-updates')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'photo_gallery' }, () => {
        fetchPhotos();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const fetchCurrentUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setCurrentUser(user);
  };

  const fetchPhotos = async () => {
    const { data, error } = await supabase
      .from('photo_gallery')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching photos:', error);
      return;
    }

    // Fetch profiles separately
    const userIds = [...new Set(data?.map(p => p.user_id) || [])];
    const { data: profilesData } = await supabase
      .from('profiles')
      .select('id, full_name, avatar_url')
      .in('id', userIds);

    const photosWithProfiles = data?.map(photo => ({
      ...photo,
      profiles: profilesData?.find(p => p.id === photo.user_id) || null,
    }));

    setPhotos(photosWithProfiles || []);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('File size must be less than 5MB');
        return;
      }
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleUpload = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedFile || !currentUser) return;

    setIsUploading(true);
    const formData = new FormData(e.currentTarget);
    const title = formData.get('title') as string;
    const description = formData.get('description') as string;
    const tags = (formData.get('tags') as string).split(',').map(t => t.trim());

    try {
      const fileExt = selectedFile.name.split('.').pop();
      const fileName = `${currentUser.id}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('gallery-photos')
        .upload(fileName, selectedFile);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('gallery-photos')
        .getPublicUrl(fileName);

      const { error: dbError } = await supabase
        .from('photo_gallery')
        .insert({
          user_id: currentUser.id,
          title,
          description,
          image_url: publicUrl,
          tags,
        });

      if (dbError) throw dbError;

      toast.success('Photo uploaded successfully!');
      setUploadOpen(false);
      setSelectedFile(null);
      setPreviewUrl('');
      (e.target as HTMLFormElement).reset();
    } catch (error) {
      console.error('Error uploading photo:', error);
      toast.error('Failed to upload photo');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (photoId: string, imageUrl: string) => {
    try {
      const fileName = imageUrl.split('/').slice(-2).join('/');
      await supabase.storage.from('gallery-photos').remove([fileName]);
      await supabase.from('photo_gallery').delete().eq('id', photoId);
      toast.success('Photo deleted successfully');
    } catch (error) {
      console.error('Error deleting photo:', error);
      toast.error('Failed to delete photo');
    }
  };

  const handleLike = async (photoId: string, currentLikes: number) => {
    const { error } = await supabase
      .from('photo_gallery')
      .update({ likes_count: currentLikes + 1 })
      .eq('id', photoId);

    if (error) {
      console.error('Error liking photo:', error);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Photo Gallery
            </h1>
            <p className="text-sm md:text-base text-muted-foreground">Share your robotics moments</p>
          </div>
          
          <Dialog open={uploadOpen} onOpenChange={setUploadOpen}>
            <DialogTrigger asChild>
              <Button className="bg-gradient-to-r from-primary to-accent hover:opacity-90">
                <Plus className="h-4 w-4 mr-2" />
                Upload
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Upload Photo</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleUpload} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="file">Photo (max 5MB)</Label>
                  <div className="relative">
                    <Input
                      id="file"
                      type="file"
                      accept="image/*"
                      onChange={handleFileSelect}
                      required
                      className="cursor-pointer"
                    />
                    {previewUrl && (
                      <div className="mt-2 relative">
                        <img src={previewUrl} alt="Preview" className="w-full rounded-lg" />
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="absolute top-2 right-2"
                          onClick={() => {
                            setSelectedFile(null);
                            setPreviewUrl('');
                          }}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="title">Title</Label>
                  <Input id="title" name="title" required placeholder="My Amazing Robot" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" name="description" placeholder="Tell us about this photo..." />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="tags">Tags (comma separated)</Label>
                  <Input id="tags" name="tags" placeholder="robot, competition, award" />
                </div>
                <Button type="submit" className="w-full" disabled={isUploading || !selectedFile}>
                  {isUploading ? (
                    <>
                      <Upload className="h-4 w-4 mr-2 animate-pulse" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4 mr-2" />
                      Upload Photo
                    </>
                  )}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {photos.map((photo) => (
            <Card key={photo.id} className="group overflow-hidden bg-card/50 backdrop-blur border-border hover:border-primary/50 transition-all animate-fade-in">
              <div className="relative aspect-square overflow-hidden">
                <img
                  src={photo.image_url}
                  alt={photo.title}
                  className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-300"
                />
                {currentUser?.id === photo.user_id && (
                  <Button
                    variant="destructive"
                    size="icon"
                    className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => handleDelete(photo.id, photo.image_url)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </div>
              <CardContent className="p-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold line-clamp-1">{photo.title}</h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="flex items-center gap-1 text-muted-foreground hover:text-primary"
                    onClick={() => handleLike(photo.id, photo.likes_count)}
                  >
                    <Heart className="h-4 w-4" />
                    <span className="text-xs">{photo.likes_count}</span>
                  </Button>
                </div>
                {photo.description && (
                  <p className="text-sm text-muted-foreground line-clamp-2">{photo.description}</p>
                )}
                {photo.tags && photo.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {photo.tags.slice(0, 3).map((tag, idx) => (
                      <Badge key={idx} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
                <div className="flex items-center gap-2 pt-2 border-t border-border">
                  <Avatar className="h-6 w-6">
                    <AvatarImage src={photo.profiles?.avatar_url || undefined} />
                    <AvatarFallback className="text-xs">
                      {photo.profiles?.full_name?.charAt(0) || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <span className="text-xs text-muted-foreground line-clamp-1">
                    {photo.profiles?.full_name || 'Unknown'}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {photos.length === 0 && (
          <Card className="bg-card/50 backdrop-blur border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Upload className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No photos yet. Be the first to upload!</p>
            </CardContent>
          </Card>
        )}
      </div>
    </DashboardLayout>
  );
}
