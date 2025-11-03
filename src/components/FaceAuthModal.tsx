import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useFaceAuth } from '@/hooks/useFaceAuth';
import { useDeviceFingerprint } from '@/hooks/useDeviceFingerprint';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Camera, Loader2 } from 'lucide-react';

interface FaceAuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function FaceAuthModal({ open, onOpenChange }: FaceAuthModalProps) {
  const navigate = useNavigate();
  const [isAuthenticating, setIsAuthenticating] = useState(false);
  const { videoRef, modelsLoaded, isDetecting, startCamera, stopCamera, authenticateWithFace } = useFaceAuth();
  const { registerDevice } = useDeviceFingerprint();

  const handleStartCamera = async () => {
    await startCamera();
  };

  const handleAuthenticate = async () => {
    setIsAuthenticating(true);
    const userId = await authenticateWithFace();
    
    if (userId) {
      // Register device
      await registerDevice(userId);
      
      toast.success('Face recognized! Please complete login with your password.');
      stopCamera();
      onOpenChange(false);
      // In production, implement secure passwordless auth or redirect to password entry
    }
    setIsAuthenticating(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Camera className="h-5 w-5 text-primary" />
            Face Recognition Login
          </DialogTitle>
          <DialogDescription>
            Position your face in front of the camera to authenticate
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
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
                <div className="text-center space-y-2">
                  <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
                  <p className="text-sm text-muted-foreground">Loading AI models...</p>
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <Button
              onClick={handleStartCamera}
              disabled={!modelsLoaded}
              variant="outline"
              className="flex-1"
            >
              <Camera className="h-4 w-4 mr-2" />
              Start Camera
            </Button>
            <Button
              onClick={handleAuthenticate}
              disabled={!modelsLoaded || isAuthenticating || isDetecting}
              className="flex-1"
            >
              {isAuthenticating ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Authenticating...
                </>
              ) : (
                'Authenticate'
              )}
            </Button>
          </div>

          <p className="text-xs text-muted-foreground text-center">
            Your face data is encrypted and stored securely
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
