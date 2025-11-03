import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import DashboardLayout from "@/components/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { toast } from "sonner";
import { Upload, Save, Camera, Bell, Moon, Sun, Palette, Scan, Type, Layout, Sparkles } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useFaceAuth } from "@/hooks/useFaceAuth";
import { Textarea } from "@/components/ui/textarea";

export default function Settings() {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [preferences, setPreferences] = useState<any>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  const [themeMode, setThemeMode] = useState('dark');
  const [accentColor, setAccentColor] = useState('blue');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [fontSize, setFontSize] = useState('medium');
  const [layoutDensity, setLayoutDensity] = useState('comfortable');
  const [animationEnabled, setAnimationEnabled] = useState(true);
  const [faceAuthEnabled, setFaceAuthEnabled] = useState(false);
  const [showFaceSetup, setShowFaceSetup] = useState(false);

  useEffect(() => {
    fetchUser();
    fetchProfile();
    fetchPreferences();
  }, []);

  const fetchUser = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    setUser(user);
  };

  const fetchProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (!error && data) {
      setProfile(data);
    }
  };

  const fetchPreferences = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data, error } = await supabase
      .from('user_preferences')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    if (error) {
      console.error('Error fetching preferences:', error);
      return;
    }

    if (data) {
      setPreferences(data);
      setThemeMode(data.theme_mode);
      setAccentColor(data.accent_color);
      setNotificationsEnabled(data.notifications_enabled);
      setFontSize(data.font_size || 'medium');
      setLayoutDensity(data.layout_density || 'comfortable');
      setAnimationEnabled(data.animation_enabled ?? true);
    }
  };

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    try {
      const file = event.target.files?.[0];
      if (!file || !user) return;

      // Validate file
      if (!file.type.startsWith('image/')) {
        toast.error('Please upload an image file');
        return;
      }

      if (file.size > 2 * 1024 * 1024) {
        toast.error('File size must be less than 2MB');
        return;
      }

      // Delete old avatar if exists
      if (profile?.avatar_url) {
        const oldFileName = profile.avatar_url.split('/').pop();
        if (oldFileName) {
          await supabase.storage.from('avatars').remove([`${user.id}/${oldFileName}`]);
        }
      }

      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${Math.random()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: publicUrl })
        .eq('id', user.id);

      if (updateError) throw updateError;

      toast.success('Avatar updated successfully!');
      fetchProfile();
    } catch (error) {
      console.error('Error uploading avatar:', error);
      toast.error('Failed to upload avatar');
    }
  };

  const handleProfileUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!user) return;

    const formData = new FormData(e.currentTarget);
    const updates = {
      full_name: formData.get('full_name') as string,
      bio: formData.get('bio') as string,
      portfolio_url: formData.get('portfolio_url') as string,
    };

    const { error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', user.id);

    if (error) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile');
    } else {
      toast.success('Profile updated successfully!');
      fetchProfile();
    }
  };

  const handlePreferencesUpdate = async (updates: any) => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase
      .from('user_preferences')
      .upsert({
        user_id: user.id,
        ...updates,
        updated_at: new Date().toISOString(),
      });

    if (error) {
      console.error('Error updating preferences:', error);
      toast.error('Failed to save preferences');
    } else {
      toast.success('Preferences saved');
      fetchPreferences();
    }
  };

  if (!user || !profile) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-4 md:space-y-6 p-4 md:p-6">
        <div>
          <h1 className="text-2xl md:text-4xl font-bold mb-2 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Settings
          </h1>
          <p className="text-sm md:text-base text-muted-foreground">Manage your account preferences</p>
        </div>

        <div className="grid gap-4 md:gap-6">
          {/* Profile Settings */}
          <Card className="bg-gradient-to-br from-card/50 to-card/30 backdrop-blur border-border hover:border-primary/30 transition-all animate-fade-in">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg md:text-xl">
                <Camera className="h-5 w-5 md:h-6 md:w-6 text-primary" />
                Profile
              </CardTitle>
              <CardDescription className="text-xs md:text-sm">Update your personal information</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 md:space-y-6">
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <Avatar className="h-20 w-20 md:h-24 md:w-24 border-4 border-primary/20 shadow-lg shadow-primary/20">
                  <AvatarImage src={profile.avatar_url || undefined} />
                  <AvatarFallback className="text-2xl md:text-3xl bg-gradient-to-br from-primary to-accent">
                    {profile.full_name?.charAt(0) || user.email?.charAt(0) || 'U'}
                  </AvatarFallback>
                </Avatar>
                <div className="space-y-2 text-center sm:text-left">
                  <p className="text-sm text-muted-foreground">Profile Picture</p>
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    className="hidden"
                  />
                  <Button
                    onClick={() => avatarInputRef.current?.click()}
                    variant="outline"
                    size="sm"
                    className="w-full sm:w-auto"
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Upload New
                  </Button>
                </div>
              </div>

              <form onSubmit={handleProfileUpdate} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="full_name" className="text-sm md:text-base">Full Name</Label>
                  <Input
                    id="full_name"
                    name="full_name"
                    defaultValue={profile.full_name || ''}
                    className="bg-background/50"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bio" className="text-sm md:text-base">Bio</Label>
                  <Textarea
                    id="bio"
                    name="bio"
                    defaultValue={profile.bio || ''}
                    placeholder="Tell us about yourself..."
                    className="bg-background/50 min-h-20"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="portfolio_url" className="text-sm md:text-base">Portfolio URL</Label>
                  <Input
                    id="portfolio_url"
                    name="portfolio_url"
                    type="url"
                    defaultValue={profile.portfolio_url || ''}
                    placeholder="https://your-portfolio.com"
                    className="bg-background/50"
                  />
                </div>
                <Button type="submit" className="w-full bg-gradient-to-r from-primary to-accent hover:opacity-90">
                  <Save className="h-4 w-4 mr-2" />
                  Save Changes
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Theme Settings */}
          <Card className="bg-gradient-to-br from-card/50 to-card/30 backdrop-blur border-border hover:border-primary/30 transition-all animate-fade-in">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg md:text-xl">
                <Palette className="h-5 w-5 md:h-6 md:w-6 text-accent" />
                Appearance
              </CardTitle>
              <CardDescription className="text-xs md:text-sm">Customize your visual experience</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="theme" className="flex items-center gap-2 text-sm md:text-base">
                    {themeMode === 'dark' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
                    Theme Mode
                  </Label>
                  <p className="text-xs text-muted-foreground">Choose your preferred theme</p>
                </div>
                <Select value={themeMode} onValueChange={(value) => {
                  setThemeMode(value);
                  handlePreferencesUpdate({ theme_mode: value });
                }}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="light">Light</SelectItem>
                    <SelectItem value="dark">Dark</SelectItem>
                    <SelectItem value="system">System</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="accent" className="text-sm md:text-base">Accent Color</Label>
                  <p className="text-xs text-muted-foreground">Primary color theme</p>
                </div>
                <Select value={accentColor} onValueChange={(value) => {
                  setAccentColor(value);
                  handlePreferencesUpdate({ accent_color: value });
                }}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="blue">Blue</SelectItem>
                    <SelectItem value="purple">Purple</SelectItem>
                    <SelectItem value="green">Green</SelectItem>
                    <SelectItem value="orange">Orange</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          {/* Notifications */}
          <Card className="bg-gradient-to-br from-card/50 to-card/30 backdrop-blur border-border hover:border-primary/30 transition-all animate-fade-in">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg md:text-xl">
                <Bell className="h-5 w-5 md:h-6 md:w-6 text-warning" />
                Notifications
              </CardTitle>
              <CardDescription className="text-xs md:text-sm">Manage notification preferences</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="notifications" className="text-sm md:text-base">Email Notifications</Label>
                  <p className="text-xs text-muted-foreground">Receive updates via email</p>
                </div>
                <Switch
                  id="notifications"
                  checked={notificationsEnabled}
                  onCheckedChange={(checked) => {
                    setNotificationsEnabled(checked);
                    handlePreferencesUpdate({ notifications_enabled: checked });
                  }}
                />
              </div>
            </CardContent>
          </Card>

          {/* Advanced Settings */}
          <Card className="bg-gradient-to-br from-card/50 to-card/30 backdrop-blur border-border hover:border-primary/30 transition-all animate-fade-in">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg md:text-xl">
                <Sparkles className="h-5 w-5 md:h-6 md:w-6 text-primary" />
                Advanced Settings
              </CardTitle>
              <CardDescription className="text-xs md:text-sm">Customize your experience</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5 flex-1">
                    <Label className="flex items-center gap-2 text-sm md:text-base">
                      <Type className="h-4 w-4" />
                      Font Size
                    </Label>
                    <p className="text-xs text-muted-foreground">Adjust text size</p>
                  </div>
                  <Select value={fontSize} onValueChange={(value) => {
                    setFontSize(value);
                    handlePreferencesUpdate({ font_size: value });
                  }}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="small">Small</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="large">Large</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5 flex-1">
                    <Label className="flex items-center gap-2 text-sm md:text-base">
                      <Layout className="h-4 w-4" />
                      Layout Density
                    </Label>
                    <p className="text-xs text-muted-foreground">Adjust spacing</p>
                  </div>
                  <Select value={layoutDensity} onValueChange={(value) => {
                    setLayoutDensity(value);
                    handlePreferencesUpdate({ layout_density: value });
                  }}>
                    <SelectTrigger className="w-32">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="compact">Compact</SelectItem>
                      <SelectItem value="comfortable">Comfortable</SelectItem>
                      <SelectItem value="spacious">Spacious</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="animations" className="text-sm md:text-base">Enable Animations</Label>
                    <p className="text-xs text-muted-foreground">Smooth transitions</p>
                  </div>
                  <Switch
                    id="animations"
                    checked={animationEnabled}
                    onCheckedChange={(checked) => {
                      setAnimationEnabled(checked);
                      handlePreferencesUpdate({ animation_enabled: checked });
                    }}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Face Authentication */}
          <Card className="bg-gradient-to-br from-card/50 to-card/30 backdrop-blur border-border hover:border-primary/30 transition-all animate-fade-in">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg md:text-xl">
                <Scan className="h-5 w-5 md:h-6 md:w-6 text-accent" />
                Face Authentication
              </CardTitle>
              <CardDescription className="text-xs md:text-sm">Set up biometric login</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="face-auth" className="text-sm md:text-base">Enable Face Login</Label>
                  <p className="text-xs text-muted-foreground">Quick and secure access</p>
                </div>
                <Switch
                  id="face-auth"
                  checked={faceAuthEnabled}
                  onCheckedChange={setFaceAuthEnabled}
                />
              </div>
              {faceAuthEnabled && (
                <Button 
                  onClick={() => setShowFaceSetup(true)}
                  variant="outline"
                  className="w-full"
                >
                  <Camera className="h-4 w-4 mr-2" />
                  Set Up Face Recognition
                </Button>
              )}
              {showFaceSetup && <FaceSetupSection userId={user.id} />}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}

function FaceSetupSection({ userId }: { userId: string }) {
  const { videoRef, modelsLoaded, isDetecting, startCamera, stopCamera, registerFace } = useFaceAuth();
  const [isSetup, setIsSetup] = useState(false);

  const handleRegister = async () => {
    const success = await registerFace(userId);
    if (success) {
      setIsSetup(true);
      stopCamera();
    }
  };

  return (
    <div className="space-y-4 pt-4 border-t border-border">
      <div className="relative aspect-video bg-muted rounded-lg overflow-hidden">
        <video
          ref={videoRef}
          autoPlay
          muted
          playsInline
          className="w-full h-full object-cover"
        />
        {!modelsLoaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/80">
            <p className="text-sm text-muted-foreground">Loading models...</p>
          </div>
        )}
      </div>
      <div className="flex gap-2">
        <Button onClick={startCamera} disabled={!modelsLoaded} variant="outline" className="flex-1">
          Start Camera
        </Button>
        <Button onClick={handleRegister} disabled={!modelsLoaded || isDetecting} className="flex-1">
          {isDetecting ? 'Detecting...' : 'Register Face'}
        </Button>
      </div>
    </div>
  );
}
