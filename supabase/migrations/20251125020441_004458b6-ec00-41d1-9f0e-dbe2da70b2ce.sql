-- Create themes table
CREATE TABLE public.themes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  tag TEXT NOT NULL,
  link TEXT NOT NULL,
  price TEXT,
  image_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.themes ENABLE ROW LEVEL SECURITY;

-- Create policy for public read access (anyone can view themes)
CREATE POLICY "Anyone can view themes"
  ON public.themes
  FOR SELECT
  USING (true);

-- Create storage bucket for theme images
INSERT INTO storage.buckets (id, name, public)
VALUES ('theme-images', 'theme-images', true)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for theme images
CREATE POLICY "Anyone can view theme images"
  ON storage.objects
  FOR SELECT
  USING (bucket_id = 'theme-images');

CREATE POLICY "Authenticated users can upload theme images"
  ON storage.objects
  FOR INSERT
  WITH CHECK (bucket_id = 'theme-images' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update theme images"
  ON storage.objects
  FOR UPDATE
  USING (bucket_id = 'theme-images' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete theme images"
  ON storage.objects
  FOR DELETE
  USING (bucket_id = 'theme-images' AND auth.role() = 'authenticated');

-- RLS policies for themes table (authenticated users can manage)
CREATE POLICY "Authenticated users can insert themes"
  ON public.themes
  FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can update themes"
  ON public.themes
  FOR UPDATE
  USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can delete themes"
  ON public.themes
  FOR DELETE
  USING (auth.role() = 'authenticated');

-- Create updated_at trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_themes_updated_at
  BEFORE UPDATE ON public.themes
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();