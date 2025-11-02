import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Upload, User, Palette, Bell } from "lucide-react";

export default function Settings() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [profile, setProfile] = useState({
    full_name: "",
    bio: "",
    portfolio_url: "",
    avatar_url: "",
  });
  const [preferences, setPreferences] = useState({
    theme_mode: "dark",
    accent_color: "blue",
    notifications_enabled: true,
  });

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        navigate("/auth");
        return;
      }
      fetchProfile();
      fetchPreferences();
    };

    checkAuth();
  }, [navigate]);

  const fetchProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .single();

    if (error) {
      console.error(error);
    } else if (data) {
      setProfile(data);
    }
    setLoading(false);
  };

  const fetchPreferences = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from("user_preferences")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) {
      console.error(error);
    } else if (data) {
      setPreferences({
        theme_mode: data.theme_mode || "dark",
        accent_color: data.accent_color || "blue",
        notifications_enabled: data.notifications_enabled ?? true,
      });
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast.error("Please upload an image file");
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image size must be less than 5MB");
      return;
    }

    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    setUploading(true);

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `avatar-${Date.now()}.${fileExt}`;
      const filePath = `${user.id}/${fileName}`;

      // Remove old avatar if exists
      if (profile.avatar_url) {
        const oldPath = profile.avatar_url.split('/').slice(-2).join('/');
        await supabase.storage.from('avatars').remove([oldPath]);
      }

      // Upload new avatar
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { 
          cacheControl: '3600',
          upsert: false 
        });

      if (uploadError) {
        throw uploadError;
      }

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      // Update profile with new avatar URL
      const { error: updateError } = await supabase
        .from("profiles")
        .update({ avatar_url: publicUrl })
        .eq("id", user.id);

      if (updateError) {
        throw updateError;
      }

      setProfile({ ...profile, avatar_url: publicUrl });
      toast.success("Avatar updated successfully!");
    } catch (error: any) {
      console.error("Avatar upload error:", error);
      toast.error(error.message || "Failed to upload avatar");
    } finally {
      setUploading(false);
    }
  };

  const handleProfileUpdate = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: profile.full_name,
        bio: profile.bio,
        portfolio_url: profile.portfolio_url,
      })
      .eq("id", user.id);

    if (error) {
      toast.error("Failed to update profile");
      console.error(error);
    } else {
      toast.success("Profile updated");
    }
  };

  const handlePreferencesUpdate = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase
      .from("user_preferences")
      .upsert({
        user_id: user.id,
        theme_mode: preferences.theme_mode,
        accent_color: preferences.accent_color,
        notifications_enabled: preferences.notifications_enabled,
      });

    if (error) {
      toast.error("Failed to update preferences");
      console.error(error);
    } else {
      toast.success("Preferences updated");
    }
  };

  const accentColors = [
    { name: 'blue', color: 'bg-blue-500' },
    { name: 'orange', color: 'bg-orange-500' },
    { name: 'green', color: 'bg-green-500' },
    { name: 'purple', color: 'bg-purple-500' },
  ];

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-4 md:space-y-6 max-w-4xl mx-auto animate-fade-in">
        <div className="animate-slide-up">
          <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Settings
          </h1>
          <p className="text-sm md:text-base text-muted-foreground mt-2">Manage your profile and preferences</p>
        </div>

        <Card className="border-primary/20 hover:border-primary/40 transition-all duration-300 animate-scale-in">
          <CardHeader>
            <div className="flex items-center gap-2">
              <User className="h-4 w-4 md:h-5 md:w-5 text-primary" />
              <CardTitle className="text-lg md:text-xl">Profile</CardTitle>
            </div>
            <CardDescription className="text-sm">Update your profile information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 md:space-y-6">
            <div className="flex flex-col sm:flex-row items-center gap-4 md:gap-6">
              <div className="relative group">
                <Avatar className="h-20 w-20 md:h-24 md:w-24 ring-2 ring-primary/20 group-hover:ring-primary/60 transition-all duration-300">
                  <AvatarImage src={profile.avatar_url} className="object-cover" />
                  <AvatarFallback className="bg-gradient-to-br from-primary/20 to-accent/20 text-xl md:text-2xl font-bold">
                    {profile.full_name?.[0]?.toUpperCase() || 'U'}
                  </AvatarFallback>
                </Avatar>
                {uploading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-background/80 rounded-full">
                    <div className="animate-spin rounded-full h-6 w-6 md:h-8 md:w-8 border-b-2 border-primary"></div>
                  </div>
                )}
              </div>
              <div className="flex-1 text-center sm:text-left">
                <Label htmlFor="avatar" className="cursor-pointer">
                  <div className="inline-flex items-center gap-2 px-4 md:px-6 py-2 md:py-3 bg-gradient-to-r from-primary to-accent text-primary-foreground rounded-lg hover:opacity-90 transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-primary/50 text-sm md:text-base">
                    <Upload className="h-3 w-3 md:h-4 md:w-4" />
                    {uploading ? 'Uploading...' : 'Upload Avatar'}
                  </div>
                  <Input
                    id="avatar"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleAvatarUpload}
                    disabled={uploading}
                  />
                </Label>
                <p className="text-xs text-muted-foreground mt-2">
                  Max 5MB • JPG, PNG, GIF
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="full_name">Display Name</Label>
              <Input
                id="full_name"
                value={profile.full_name}
                onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="bio">Bio</Label>
              <Textarea
                id="bio"
                value={profile.bio || ""}
                onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                rows={4}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="portfolio_url">Portfolio URL</Label>
              <Input
                id="portfolio_url"
                type="url"
                value={profile.portfolio_url || ""}
                onChange={(e) => setProfile({ ...profile, portfolio_url: e.target.value })}
                placeholder="https://..."
              />
            </div>

            <Button 
              onClick={handleProfileUpdate}
              className="w-full sm:w-auto bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-primary/50 text-sm md:text-base"
            >
              Save Profile
            </Button>
          </CardContent>
        </Card>

        <Card className="border-accent/20 hover:border-accent/40 transition-all duration-300 animate-scale-in"  style={{ animationDelay: '100ms' }}>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Palette className="h-4 w-4 md:h-5 md:w-5 text-accent" />
              <CardTitle className="text-lg md:text-xl">Theme</CardTitle>
            </div>
            <CardDescription className="text-sm">Customize your interface appearance</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Dark Mode</Label>
                <p className="text-sm text-muted-foreground">
                  Toggle between light and dark theme
                </p>
              </div>
              <Switch
                checked={preferences.theme_mode === 'dark'}
                onCheckedChange={(checked) =>
                  setPreferences({ ...preferences, theme_mode: checked ? 'dark' : 'light' })
                }
              />
            </div>

            <div className="space-y-3">
              <Label>Accent Color</Label>
              <div className="flex gap-3">
                {accentColors.map((color) => (
                  <button
                    key={color.name}
                    className={`w-12 h-12 rounded-full ${color.color} transition-all duration-300 hover:scale-110 ${
                      preferences.accent_color === color.name
                        ? 'ring-4 ring-offset-2 ring-offset-background ring-primary animate-pulse-glow'
                        : 'hover:ring-2 hover:ring-offset-2 hover:ring-offset-background hover:ring-muted'
                    }`}
                    onClick={() =>
                      setPreferences({ ...preferences, accent_color: color.name })
                    }
                  />
                ))}
              </div>
            </div>

            <Button 
              onClick={handlePreferencesUpdate}
              className="w-full sm:w-auto bg-gradient-to-r from-accent to-primary hover:opacity-90 transition-all duration-300 hover:scale-105 shadow-lg hover:shadow-accent/50 text-sm md:text-base"
            >
              Save Theme
            </Button>
          </CardContent>
        </Card>

        <Card className="border-primary/20 hover:border-primary/40 transition-all duration-300 animate-scale-in" style={{ animationDelay: '200ms' }}>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 md:h-5 md:w-5 text-primary" />
              <CardTitle className="text-lg md:text-xl">Notifications</CardTitle>
            </div>
            <CardDescription className="text-sm">Manage notification preferences</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Enable Notifications</Label>
                <p className="text-sm text-muted-foreground">
                  Receive updates about tasks, projects, and announcements
                </p>
              </div>
              <Switch
                checked={preferences.notifications_enabled}
                onCheckedChange={(checked) =>
                  setPreferences({ ...preferences, notifications_enabled: checked })
                }
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}