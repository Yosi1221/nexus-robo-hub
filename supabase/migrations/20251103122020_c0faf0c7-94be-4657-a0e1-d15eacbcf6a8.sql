-- Create face recognition data table
CREATE TABLE IF NOT EXISTS public.face_recognition_data (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  face_descriptor JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(user_id)
);

-- Create device fingerprints table
CREATE TABLE IF NOT EXISTS public.device_fingerprints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  device_id TEXT NOT NULL,
  device_info JSONB NOT NULL,
  last_used TIMESTAMP WITH TIME ZONE DEFAULT now(),
  trusted BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(user_id, device_id)
);

-- Create photo gallery table
CREATE TABLE IF NOT EXISTS public.photo_gallery (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  image_url TEXT NOT NULL,
  tags TEXT[] DEFAULT '{}',
  likes_count INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.face_recognition_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.device_fingerprints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.photo_gallery ENABLE ROW LEVEL SECURITY;

-- RLS Policies for face_recognition_data
CREATE POLICY "Users can manage their own face data"
  ON public.face_recognition_data
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for device_fingerprints
CREATE POLICY "Users can manage their own devices"
  ON public.device_fingerprints
  FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- RLS Policies for photo_gallery
CREATE POLICY "Anyone can view photos"
  ON public.photo_gallery
  FOR SELECT
  USING (true);

CREATE POLICY "Users can manage their own photos"
  ON public.photo_gallery
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own photos"
  ON public.photo_gallery
  FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own photos"
  ON public.photo_gallery
  FOR DELETE
  USING (auth.uid() = user_id);

-- Create storage bucket for gallery photos
INSERT INTO storage.buckets (id, name, public)
VALUES ('gallery-photos', 'gallery-photos', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for gallery
CREATE POLICY "Anyone can view gallery photos"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'gallery-photos');

CREATE POLICY "Users can upload gallery photos"
  ON storage.objects
  FOR INSERT
  WITH CHECK (
    bucket_id = 'gallery-photos' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can update their gallery photos"
  ON storage.objects
  FOR UPDATE
  USING (
    bucket_id = 'gallery-photos' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

CREATE POLICY "Users can delete their gallery photos"
  ON storage.objects
  FOR DELETE
  USING (
    bucket_id = 'gallery-photos' AND
    auth.uid()::text = (storage.foldername(name))[1]
  );

-- Add triggers for updated_at
CREATE TRIGGER update_face_recognition_data_updated_at
  BEFORE UPDATE ON public.face_recognition_data
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

CREATE TRIGGER update_photo_gallery_updated_at
  BEFORE UPDATE ON public.photo_gallery
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_updated_at();

-- Add more theme options to user_preferences
ALTER TABLE public.user_preferences 
  ADD COLUMN IF NOT EXISTS font_size TEXT DEFAULT 'medium',
  ADD COLUMN IF NOT EXISTS layout_density TEXT DEFAULT 'comfortable',
  ADD COLUMN IF NOT EXISTS animation_enabled BOOLEAN DEFAULT true;