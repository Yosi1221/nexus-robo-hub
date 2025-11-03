import { useState, useEffect, useRef } from 'react';
import * as faceapi from '@vladmandic/face-api';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export function useFaceAuth() {
  const [modelsLoaded, setModelsLoaded] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    loadModels();
    return () => {
      stopCamera();
    };
  }, []);

  const loadModels = async () => {
    try {
      const MODEL_URL = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api/model';
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
        faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
      ]);
      setModelsLoaded(true);
    } catch (error) {
      console.error('Error loading face detection models:', error);
      toast.error('Failed to load face detection models');
    }
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 640, height: 480 } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
      }
      return true;
    } catch (error) {
      console.error('Error accessing camera:', error);
      toast.error('Unable to access camera');
      return false;
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  };

  const detectFace = async (): Promise<Float32Array | null> => {
    if (!videoRef.current || !modelsLoaded) return null;

    setIsDetecting(true);
    try {
      const detection = await faceapi
        .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptor();

      setIsDetecting(false);
      return detection ? detection.descriptor : null;
    } catch (error) {
      console.error('Error detecting face:', error);
      setIsDetecting(false);
      return null;
    }
  };

  const registerFace = async (userId: string) => {
    const descriptor = await detectFace();
    if (!descriptor) {
      toast.error('No face detected. Please ensure your face is clearly visible.');
      return false;
    }

    try {
      const { error } = await supabase
        .from('face_recognition_data')
        .upsert({
          user_id: userId,
          face_descriptor: Array.from(descriptor),
          updated_at: new Date().toISOString(),
        });

      if (error) throw error;
      toast.success('Face registered successfully!');
      return true;
    } catch (error) {
      console.error('Error registering face:', error);
      toast.error('Failed to register face');
      return false;
    }
  };

  const authenticateWithFace = async (): Promise<string | null> => {
    const descriptor = await detectFace();
    if (!descriptor) {
      toast.error('No face detected. Please try again.');
      return null;
    }

    try {
      const { data: faceData, error } = await supabase
        .from('face_recognition_data')
        .select('user_id, face_descriptor');

      if (error) throw error;

      const threshold = 0.6;
      for (const record of faceData || []) {
        const descriptorArray = record.face_descriptor as unknown as number[];
        const savedDescriptor = new Float32Array(descriptorArray);
        const distance = faceapi.euclideanDistance(descriptor, savedDescriptor);
        
        if (distance < threshold) {
          return record.user_id;
        }
      }

      toast.error('Face not recognized. Please try again or use password.');
      return null;
    } catch (error) {
      console.error('Error authenticating with face:', error);
      toast.error('Face authentication failed');
      return null;
    }
  };

  return {
    videoRef,
    modelsLoaded,
    isDetecting,
    startCamera,
    stopCamera,
    registerFace,
    authenticateWithFace,
  };
}
