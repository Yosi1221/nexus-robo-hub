import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import arcLogo from "@/assets/arc-logo.png";
import { FaceAuthModal } from "@/components/FaceAuthModal";
import { useFaceAuth } from "@/hooks/useFaceAuth";
import { Scan } from "lucide-react";

export default function Auth() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [showFaceAuth, setShowFaceAuth] = useState(false);
  const [registerFaceOnSignup, setRegisterFaceOnSignup] = useState(false);
  const [showFaceRegistration, setShowFaceRegistration] = useState(false);
  const { videoRef, modelsLoaded, isDetecting, startCamera, stopCamera, registerFace } = useFaceAuth();

  const handleSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;
    const fullName = formData.get("fullName") as string;

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
        emailRedirectTo: `${window.location.origin}/dashboard`,
      },
    });

    setIsLoading(false);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Account created successfully!");
      
      // If user opted for face registration, show face registration modal
      if (registerFaceOnSignup && data.user) {
        setShowFaceRegistration(true);
        await startCamera();
      } else {
        navigate("/dashboard");
      }
    }
  };

  const handleFaceRegistration = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      const success = await registerFace(user.id);
      if (success) {
        stopCamera();
        setShowFaceRegistration(false);
        navigate("/dashboard");
      }
    }
  };

  const handleSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    setIsLoading(false);

    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Welcome back!");
      navigate("/dashboard");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-background relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,hsl(var(--glow-primary)/0.15),transparent_50%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,hsl(var(--glow-accent)/0.1),transparent_50%)]" />

      <Card className="w-full max-w-md relative z-10 bg-card/80 backdrop-blur border-primary/30">
        <CardHeader className="text-center">
          <Link to="/" className="flex items-center justify-center gap-3 mb-4 group">
            <img src={arcLogo} alt="ARC Logo" className="h-12 w-12" />
          </Link>
          <CardTitle className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Alpha Robotics Club
          </CardTitle>
          <CardDescription>Sign in or create an account to get started</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="signin" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="signin">Sign In</TabsTrigger>
              <TabsTrigger value="signup">Sign Up</TabsTrigger>
            </TabsList>

            <TabsContent value="signin">
              <form onSubmit={handleSignIn} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="signin-email">Email</Label>
                  <Input
                    id="signin-email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    required
                    className="bg-input"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signin-password">Password</Label>
                  <Input
                    id="signin-password"
                    name="password"
                    type="password"
                    placeholder="••••••••"
                    required
                    className="bg-input"
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-primary to-accent hover:opacity-90"
                  disabled={isLoading}
                >
                  {isLoading ? "Signing in..." : "Sign In"}
                </Button>
              </form>
            </TabsContent>

            <TabsContent value="signup">
              <form onSubmit={handleSignUp} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="signup-name">Full Name</Label>
                  <Input
                    id="signup-name"
                    name="fullName"
                    type="text"
                    placeholder="John Doe"
                    required
                    className="bg-input"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-email">Email</Label>
                  <Input
                    id="signup-email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
                    required
                    className="bg-input"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="signup-password">Password</Label>
                  <Input
                    id="signup-password"
                    name="password"
                    type="password"
                    placeholder="••••••••"
                    required
                    minLength={6}
                    className="bg-input"
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="register-face"
                    checked={registerFaceOnSignup}
                    onCheckedChange={(checked) => setRegisterFaceOnSignup(checked as boolean)}
                  />
                  <Label htmlFor="register-face" className="text-sm font-normal cursor-pointer">
                    Register face recognition after signup
                  </Label>
                </div>
                <Button
                  type="submit"
                  className="w-full bg-gradient-to-r from-primary to-accent hover:opacity-90"
                  disabled={isLoading}
                >
                  {isLoading ? "Creating account..." : "Create Account"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>

          <div className="mt-4">
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">Or continue with</span>
              </div>
            </div>
            <Button
              variant="outline"
              className="w-full mt-4 border-primary/30 hover:border-primary hover:bg-primary/5"
              onClick={() => setShowFaceAuth(true)}
            >
              <Scan className="h-4 w-4 mr-2" />
              Face Recognition
            </Button>
          </div>
        </CardContent>
      </Card>

      <FaceAuthModal open={showFaceAuth} onOpenChange={setShowFaceAuth} />

      {/* Face Registration Modal after signup */}
      {showFaceRegistration && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Register Your Face</CardTitle>
              <CardDescription>
                Position your face in the camera to complete registration
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="relative aspect-video bg-muted rounded-lg overflow-hidden">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="w-full h-full object-cover"
                />
                {!modelsLoaded && (
                  <div className="absolute inset-0 flex items-center justify-center bg-background/80">
                    <p className="text-sm text-muted-foreground">Loading face detection models...</p>
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                <Button
                  onClick={handleFaceRegistration}
                  disabled={!modelsLoaded || isDetecting}
                  className="flex-1"
                >
                  {isDetecting ? "Detecting..." : "Register Face"}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    stopCamera();
                    setShowFaceRegistration(false);
                    navigate("/dashboard");
                  }}
                >
                  Skip
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
